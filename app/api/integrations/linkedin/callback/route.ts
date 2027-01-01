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
  const savedState = req.cookies.get("li_oauth_state")?.value;

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=linkedin_state", appUrl)
    );
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=linkedin_not_configured", appUrl)
    );
  }

  const redirectUri = `${appUrl}/api/integrations/linkedin/callback`;

  const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=linkedin_token", appUrl)
    );
  }

  const tokenData = await tokenRes.json();

  const userInfoRes = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const userInfo = await userInfoRes.json();

  await prisma.socialAccount.upsert({
    where: { userId_platform: { userId: session.sub, platform: "LINKEDIN" } },
    create: {
      userId: session.sub,
      platform: "LINKEDIN",
      accountLabel: userInfo.name || "LinkedIn account",
      accessToken: encryptSecret(tokenData.access_token),
      expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
      meta: { authorUrn: `urn:li:person:${userInfo.sub}` },
    },
    update: {
      accountLabel: userInfo.name || "LinkedIn account",
      accessToken: encryptSecret(tokenData.access_token),
      expiresAt: new Date(Date.now() + tokenData.expires_in * 1000),
      meta: { authorUrn: `urn:li:person:${userInfo.sub}` },
    },
  });

  const res = NextResponse.redirect(
    new URL("/dashboard/integrations?connected=linkedin", appUrl)
  );
  res.cookies.set("li_oauth_state", "", {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return res;
}
