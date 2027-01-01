import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { encryptSecret } from "@/lib/security/secrets";

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL("/login", appUrl));

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("x_oauth_state")?.value;
  const verifier = req.cookies.get("x_oauth_verifier")?.value;

  if (!code || !state || state !== savedState || !verifier) {
    return NextResponse.redirect(new URL("/dashboard/integrations?error=x_state", appUrl));
  }

  const clientId = process.env.X_CLIENT_ID;
  const clientSecret = process.env.X_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=x_not_configured", appUrl)
    );
  }

  const redirectUri = `${appUrl}/api/integrations/x/callback`;
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const tokenRes = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basicAuth}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL("/dashboard/integrations?error=x_token", appUrl));
  }

  const tokenData = await tokenRes.json();

  const meRes = await fetch("https://api.x.com/2/users/me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const me = await meRes.json();

  await prisma.socialAccount.upsert({
    where: { userId_platform: { userId: session.sub, platform: "X" } },
    create: {
      userId: session.sub,
      platform: "X",
      accountLabel: me.data?.username ? `@${me.data.username}` : "X account",
      accessToken: encryptSecret(tokenData.access_token),
      refreshToken: tokenData.refresh_token ? encryptSecret(tokenData.refresh_token) : null,
      expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
    },
    update: {
      accountLabel: me.data?.username ? `@${me.data.username}` : "X account",
      accessToken: encryptSecret(tokenData.access_token),
      refreshToken: tokenData.refresh_token ? encryptSecret(tokenData.refresh_token) : null,
      expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
    },
  });

  const res = NextResponse.redirect(new URL("/dashboard/integrations?connected=x", appUrl));
  const expiredCookieOptions = {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax" as const,
    maxAge: 0,
    path: "/",
  };
  res.cookies.set("x_oauth_state", "", expiredCookieOptions);
  res.cookies.set("x_oauth_verifier", "", expiredCookieOptions);
  return res;
}
