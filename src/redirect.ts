// Rules for OAuth redirect_uri values. The sign-in flow sends the user's
// authorization code to redirect_uri, so an unchecked value would let anyone
// craft a sign-in link that delivers a Harvia session to their own server, or
// runs script on this origin via a javascript: URL.

import { Env } from "./types.js";

/** Hosted AI clients whose web callbacks are known. Others still work, but the sign-in page names their host. */
const KNOWN_CALLBACK_HOSTS = new Set([
  "claude.ai",
  "claude.com",
  "chatgpt.com",
  "vscode.dev",
  "insiders.vscode.dev",
  "oauth-redirect.googleusercontent.com", // Gemini web app custom MCP apps
  "antigravity.google", // Google Antigravity (paste-code OAuth callback)
]);

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Schemes that can never be a redirect target: they run code or read local data. */
const BLOCKED_SCHEMES = new Set(["javascript", "data", "vbscript", "file", "blob", "about", "filesystem"]);

export type RedirectCheck =
  | { ok: true; url: URL; kind: "loopback" | "known" | "app" | "other" }
  | { ok: false; reason: string };

/**
 * Accepts https URLs, http only on loopback (RFC 8252 §7.3), and native-app
 * private-use schemes (RFC 8252 §7.1). Rejects fragments and code-running schemes.
 */
export function checkRedirectUri(raw: string | null | undefined): RedirectCheck {
  if (!raw) return { ok: false, reason: "redirect_uri is missing" };
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: "redirect_uri is not a valid URL" };
  }
  if (url.hash) return { ok: false, reason: "redirect_uri must not contain a fragment" };

  const scheme = url.protocol.slice(0, -1).toLowerCase();
  if (BLOCKED_SCHEMES.has(scheme)) return { ok: false, reason: `redirect_uri scheme "${scheme}" is not allowed` };

  if (scheme === "http" || scheme === "https") {
    if (url.username || url.password) return { ok: false, reason: "redirect_uri must not contain credentials" };
    const host = url.hostname.toLowerCase();
    if (LOOPBACK_HOSTS.has(host)) return { ok: true, url, kind: "loopback" };
    if (scheme === "http") return { ok: false, reason: "http redirect_uri is only allowed for localhost" };
    return { ok: true, url, kind: KNOWN_CALLBACK_HOSTS.has(host) ? "known" : "other" };
  }

  if (!/^[a-z][a-z0-9+.-]*$/.test(scheme)) return { ok: false, reason: "redirect_uri scheme is not valid" };
  return { ok: true, url, kind: "app" };
}

/**
 * HTTP loopback redirects may change port between registration and use
 * (RFC 8252 §7.3). The exception is for http only: a private-use scheme that
 * happens to name localhost, such as myapp://localhost:4000, must match exactly.
 */
function sameRedirect(a: URL, b: URL): boolean {
  if (a.protocol === "http:" && b.protocol === "http:"
      && LOOPBACK_HOSTS.has(a.hostname) && LOOPBACK_HOSTS.has(b.hostname)) {
    return a.hostname === b.hostname && a.pathname === b.pathname && a.search === b.search;
  }
  return a.href === b.href;
}

export interface RegisteredClient {
  redirectUris: string[];
  clientName: string;
}

const CLIENT_TTL_SECONDS = 365 * 24 * 60 * 60;

export async function saveClient(env: Env, clientId: string, client: RegisteredClient): Promise<void> {
  await env.SESSIONS.put(`client:${clientId}`, JSON.stringify(client), { expirationTtl: CLIENT_TTL_SECONDS });
}

/**
 * Full check used by /authorize and /login. Clients registered since client
 * records were kept must use one of their registered redirect_uris; clients
 * registered before that (no record) only get the URL rules.
 */
export async function checkAuthorizeRedirect(
  env: Env,
  clientId: string | null,
  rawRedirectUri: string | null,
): Promise<RedirectCheck & { clientName?: string }> {
  const check = checkRedirectUri(rawRedirectUri);
  if (!check.ok || !clientId) return check;

  const client = await env.SESSIONS.get<RegisteredClient>(`client:${clientId}`, "json");
  if (!client) return check;

  const registered = client.redirectUris.some((r) => {
    try {
      return sameRedirect(new URL(r), check.url);
    } catch {
      return false;
    }
  });
  if (!registered) return { ok: false, reason: "redirect_uri is not registered for this client" };
  return { ...check, clientName: client.clientName };
}
