import { NextRequest } from "next/server";
import IORedis from "ioredis";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { campaignEventsChannel } from "@/lib/queue-constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true },
  });
  if (!campaign || campaign.userId !== session.sub) {
    return new Response("Not found", { status: 404 });
  }

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return new Response("REDIS_URL is not configured", { status: 500 });
  }

  const subscriber = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
  });
  const channel = campaignEventsChannel(id);
  const encoder = new TextEncoder();

  let closed = false;
  let heartbeat: ReturnType<typeof setInterval> | null = null;

  const cleanup = async (controller?: ReadableStreamDefaultController) => {
    if (closed) return;
    closed = true;

    if (heartbeat) {
      clearInterval(heartbeat);
      heartbeat = null;
    }

    try {
      await subscriber.unsubscribe(channel);
    } catch {
      // ignore unsubscribe errors on teardown
    }

    try {
      await subscriber.quit();
    } catch {
      subscriber.disconnect();
    }

    if (controller) {
      try {
        controller.close();
      } catch {
        // stream already closed
      }
    }
  };

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          void cleanup(controller);
        }
      };

      const sendComment = (comment: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`: ${comment}\n\n`));
        } catch {
          void cleanup(controller);
        }
      };

      subscriber.on("error", () => {
        void cleanup(controller);
      });

      req.signal.addEventListener("abort", () => {
        void cleanup(controller);
      });

      send({ step: "connected", status: campaign.status });

      try {
        await subscriber.subscribe(channel);
      } catch {
        await cleanup(controller);
        return;
      }

      if (closed) return;

      // Re-check DB status after subscribing so jobs that finished during
      // connection setup are caught immediately without waiting forever.
      try {
        const latest = await prisma.campaign.findUnique({
          where: { id },
          select: { status: true },
        });
        if (
          latest &&
          (latest.status === "READY" || latest.status === "FAILED")
        ) {
          send({ step: "sync", status: latest.status });
        }
      } catch {
        // non-fatal; live messages and client polling still work
      }

      subscriber.on("message", (_channel, message) => {
        try {
          const parsed = JSON.parse(message) as Record<string, unknown>;
          send(parsed);
        } catch {
          // ignore malformed messages
        }
      });

      // Keep-alive comment prevents proxies/load balancers from closing idle SSE streams.
      heartbeat = setInterval(() => {
        sendComment("ping");
      }, 15_000);
    },
    cancel() {
      void cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}