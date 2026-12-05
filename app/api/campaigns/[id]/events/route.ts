import { NextRequest } from "next/server";
import IORedis from "ioredis";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { campaignEventsChannel } from "@/lib/queue-constants";

// Server-Sent Events endpoint — the browser opens this once and keeps
// it open, receiving a message every time the worker publishes progress
// for this campaign (see workers/campaign-worker.ts's `publish` calls).
// This is what powers the live "Analyzing… / Writing blog… / Ready!"
// status text on the campaign detail page without polling.

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const campaign = await prisma.campaign.findUnique({ where: { id } });
  if (!campaign || campaign.userId !== session.sub) {
    return new Response("Not found", { status: 404 });
  }

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return new Response("REDIS_URL is not configured", { status: 500 });
  }

  const subscriber = new IORedis(redisUrl);
  const channel = campaignEventsChannel(id);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      send({ step: "connected" });

      await subscriber.subscribe(channel);
      subscriber.on("message", (_channel, message) => {
        try {
          send(JSON.parse(message));
        } catch {
          // ignore malformed messages
        }
      });

      req.signal.addEventListener("abort", () => {
        subscriber.unsubscribe(channel);
        subscriber.quit();
        controller.close();
      });
    },
    cancel() {
      subscriber.quit();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
