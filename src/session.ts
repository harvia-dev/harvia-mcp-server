// KV key scheme:
//   session:{token}   — MCP session (Harvia idToken + refreshToken). OAuth: 30 days.
//                       Old personal URLs: 1 year; no longer issued, kept working.
//   manage:{token}    — 1-hour web session for revoking old personal URLs (email only)
//   user:{email}      — the user's old personal URL tokens

import { Env, Session } from "./types.js";
import { generateToken } from "./utils.js";
import { refreshWithToken } from "./auth.js";

/** Returns a valid Harvia idToken, silently refreshing it if it is within 60 s of expiry. */
export async function getValidIdToken(env: Env, sessionToken: string, session: Session): Promise<string> {
  if (Date.now() < session.expiresAt - 60_000) {
    return session.idToken;
  }
  const refreshed = await refreshWithToken(session.refreshToken, session.email);
  const updated: Session = { ...session, ...refreshed };
  await env.SESSIONS.put(`session:${sessionToken}`, JSON.stringify(updated), {
    expirationTtl: 30 * 24 * 60 * 60,
  });
  return updated.idToken;
}

/** Creates a 1-hour manage session for the revoke page, after a password sign-in. */
export async function createManageSession(env: Env, email: string): Promise<string> {
  const ms = generateToken();
  await env.SESSIONS.put(`manage:${ms}`, JSON.stringify({ email }), { expirationTtl: 3600 });
  return ms;
}
