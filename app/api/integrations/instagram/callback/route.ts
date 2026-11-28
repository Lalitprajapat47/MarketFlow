
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type MetaError = {
    message?: string;
    code?: number;
};

type MetaTokenResponse = {
    access_token?: string;
    token_type?: string;
    expires_in?: number;
    error?: MetaError;
};

type InstagramAccount = {
    id: string;
    username?: string;
};

type InstagramAccountsResponse = {
    data?: InstagramAccount[];
    paging?: {
        next?: string;
    };
    error?: MetaError;
};

type InstagramProfileResponse = {
    id?: string;
    username?: string;
    error?: MetaError;
};

function redirectError(appUrl: string, error: string) {
    return NextResponse.redirect(
        new URL(`/dashboard/integrations?error=${error}`, appUrl)
    );
}

export async function GET(req: NextRequest) {
    const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const version =
        process.env.META_GRAPH_API_VERSION || "v27.0";

    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    const businessId = process.env.META_BUSINESS_ID;

    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(
            new URL("/login", appUrl)
        );
    }

    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const savedState =
        req.cookies.get("instagram_oauth_state")?.value;

    console.log("Instagram OAuth state check:", {
        hasCode: Boolean(code),
        hasState: Boolean(state),
        hasSavedState: Boolean(savedState),
        stateMatches: Boolean(
            state && savedState && state === savedState
        ),
    });

    if (!code || !state || !savedState || state !== savedState) {
        return redirectError(appUrl, "instagram_state");
    }

    if (!appId || !appSecret || !businessId) {
        console.error("Instagram OAuth configuration missing:", {
            hasAppId: Boolean(appId),
            hasAppSecret: Boolean(appSecret),
            hasBusinessId: Boolean(businessId),
        });

        return redirectError(
            appUrl,
            "instagram_not_configured"
        );
    }

    const redirectUri =
        `${appUrl}/api/integrations/instagram/callback`;

    try {
        // 1. Exchange OAuth authorization code for access token.

        const tokenUrl = new URL(
            `https://graph.facebook.com/${version}/oauth/access_token`
        );

        tokenUrl.searchParams.set("client_id", appId);
        tokenUrl.searchParams.set("client_secret", appSecret);
        tokenUrl.searchParams.set("redirect_uri", redirectUri);
        tokenUrl.searchParams.set("code", code);

        const tokenResponse = await fetch(tokenUrl, {
            cache: "no-store",
        });

        const tokenData =
            (await tokenResponse.json()) as MetaTokenResponse;

        if (!tokenResponse.ok || !tokenData.access_token) {
            throw new Error(
                tokenData.error?.message ||
                "Meta authorization code exchange failed."
            );
        }

        const accessToken = tokenData.access_token;

        // 2. Fetch Instagram accounts using Business Portfolio ID.

        const accountsUrl = new URL(
            `https://graph.facebook.com/${version}/${businessId}/owned_instagram_accounts`
        );

        accountsUrl.searchParams.set("access_token", accessToken);

        const accountsResponse = await fetch(accountsUrl, {
            cache: "no-store",
        });

        const accountsData =
            (await accountsResponse.json()) as InstagramAccountsResponse;

        console.log("Instagram business asset lookup:", {
            businessId,
            httpStatus: accountsResponse.status,
            accountCount: accountsData.data?.length ?? 0,
            error: accountsData.error?.message ?? null,
        });

        if (!accountsResponse.ok || accountsData.error) {
            throw new Error(
                accountsData.error?.message ||
                "Could not retrieve Instagram accounts from the business portfolio."
            );
        }

        // 3. Find the Instagram account.

        const instagram = accountsData.data?.find(
            (account) => account.id === "17841462573951499"
        );

        if (!instagram?.id) {
            throw new Error(
                "Instagram @gym_wallaah was not found in this business portfolio."
            );
        }

        if (!instagram?.id) {
            throw new Error(
                "No Instagram account found in this business portfolio. Check business ownership and token permissions."
            );
        }

        console.log("Instagram account found:", {
            instagramUserId: instagram.id,
            username: instagram.username || "unknown",
        });

        // 4. Verify the Instagram account.

        const verifyUrl = new URL(
            `https://graph.facebook.com/${version}/${instagram.id}`
        );

        verifyUrl.searchParams.set("fields", "id,username");
        verifyUrl.searchParams.set("access_token", accessToken);

        const verifyResponse = await fetch(verifyUrl, {
            cache: "no-store",
        });

        const verifyData =
            (await verifyResponse.json()) as InstagramProfileResponse;

        if (
            !verifyResponse.ok ||
            verifyData.error ||
            !verifyData.id
        ) {
            throw new Error(
                verifyData.error?.message ||
                "Instagram account verification failed."
            );
        }

        // 5. Save Instagram account in the database.

        const username =
            verifyData.username || instagram.username || "";

        const accountLabel = username
            ? `@${username}`
            : `Instagram ${verifyData.id}`;

        await prisma.socialAccount.upsert({
            where: {
                userId_platform: {
                    userId: session.sub,
                    platform: "INSTAGRAM",
                },
            },

            create: {
                userId: session.sub,
                platform: "INSTAGRAM",
                accountLabel,
                accessToken,

                expiresAt: tokenData.expires_in
                    ? new Date(
                        Date.now() + tokenData.expires_in * 1000
                    )
                    : null,

                meta: {
                    instagramUserId: verifyData.id,
                    username,
                    tokenType: "SYSTEM_USER",
                },
            },

            update: {
                accountLabel,
                accessToken,

                expiresAt: tokenData.expires_in
                    ? new Date(
                        Date.now() + tokenData.expires_in * 1000
                    )
                    : null,

                meta: {
                    instagramUserId: verifyData.id,
                    username,
                    tokenType: "SYSTEM_USER",
                },
            },
        });

        console.log("Instagram account connected successfully:", {
            username,
            instagramUserId: verifyData.id,
        });

        // 6. Redirect after successful connection.

        const response = NextResponse.redirect(
            new URL(
                "/dashboard/integrations?connected=instagram",
                appUrl
            )
        );

        response.cookies.set("instagram_oauth_state", "", {
            httpOnly: true,
            secure: appUrl.startsWith("https://"),
            sameSite: "lax",
            maxAge: 0,
            path: "/",
        });

        return response;

    } catch (error) {
        console.error(
            "Instagram OAuth callback failed:",
            error instanceof Error
                ? error.message
                : error
        );

        return redirectError(
            appUrl,
            "instagram_callback"
        );
    }
}
