import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { encryptSecret } from "@/lib/security/secrets";

type MetaError = { message?: string; code?: number };
type MetaTokenResponse = { access_token?: string; expires_in?: number; error?: MetaError };
type InstagramAccount = { id: string; username?: string };
type InstagramAccountsResponse = { data?: InstagramAccount[]; error?: MetaError };
type InstagramProfileResponse = { id?: string; username?: string; error?: MetaError };

function redirectError(appUrl: string, error: string) {
  return NextResponse.redirect(new URL(`/dashboard/integrations?error=${error}`, appUrl));
}

export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const version = process.env.META_GRAPH_API_VERSION || "v27.0";
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const session = await getSession();

  if (!session) return NextResponse.redirect(new URL("/login", appUrl));
  if (req.nextUrl.searchParams.get("error")) return redirectError(appUrl, "instagram_callback");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("instagram_oauth_state")?.value;
  if (!code || !state || !savedState || state !== savedState) {
    return redirectError(appUrl, "instagram_state");
  }
  if (!appId || !appSecret) return redirectError(appUrl, "instagram_not_configured");

  const redirectUri = `${appUrl}/api/integrations/instagram/callback`;

  try {
    // Unified Login uses the Meta app credentials to exchange the Facebook Login code.
    const tokenUrl = new URL(`https://graph.facebook.com/${version}/oauth/access_token`);
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenResponse = await fetch(tokenUrl, { cache: "no-store" });
    const tokenData = (await tokenResponse.json()) as MetaTokenResponse;
    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error(tokenData.error?.message || "Meta authorization code exchange failed.");
    }

    const accessToken = tokenData.access_token;

    // With Unified Login, /me is the system user. Fetch the Instagram assets
    // explicitly assigned to this integration token.
    const accountsUrl = new URL(`https://graph.facebook.com/${version}/me/assigned_instagram_accounts`);
    accountsUrl.searchParams.set("fields", "id,username");
    accountsUrl.searchParams.set("access_token", accessToken);
    const accountsResponse = await fetch(accountsUrl, { cache: "no-store" });
    const accountsData = (await accountsResponse.json()) as InstagramAccountsResponse;

    if (!accountsResponse.ok || accountsData.error) {
      throw new Error(accountsData.error?.message || "Could not retrieve Instagram accounts shared during Meta login.");
    }

    const assignedAccounts = accountsData.data ?? [];
    if (assignedAccounts.length === 0) {
      throw new Error("No Instagram account was shared. Reconnect and share an Instagram professional account with MarketFlow.");
    }
    if (assignedAccounts.length > 1) {
      throw new Error("Multiple Instagram accounts were shared. MarketFlow currently supports one account per user; reconnect and share only the account you want to publish to.");
    }

    const instagram = assignedAccounts[0];
    const verifyUrl = new URL(`https://graph.facebook.com/${version}/${instagram.id}`);
    verifyUrl.searchParams.set("fields", "id,username");
    verifyUrl.searchParams.set("access_token", accessToken);
    const verifyResponse = await fetch(verifyUrl, { cache: "no-store" });
    const verifyData = (await verifyResponse.json()) as InstagramProfileResponse;

    if (!verifyResponse.ok || verifyData.error || !verifyData.id) {
      throw new Error(verifyData.error?.message || "Instagram account verification failed.");
    }

    const username = verifyData.username || instagram.username || "";
    const accountLabel = username ? `@${username}` : `Instagram ${verifyData.id}`;

    await prisma.socialAccount.upsert({
      where: { userId_platform: { userId: session.sub, platform: "INSTAGRAM" } },
      create: {
        userId: session.sub,
        platform: "INSTAGRAM",
        accountLabel,
        accessToken: encryptSecret(accessToken),
        expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
        meta: { instagramUserId: verifyData.id, username, tokenType: "SYSTEM_USER", authMode: "UNIFIED_LOGIN" },
      },
      update: {
        accountLabel,
        accessToken: encryptSecret(accessToken),
        expiresAt: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
        meta: { instagramUserId: verifyData.id, username, tokenType: "SYSTEM_USER", authMode: "UNIFIED_LOGIN" },
      },
    });

    const response = NextResponse.redirect(new URL("/dashboard/integrations?connected=instagram", appUrl));
    response.cookies.set("instagram_oauth_state", "", {
      httpOnly: true, secure: appUrl.startsWith("https://"), sameSite: "lax", maxAge: 0, path: "/",
    });
    return response;
  } catch (error) {
    console.error("Instagram Unified Login callback failed:", error instanceof Error ? error.message : error);
    const response = redirectError(appUrl, "instagram_callback");
    response.cookies.set("instagram_oauth_state", "", {
      httpOnly: true, secure: appUrl.startsWith("https://"), sameSite: "lax", maxAge: 0, path: "/",
    });
    return response;
  }
}
