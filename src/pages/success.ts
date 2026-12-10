import { Env } from "../types.js";
import { escapeHtml, getPublicBase } from "../utils.js";
import { BRAND_FONTS, stylesLink, THEME_COLOR, setupHeader, siteFooter } from "../templates.js";

export async function renderSetupSuccess(request: Request, env: Env, email: string, sessionToken: string, ms: string): Promise<Response> {
  const base = getPublicBase(request);
  const mcpUrl = `${base}/mcp?token=${sessionToken}`;
  const cmd = `claude mcp add harvia --transport http "${mcpUrl}" -s user`;

  const allList = await env.SESSIONS.get<{token:string;createdAt:number}[]>(`user:${email}`, "json") ?? [];
  const alive = (await Promise.all(
    allList.map(async e => {
      const exists = await env.SESSIONS.get(`session:${e.token}`) !== null;
      return exists ? e : null;
    })
  )).filter(Boolean) as {token:string;createdAt:number}[];

  const urlRows = alive.sort((a,b) => b.createdAt - a.createdAt).map(e => {
    const isCurrent = e.token === sessionToken;
    const revokeBtn = isCurrent
      ? `<form method="POST" action="${escapeHtml(base + "/revoke?s=" + ms)}" style="display:inline;">
          <input type="hidden" name="token" value="${escapeHtml(e.token)}">
          <input type="hidden" name="ref" value="logout">
          <button type="submit" class="revoke-btn" onclick="return confirm('Revoke this URL and log out? Apps using it will lose access to your saunas.')">Revoke &amp; log out</button>
        </form>`
      : `<form method="POST" action="${escapeHtml(base + "/revoke?s=" + ms)}" style="display:inline;">
          <input type="hidden" name="token" value="${escapeHtml(e.token)}">
          <input type="hidden" name="current" value="${escapeHtml(sessionToken)}">
          <button type="submit" class="revoke-btn" onclick="return confirm('Revoke this URL?')">Revoke</button>
        </form>`;
    return `<tr${isCurrent ? ' class="sc-current"' : ''}>
      <td><span data-ts="${e.createdAt}"></span>${isCurrent ? ' <span class="sc-badge">new</span>' : ''}</td>
      <td class="sc-token">${escapeHtml(e.token.substring(0,12))}…</td>
      <td>${revokeBtn}</td>
    </tr>`;
  }).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Harvia MCP Setup</title>
${THEME_COLOR}
${BRAND_FONTS}
${stylesLink(base)}
<style>
main{align-items:center;}
.column{max-width:640px;}
.card{margin-bottom:1rem;}
.sc-lead{font-size:.875rem;color:var(--text-muted);line-height:1.6;}
.sc-actions{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;}
.sc-link{font-size:.8rem;color:var(--text-dim);text-decoration:none;border-bottom:1px solid var(--line-strong);}
.sc-link:hover{color:var(--text);border-bottom-color:var(--text);}
.sc-hint{margin-top:1.1rem;}
.sc-aside{font-size:.8rem;color:var(--text-muted);line-height:1.6;margin-top:.85rem;}
/* The row for the URL just issued. */
.sc-current{background:rgba(237,28,36,.08);}
.sc-badge{
  font-family:var(--font-display);font-weight:700;
  font-size:.62rem;letter-spacing:.08em;text-transform:uppercase;
  background:var(--harvia-red);color:var(--natural-white);
  padding:2px 7px;border-radius:var(--radius);margin-left:6px;
}
.sc-token{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.75rem;color:var(--text-dim);}
details.card>summary{list-style:none;cursor:pointer;}
details.card>summary::-webkit-details-marker{display:none;}
details.card>summary.card-header{transition:background-color .15s;}
details.card>summary.card-header:hover{background:rgba(255,255,255,.06);}
.note code{font-size:.76rem;}
</style>
<script>
function copyText(text, btn) {
  navigator.clipboard.writeText(text);
  const orig = btn.textContent;
  btn.textContent = '✓ Copied';
  btn.classList.add('ok');
  setTimeout(() => { btn.textContent = orig; btn.classList.remove('ok'); }, 2000);
}
function openManage() {
  const d = document.getElementById('manage-urls');
  if (d) { d.open = true; setTimeout(() => d.scrollIntoView({behavior:'smooth'}), 50); }
}
function toggleUrl() {
  const box = document.getElementById('url-box');
  const btn = document.getElementById('url-toggle');
  if (!box || !btn) return;
  const visible = box.dataset.visible === '1';
  box.textContent = visible ? '••••••••••••••••••••••••••••••••••••••••' : box.dataset.url;
  box.dataset.visible = visible ? '0' : '1';
  btn.textContent = visible ? 'Show URL' : 'Hide URL';
}
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('[data-ts]').forEach(function(el) {
    const d = new Date(Number(el.getAttribute('data-ts')));
    const date = d.toLocaleDateString(undefined, {day:'numeric', month:'short', year:'numeric'});
    const time = d.toLocaleTimeString(undefined, {hour:'2-digit', minute:'2-digit'});
    el.innerHTML = date + '<br><span style="font-size:.75rem;color:var(--text2);">' + time + '</span>';
  });
});
</script>
</head>
<body>
${setupHeader({ base })}
<main>
<div class="column">

<div class="card">
  <div class="card-header"><h2>Your personal Harvia MCP server URL</h2></div>
  <div class="card-body">
    <p class="sc-lead">Paste this URL into apps that can&rsquo;t open a sign-in page. Anyone with it can use your saunas, so keep it private like a password.</p>
    <div id="url-box" class="url-box" data-url="${escapeHtml(mcpUrl)}" data-visible="0">••••••••••••••••••••••••••••••••••••••••</div>
    <div class="sc-actions">
      <button class="btn btn-primary btn-sm" onclick="copyText('${escapeHtml(mcpUrl)}',this)">Copy URL</button>
      <button id="url-toggle" class="btn btn-ghost btn-sm" onclick="toggleUrl()">Show URL</button>
      <a href="#manage-urls" onclick="openManage()" class="sc-link">Manage your URLs</a>
    </div>
    <p class="hint sc-hint">URLs stay valid for one year. If you change your MyHarvia password, generate a new URL.</p>
  </div>
</div>

<div class="card">
  <div class="card-header"><h2>Add it to your app</h2></div>
  <div class="card-body">
    <div class="step-row"><div class="step-num">1</div><p>Click <strong>Copy URL</strong> above.</p></div>
    <div class="step-row"><div class="step-num">2</div><p>In your AI app, add a remote (HTTP) MCP server named <strong>Harvia</strong> and paste the URL as the server URL. No sign-in is needed.</p></div>
    <div class="step-row"><div class="step-num">3</div><p>Start a new chat and ask <strong>List my saunas</strong>.</p></div>
    <p class="sc-aside">Using Claude Code? Run this command instead:</p>
    <div class="cmd-box">${escapeHtml(cmd)}</div>
    <button class="btn btn-primary btn-sm" onclick="copyText('${escapeHtml(cmd)}',this)">Copy command</button>
    <p class="sc-aside">If your app can open a sign-in page, you don&rsquo;t need a personal URL. Follow <a href="${escapeHtml(base + "/setup")}">your app&rsquo;s setup guide</a> instead.</p>
  </div>
</div>

<details class="card" id="manage-urls">
  <summary class="card-header">
    <h2>Manage your URLs</h2>
  </summary>
  <table>
    <thead><tr><th>Created</th><th>Token</th><th></th></tr></thead>
    <tbody>${urlRows}</tbody>
  </table>
  <div class="table-footer">
    <a href="${escapeHtml(base+"/setup?s="+ms)}" class="btn btn-primary btn-sm">+ Generate new URL</a>
    ${alive.length > 1 ? `<form method="POST" action="${escapeHtml(base+"/revoke-all?s="+ms)}">
      <input type="hidden" name="current" value="${escapeHtml(sessionToken)}">
      <button type="submit" class="btn btn-ghost btn-sm" onclick="return confirm('Revoke all ${alive.length - 1} previous URL${alive.length - 1 !== 1 ? "s" : ""}?')">Revoke all previous URLs</button>
    </form>` : ""}
  </div>
</details>

</div>
</main>
${siteFooter()}
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
}
