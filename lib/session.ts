import { cookies } from "next/headers";
import { createSessionToken, verifySessionToken, type SessionPayload } from "./auth";

export const SESSION_COOKIE = "mf_session";

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function createSessionCookieValue(
  payload: SessionPayload
): Promise<{ name: string; value: string; maxAge: number }> {
  const token = await createSessionToken(payload);
  return { name: SESSION_COOKIE, value: token, maxAge: 60 * 60 * 24 * 7 };
}
