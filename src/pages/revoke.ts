// Revoking old personal URLs.
//
// Personal URLs (1-year `session:` tokens listed under `user:{email}`) are no
// longer issued, but the ones already out there keep working until they
// expire. This page is the only way left to revoke them early. It is not
// linked from the setup guide and gives no instructions for using a URL.
//
//   GET  /setup/revoke        sign-in form, or the list once signed in (?s=)
//   POST /setup/revoke        sign in (email + password) or sign out
//   POST /revoke?s=           revoke one URL
//   POST /revoke-all?s=       revoke every URL

import { Env } from "../types.js";
import { escapeHtml, getPublicBase, getDocsBase } from "../utils.js";
import { BRAND_FONTS, stylesLink, THEME_COLOR, setupHeader, siteFooter } from "../templates.js";
import { createManageSession } from "../session.js";
import { loginWithCredentials } from "../auth.js";

type TokenEntry = { token: string; createdAt: number };

const pageUrl = (base: string, ms = "") => `${base}/setup/revoke${ms ? `?s=${encodeURIComponent(ms)}` : ""}`;

async function manageEmail(env: Env, ms: string): Promise<string | null> {
  if (!ms) return null;
  const data = await env.SESSIONS.get<{ email: string }>(`manage:${ms}`, "json");
  return data?.email ?? null;
}

/** The user's personal URLs whose `session:` key still exists. */
async function aliveTokens(env: Env, email: string): Promise<TokenEntry[]> {
  const list = await env.SESSIONS.get<TokenEntry[]>(`user:${email}`, "json") ?? [];
  const alive = await Promise.all(list.map(async e => (await env.SESSIONS.get(`session:${e.token}`)) !== null ? e : null));
  return (alive.filter(Boolean) as TokenEntry[]).sort((a, b) => b.createdAt - a.createdAt);
}

function page(base: string, signedIn: boolean, body: string): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revoke old personal URLs — Harvia MCP server</title>
<meta name="robots" content="noindex">
${THEME_COLOR}
${BRAND_FONTS}
${stylesLink(base)}
<style>
main{justify-content:center;}
.column{max-width:${signedIn ? 640 : 420}px;}
.rv-card h1{font-size:1.5rem;margin-bottom:.5rem;}
.rv-card .subtitle{margin-bottom:1.5rem;}
.rv-submit{width:100%;margin-top:1.75rem;padding:.9rem;font-size:.9rem;}
.rv-hint{margin-top:1.25rem;}
.rv-token{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.75rem;color:var(--text-dim);}
.rv-empty{font-size:.9rem;color:var(--text-muted);}
.rv-foot{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-top:1.25rem;}
.rv-foot form{display:inline;}
</style>
</head>
<body>
${setupHeader()}
<main>
<div class="column">
<div class="card rv-card"><div class="card-body">
${body}
</div></div>
</div>
</main>
${siteFooter()}
<script>
document.querySelectorAll('[data-ts]').forEach(function(el){
  el.textContent = new Date(Number(el.getAttribute('data-ts'))).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
});
</script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "no-store" } });
}

function signInPage(base: string, docs: string, hasError: boolean): Response {
  return page(base, false, `
  <h1>Revoke old personal URLs</h1>
  <p class="subtitle">Harvia no longer issues personal URLs. If you made one earlier, it works until it expires. Sign in with your MyHarvia account to revoke it now.</p>
  <form method="POST" action="${escapeHtml(pageUrl(base))}">
    ${hasError ? `<div class="error-msg">Wrong email or password. Try again.</div>` : ""}
    <label for="email">Email</label>
    <input type="email" id="email" name="email" required autocomplete="email" placeholder="you@example.com">
    <label for="password">Password</label>
    <input type="password" id="password" name="password" required autocomplete="current-password" placeholder="••••••••">
    <button type="submit" class="btn btn-primary rv-submit">Sign in</button>
  </form>
  <p class="hint rv-hint">To connect an AI app, follow the <a href="${escapeHtml(docs)}">setup guide</a> instead.</p>`);
}

function listPage(base: string, ms: string, tokens: TokenEntry[]): Response {
  const action = (path: string) => escapeHtml(`${base}${path}?s=${encodeURIComponent(ms)}`);
  const rows = tokens.map(e => `<tr>
      <td><span data-ts="${e.createdAt}"></span></td>
      <td class="rv-token">${escapeHtml(e.token.substring(0, 8))}…</td>
      <td><form method="POST" action="${action("/revoke")}" style="display:inline;">
        <input type="hidden" name="token" value="${escapeHtml(e.token)}">
        <button type="submit" class="revoke-btn" onclick="return confirm('Revoke this URL? Apps that use it lose access to your saunas.')">Revoke</button>
      </form></td>
    </tr>`).join("");

  const list = tokens.length
    ? `<table><thead><tr><th>Created</th><th>ID</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
    : `<p class="rv-empty">You have no active personal URLs. Nothing to revoke.</p>`;

  return page(base, true, `
  <h1>Your old personal URLs</h1>
  <p class="subtitle">Revoking a URL stops it working right away. It doesn't affect apps you connected with the Harvia sign-in.</p>
  ${list}
  <div class="rv-foot">
    ${tokens.length > 1 ? `<form method="POST" action="${action("/revoke-all")}">
      <button type="submit" class="btn btn-primary btn-sm" onclick="return confirm('Revoke all ${tokens.length} URLs?')">Revoke all</button>
    </form>` : "<span></span>"}
    <form method="POST" action="${escapeHtml(pageUrl(base))}">
      <input type="hidden" name="signout" value="${escapeHtml(ms)}">
      <button type="submit" class="btn btn-ghost btn-sm">Sign out</button>
    </form>
  </div>`);
}

/** GET /setup/revoke */
export async function handleRevokePage(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const base = getPublicBase(request);
  const ms = url.searchParams.get("s") ?? "";
  const email = await manageEmail(env, ms);
  if (!email) return signInPage(base, getDocsBase(request), url.searchParams.has("error"));
  return listPage(base, ms, await aliveTokens(env, email));
}

/** POST /setup/revoke: sign in, or sign out. */
export async function handleRevokeSignIn(request: Request, env: Env): Promise<Response> {
  const base = getPublicBase(request);
  const form = await request.formData();

  const signout = (form.get("signout") as string) ?? "";
  if (signout) {
    await env.SESSIONS.delete(`manage:${signout}`);
    return Response.redirect(pageUrl(base), 303);
  }

  const email = ((form.get("email") as string) ?? "").trim();
  const password = (form.get("password") as string) ?? "";
  try {
    await loginWithCredentials(email, password);
  } catch {
    return Response.redirect(`${pageUrl(base)}?error=1`, 303);
  }
  const ms = await createManageSession(env, email);
  return Response.redirect(pageUrl(base, ms), 303);
}

/** POST /revoke?s=: revoke one of the signed-in user's URLs. */
export async function handleRevoke(request: Request, env: Env): Promise<Response> {
  const base = getPublicBase(request);
  const ms = new URL(request.url).searchParams.get("s") ?? "";
  const email = await manageEmail(env, ms);
  if (!email) return Response.redirect(pageUrl(base), 303);

  const token = ((await request.formData()).get("token") as string) ?? "";
  const list = await env.SESSIONS.get<TokenEntry[]>(`user:${email}`, "json") ?? [];
  // Only tokens on this user's own list can be revoked here.
  if (token && list.some(e => e.token === token)) {
    await env.SESSIONS.delete(`session:${token}`);
    await env.SESSIONS.put(`user:${email}`, JSON.stringify(list.filter(e => e.token !== token)));
  }
  return Response.redirect(pageUrl(base, ms), 303);
}

/** POST /revoke-all?s=: revoke every URL of the signed-in user. */
export async function handleRevokeAll(request: Request, env: Env): Promise<Response> {
  const base = getPublicBase(request);
  const ms = new URL(request.url).searchParams.get("s") ?? "";
  const email = await manageEmail(env, ms);
  if (!email) return Response.redirect(pageUrl(base), 303);

  const list = await env.SESSIONS.get<TokenEntry[]>(`user:${email}`, "json") ?? [];
  await Promise.all(list.map(e => env.SESSIONS.delete(`session:${e.token}`)));
  await env.SESSIONS.delete(`user:${email}`);
  return Response.redirect(pageUrl(base, ms), 303);
}
