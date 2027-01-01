import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import https from "node:https";

type ResolvedAddress = {
  address: string;
  family: 4 | 6;
};

type WordPressRequestOptions = {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
};

function isPublicIPv4(address: string): boolean {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }

  const [a, b, c] = parts;
  if (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224
  ) {
    return false;
  }

  return true;
}

function isPublicIPv6(address: string): boolean {
  const value = address.toLowerCase().split("%")[0];
  // Only global-unicast space is allowed. Reject loopback, link-local,
  // unique-local, mapped, transition, and documentation ranges.
  if (!value.startsWith("2") && !value.startsWith("3")) return false;
  if (
    value.startsWith("2001:db8:") ||
    value.startsWith("2001:20:") ||
    value.startsWith("3fff:") ||
    value.startsWith("2001:10:") ||
    value.startsWith("2001:0:") ||
    value.startsWith("2002:")
  ) {
    return false;
  }
  return true;
}

function assertPublicAddress(address: string): 4 | 6 {
  const family = isIP(address);
  const allowed = family === 4
    ? isPublicIPv4(address)
    : family === 6 && isPublicIPv6(address);

  if (!allowed) {
    throw new Error("WordPress site URL resolves to a non-public network address.");
  }

  return family as 4 | 6;
}

export function normalizeWordPressSiteUrl(input: string): string {
  let url: URL;

  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Please enter a valid WordPress site URL.");
  }

  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password ||
    (url.port && url.port !== "443") ||
    url.search ||
    url.hash
  ) {
    throw new Error("WordPress site URL must be a public HTTPS URL on the standard port.");
  }

  const hostname = url.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".test")
  ) {
    throw new Error("Private or local WordPress addresses are not allowed.");
  }

  url.hostname = hostname;
  url.port = "";
  url.pathname = url.pathname.replace(/\/+$/, "");

  return url.toString().replace(/\/$/, "");
}

async function resolvePublicAddress(hostname: string): Promise<ResolvedAddress> {
  const literalFamily = isIP(hostname);
  if (literalFamily) {
    const family = assertPublicAddress(hostname);
    return { address: hostname, family };
  }

  let records;
  try {
    records = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new Error("WordPress site hostname could not be resolved.");
  }

  if (records.length === 0) {
    throw new Error("WordPress site hostname did not resolve to an IP address.");
  }

  const addresses = records.map((record) => ({
    address: record.address,
    family: assertPublicAddress(record.address),
  }));

  return addresses[0];
}

/**
 * Makes a WordPress API request only after resolving and validating every
 * returned address. The selected address is pinned into the HTTPS socket
 * lookup callback, preventing a second DNS lookup from rebinding to a
 * private address. Redirects are deliberately not followed.
 */
export async function requestWordPressApi(
  siteUrl: string,
  endpoint: string,
  options: WordPressRequestOptions = {}
): Promise<{ ok: boolean; status: number; text: string }> {
  const baseUrl = normalizeWordPressSiteUrl(siteUrl);
  const url = new URL(`${baseUrl}/${endpoint.replace(/^[/]+/, "")}`);
  const basePath = new URL(baseUrl).pathname.replace(/[/]+$/, "");

  if (
    url.origin !== new URL(baseUrl).origin ||
    !url.pathname.startsWith(`${basePath}/wp-json/`)
  ) {
    throw new Error("Invalid WordPress API endpoint.");
  }

  const resolved = await resolvePublicAddress(url.hostname);
  const response = await new Promise<{ status: number; text: string }>((resolve, reject) => {
    const request = https.request(
      url,
      {
        method: options.method ?? "GET",
        headers: options.headers,
        servername: url.hostname,
        lookup: (_hostname, _lookupOptions, callback) => {
          callback(null, resolved.address, resolved.family);
        },
      },
      (incoming) => {
        const chunks: Buffer[] = [];
        incoming.on("data", (chunk: Buffer | string) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        incoming.on("end", () => {
          resolve({
            status: incoming.statusCode ?? 0,
            text: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );

    request.setTimeout(15_000, () => {
      request.destroy(new Error("WordPress API request timed out."));
    });
    request.on("error", reject);

    if (options.body) request.write(options.body);
    request.end();
  });

  return {
    ...response,
    ok: response.status >= 200 && response.status < 300,
  };
}
