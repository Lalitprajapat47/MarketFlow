
import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSession } from "@/lib/session";

export async function GET() {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const session = await getSession();

  if (!session) {
    return NextResponse.redirect(new URL("/login", appUrl));
  }

  const appId = process.env.META_APP_ID;
  const configId = process.env.META_LOGIN_CONFIG_ID;
  const version = process.env.META_GRAPH_API_VERSION || "v27.0";

  if (!appId || !configId) {
    console.error("Instagram OAuth configuration missing:", {
      appIdPresent: Boolean(appId),
      configIdPresent: Boolean(configId),
    });

    return NextResponse.redirect(
      new URL("/dashboard/integrations?error=instagram_not_configured", appUrl)
    );
  }

  const state = crypto.randomBytes(32).toString("hex");
  const redirectUri = `${appUrl}/api/integrations/instagram/callback`;

  const authUrl = new URL(
    `https://www.facebook.com/${version}/dialog/oauth`
  );

  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("config_id", configId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl.toString());

  response.cookies.set("instagram_oauth_state", state, {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return response;
}
