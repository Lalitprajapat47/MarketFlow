import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSession } from "@/lib/session";

function base64url(input: Buffer) {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function GET() {
  const session = await getSession();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  if (!session) return NextResponse.redirect(new URL("/login", appUrl));

  const clientId = process.env.X_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=x_not_configured", appUrl)
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const verifier = base64url(crypto.randomBytes(32));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());

  const redirectUri = `${appUrl}/api/integrations/x/callback`;
  const authUrl = new URL("https://x.com/i/oauth2/authorize");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set(
    "scope",
    "tweet.read tweet.write users.read media.write offline.access"
  );
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const res = NextResponse.redirect(authUrl.toString());
  const cookieOptions = {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax" as const,
    maxAge: 600,
    path: "/",
  };
  res.cookies.set("x_oauth_state", state, cookieOptions);
  res.cookies.set("x_oauth_verifier", verifier, {
    ...cookieOptions,
  });
  return res;
}
