import { Env, Session } from "../types.js";
import { escapeHtml, getPublicBase } from "../utils.js";
import { BRAND_FONTS, stylesLink, THEME_COLOR, setupHeader, siteFooter } from "../templates.js";
import { createManageSession, createMcpSession } from "../session.js";
import { loginWithCredentials } from "../auth.js";
import { renderSetupSuccess } from "./success.js";
import { BRAND_ICONS } from "../icons.js";
import { CLIENTS, FAQ, PROMPTS, EXAMPLE_PROMPT, MOVED_TO_FAQ, PERSONAL_URL, Client, Topic, b } from "./setup-content.js";

// The setup docs: an app grid and FAQ at /setup, one page per AI app at
// /setup/<app>, and the personal URL form at /setup/personal-url. Content is in setup-content.ts.

// --------------------------------------------------------------- helpers

function codeBlock(code: string): string {
  return `<div class="cb"><code>${escapeHtml(code)}</code><button type="button" class="copy-btn" data-copy="${escapeHtml(code)}" aria-label="Copy">Copy</button></div>`;
}

function pageUrl(base: string, slug: string): string {
  return slug ? `${base}/setup/${slug}` : `${base}/setup`;
}

/** Expands the {{code:…}} and {{link:…}} placeholders used in the content. */
function expand(html: string, base: string): string {
  return html
    .replace(/\{\{code:([^}]*)\}\}/g, (_, code) => codeBlock(decodeURIComponent(code)))
    .replace(/\{\{link:([a-z-]+):([^}]*)\}\}/g, (_, slug, label) =>
      `<a href="${pageUrl(base, slug)}">${escapeHtml(decodeURIComponent(label))}</a>`);
}

function icon(id: string): string {
  return BRAND_ICONS[id] ?? "";
}

// ------------------------------------------------------------------ shell

const SETUP_CSS = `
/* Brand warmth: a red glow behind the top of every setup page, on top of
   the shared per-viewport glow from styles.ts. */
body{
  background-image:
    radial-gradient(70% 520px at 50% 0%,rgba(237,28,36,.30) 0%,rgba(237,28,36,.10) 45%,rgba(237,28,36,0) 75%),
    radial-gradient(75% 50% at 50% 34%,rgba(237,28,36,.18) 0%,rgba(237,28,36,.07) 44%,rgba(237,28,36,0) 76%);
  background-repeat:no-repeat,repeat-y;
  background-size:100% 900px,100% 100dvh;
}
.eyebrow{
  display:inline-flex;align-items:center;gap:.5rem;
  font-family:var(--font-display);font-weight:700;
  font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;
  color:var(--harvia-red);
}
.eyebrow::before{content:'';width:18px;height:2px;background:var(--harvia-red);}
.ic{font-size:.85em;background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:var(--radius);padding:.05em .35em;color:var(--text);word-break:break-word;}

/* ---- overview */
.ov{width:100%;max-width:820px;}
/* Hero, grid and FAQ share one centred column. */
.ov{text-align:center;}
.ov .eyebrow{margin-bottom:1rem;}
.ov h1{margin-bottom:.85rem;}
.ov .subtitle{max-width:52ch;font-size:1rem;margin:0 auto;}
/* Nine apps: a 3 x 3 grid at every width. Cards match Mobbin's picker,
   about 156 x 100 px. */
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,160px));justify-content:center;gap:.75rem;margin-top:2.25rem;}
.card-app{
  position:relative;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.65rem;
  min-height:100px;padding:.9rem .5rem;
  background:linear-gradient(180deg,rgba(237,28,36,.09),rgba(237,28,36,.02)) var(--bg-1);
  border:1px solid rgba(237,28,36,.2);border-radius:10px;
  color:var(--text);text-decoration:none;text-align:center;
  transition:border-color .15s,background-color .15s,box-shadow .15s;
}
.card-app:hover{border-color:var(--harvia-red);background:rgba(237,28,36,.16);color:var(--text);box-shadow:0 8px 28px -12px rgba(237,28,36,.55);}
.card-app:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}
.card-app svg{width:20px;height:20px;}
.card-app .name{font-family:var(--font-body);font-weight:500;font-size:.875rem;line-height:1.25;}
/* ---- FAQ */
.faq{margin-top:5rem;text-align:left;}
.faq>h2{font-size:clamp(1.5rem,3.5vw,2.2rem);letter-spacing:-.02em;text-align:center;margin-bottom:2.25rem;}
.faq details{background:var(--bg-1);border:1px solid var(--line);border-radius:12px;transition:border-color .15s,background-color .15s;scroll-margin-top:calc(var(--header-h) + 16px);}
.faq details+details{margin-top:.75rem;}
.faq details:hover,.faq details[open]{border-color:var(--line-strong);}
.faq details[open]{background:var(--bg-2);border-color:rgba(237,28,36,.55);box-shadow:inset 3px 0 0 var(--harvia-red);}
.faq summary{
  list-style:none;cursor:pointer;
  display:flex;align-items:center;justify-content:space-between;gap:1rem;
  padding:1.15rem 1.35rem;
  font-weight:500;font-size:1rem;line-height:1.4;color:var(--text);
}
.faq summary::-webkit-details-marker{display:none;}
.faq summary:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;border-radius:12px;}
.faq summary svg{width:18px;height:18px;flex-shrink:0;color:var(--text-muted);transition:transform .2s;}
.faq details[open] summary svg{transform:rotate(180deg);color:var(--harvia-red);}
.faq .a{padding:0 1.35rem 1.25rem;}
.faq .a p,.faq .a li{font-size:.92rem;color:var(--text-muted);line-height:1.65;}
.faq .a p+p,.faq .a p+ul,.faq .a ul+p{margin-top:.6rem;}
.faq .a ul{margin-left:1.15rem;}
.faq .a li+li{margin-top:.3rem;}
.faq .a a{color:var(--text);text-decoration:underline;text-underline-offset:2px;}
.faq .a a:hover{color:var(--harvia-red);}

/* ---- docs layout */
main.docs{align-items:stretch;}
.docs-wrap{display:grid;grid-template-columns:230px minmax(0,1fr);gap:3.5rem;width:100%;max-width:1100px;margin:0 auto;}
.side{position:sticky;top:calc(var(--header-h) + 32px);align-self:start;max-height:calc(100vh - var(--header-h) - 48px);overflow-y:auto;padding-bottom:1rem;}
.side-group+.side-group{margin-top:1.5rem;}
.side-label{
  font-family:var(--font-display);font-weight:700;
  font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);margin:0 0 .5rem .65rem;
}
.side a{
  display:flex;align-items:center;gap:.6rem;
  padding:.42rem .65rem;border-radius:6px;
  font-size:.875rem;color:var(--text-muted);text-decoration:none;
  transition:background-color .15s,color .15s;
}
.side a svg{width:15px;height:15px;flex-shrink:0;opacity:.8;}
.side a:hover{background:rgba(255,255,255,.05);color:var(--text);}
.side a[aria-current="page"]{background:rgba(237,28,36,.14);color:var(--text);font-weight:500;box-shadow:inset 2px 0 0 var(--harvia-red);}
.side a[aria-current="page"] svg{opacity:1;color:var(--harvia-red);}

.doc{max-width:700px;min-width:0;}
.back{display:none;align-items:center;gap:.4rem;font-size:.85rem;color:var(--text-muted) !important;text-decoration:none !important;margin-bottom:1.5rem;}
.back:hover{color:var(--text) !important;}
.doc-title{display:flex;align-items:center;gap:1rem;margin-bottom:1rem;}
.doc-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;flex-shrink:0;background:var(--harvia-red);color:var(--natural-white);border-radius:12px;box-shadow:0 10px 30px -10px rgba(237,28,36,.7);}
.doc-icon svg{width:26px;height:26px;}
.doc h1{font-size:clamp(1.6rem,3.5vw,2.2rem);}
.doc-where{font-size:.8rem;color:var(--text-dim);margin-top:.3rem;}
.doc .intro{font-size:1rem;color:var(--text-muted);line-height:1.65;}
.doc h2{position:relative;font-size:1.2rem;letter-spacing:-.01em;margin:2.75rem 0 1rem;padding-top:1.75rem;border-top:1px solid var(--line);scroll-margin-top:calc(var(--header-h) + 16px);}
.doc h2::before{content:'';position:absolute;top:-1px;left:0;width:32px;height:2px;background:var(--harvia-red);}
.doc h3{font-family:var(--font-body);font-weight:600;font-size:.95rem;margin:1.5rem 0 .4rem;}
.doc p,.doc .p{font-size:.92rem;color:var(--text-muted);line-height:1.65;}
.doc strong{color:var(--text);}
.doc a{color:var(--text);text-decoration:underline;text-underline-offset:2px;}
.doc a:hover{color:var(--harvia-red);}
.callout{margin-top:1.5rem;background:rgba(237,28,36,.08);border:1px solid rgba(237,28,36,.3);border-left:3px solid var(--harvia-red);border-radius:var(--radius);padding:.9rem 1.1rem;}
.callout .cl-label{font-family:var(--font-display);font-weight:700;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--text-dim);margin-bottom:.4rem;}
.callout ul{list-style:none;}
.callout li{font-size:.875rem;color:var(--text-muted);line-height:1.6;padding-left:1rem;position:relative;}
.callout li+li{margin-top:.35rem;}
.callout li::before{content:'';position:absolute;left:0;top:.65em;width:5px;height:5px;background:var(--text-dim);}

.steps-doc{list-style:none;}
.steps-doc>li{display:flex;gap:.9rem;align-items:flex-start;}
.steps-doc>li+li{margin-top:1.25rem;}
.steps-doc .step-num{width:26px;height:26px;font-size:.78rem;margin-top:0;}
.s-body{flex:1;min-width:0;}
.s-body>p{padding-top:.15rem;}
.s-or{margin-top:.9rem;}
.s-list{list-style:none;margin-top:.5rem;}
.s-list li{font-size:.92rem;color:var(--text-muted);line-height:1.6;padding-left:1rem;position:relative;}
.s-list li+li{margin-top:.45rem;}
.s-list li::before{content:'';position:absolute;left:0;top:.68em;width:5px;height:5px;background:var(--text-dim);}
.doc p.tip{font-size:.85rem;color:var(--text-dim);margin-top:1rem;}

.cb{display:flex;align-items:flex-start;gap:.5rem;background:#000;border:1px solid var(--line);border-radius:8px;padding:.6rem .6rem .6rem .95rem;margin:.6rem 0 0;}
.cb code{flex:1;min-width:0;font-size:.82rem;line-height:1.55;color:var(--text);white-space:pre-wrap;word-break:break-all;padding-top:.15rem;}
/* Copy is the main action on these pages, so it gets the brand red. */
.cb .copy-btn{padding:.4rem .7rem;background:var(--harvia-red);border-color:var(--harvia-red);color:var(--natural-white);}
.cb .copy-btn:hover{background:var(--deep-red);border-color:var(--deep-red);color:var(--natural-white);}
.cb .copy-btn.ok{background:transparent;border-color:var(--harvia-red);color:var(--harvia-red);}
.cb.prompt-cb code{font-family:var(--font-body);font-size:.92rem;}

.pager{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:3.5rem;padding-top:1.75rem;border-top:1px solid var(--line);}
.doc .pager a{display:flex;flex-direction:column;gap:.2rem;padding:.85rem 1rem;border:1px solid var(--line);border-radius:8px;text-decoration:none;}
.doc .pager a:hover{border-color:var(--line-strong);color:inherit;}
.pager .dir{font-size:.72rem;color:var(--text-dim);}
.pager .nm{font-size:.9rem;color:var(--text);font-weight:500;}
.doc .pager .next{text-align:right;align-items:flex-end;grid-column:2;}

/* ---- copyable prompts */
.prompts{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem;}
.prompt{
  font-family:var(--font-body);font-size:.875rem;color:var(--text);
  background:var(--bg-1);border:1px solid var(--line-strong);border-radius:8px;
  padding:.55rem .85rem;cursor:pointer;transition:border-color .15s,background-color .15s;
}
.prompt:hover{border-color:var(--text-muted);background:var(--bg-2);}
.prompt.ok{border-color:var(--harvia-red);}
.prompt:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}

/* ---- personal URL form */
.alt-card{margin-top:1.75rem;background:var(--bg-1);border:1px solid var(--line);border-radius:8px;padding:1.4rem;}
.doc .alt-card .warn{font-size:.85rem;margin-bottom:.25rem;}
.su-submit{width:100%;margin-top:1.5rem;padding:.9rem;font-size:.9rem;}
.su-hint{margin-top:1rem;}

@media (max-width:960px){
  .docs-wrap{grid-template-columns:200px minmax(0,1fr);gap:2.5rem;}
}
@media (max-width:800px){
  .docs-wrap{display:block;}
  .side{display:none;}
  .back{display:inline-flex;}
}
@media (max-width:560px){
  .grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:2rem;}
  .card-app{min-height:92px;padding:.8rem .35rem;}
  .card-app .name{font-size:.8rem;}
  .faq{margin-top:3.5rem;}
  .faq>h2{margin-bottom:1.5rem;}
  .faq summary{padding:1rem 1.1rem;font-size:.95rem;}
  .faq .a{padding:0 1.1rem 1.1rem;}
  .doc h2{margin-top:2.25rem;padding-top:1.5rem;}
  .alt-card{padding:1.15rem 1rem;}
  .pager{grid-template-columns:1fr;}
  .doc .pager .next{grid-column:1;}
}
`;

const SETUP_SCRIPT = `<script>
(function () {
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function flash(btn) {
    if (btn.classList.contains('prompt')) {
      btn.classList.add('ok');
      setTimeout(function () { btn.classList.remove('ok'); }, 1500);
      return;
    }
    var orig = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', orig);
    btn.textContent = 'Copied';
    btn.classList.add('ok');
    setTimeout(function () { btn.textContent = orig; btn.classList.remove('ok'); }, 1500);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
    flash(btn);
  });

  // /setup#faq-<id> opens that answer.
  function openFromHash() {
    var id = location.hash.slice(1);
    if (id.indexOf('faq-') !== 0) return;
    var d = document.getElementById(id);
    if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'start' }); }
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
</script>`;

function shell(base: string, title: string, description: string, mainClass: string, body: string): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${THEME_COLOR}
${BRAND_FONTS}
${stylesLink(base)}
<style>${SETUP_CSS}</style>
</head>
<body>
${setupHeader()}
<main${mainClass ? ` class="${mainClass}"` : ""}>
${body}
</main>
${siteFooter()}
${SETUP_SCRIPT}
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
}

// --------------------------------------------------------------- overview

function renderOverview(base: string): Response {
  const cards = CLIENTS.map(cl => `<a class="card-app" href="${pageUrl(base, cl.id)}">
      ${icon(cl.id)}
      <span class="name">${escapeHtml(cl.name)}</span>
    </a>`).join("");
  const chevron = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`;
  const prompts = PROMPTS.map(p => `<button type="button" class="prompt" data-copy="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("");
  const faq = FAQ.map(f => `<details id="faq-${f.id}">
      <summary>${escapeHtml(f.q)}${chevron}</summary>
      <div class="a">${f.a.replace("{{prompts}}", prompts)}</div>
    </details>`).join("");
  return shell(base,
    "Connect Harvia to your AI assistant — Harvia MCP server",
    "Set up the Harvia MCP server in Claude, ChatGPT, Gemini and other AI apps, and sign in with your MyHarvia account.",
    "",
    `<div class="ov">
    <p class="eyebrow">Harvia MCP server</p>
    <h1>Connect Harvia to your AI&nbsp;assistant</h1>
    <p class="subtitle">Check and control your sauna by chatting with AI. Choose your app to get started. All you need is your MyHarvia account.</p>
    <nav class="grid" aria-label="AI apps">${cards}</nav>
    <section class="faq" id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">Frequently asked questions</h2>
      ${expand(faq, base)}
    </section>
  </div>`);
}

// ------------------------------------------------------------------- docs

type Page = { kind: "client"; item: Client } | { kind: "topic"; item: Topic };

const PAGES: Page[] = [
  ...CLIENTS.map(item => ({ kind: "client" as const, item })),
  { kind: "topic", item: PERSONAL_URL },
];

const faqUrl = (base: string, id = "") => `${base}/setup#faq${id ? `-${id}` : ""}`;

function sidebar(base: string, active: string): string {
  const link = (slug: string, label: string, ico = "") =>
    `<a href="${pageUrl(base, slug)}"${slug === active ? ` aria-current="page"` : ""}>${ico}<span>${escapeHtml(label)}</span></a>`;
  return `<aside class="side" aria-label="Setup guide">
    <div class="side-group">${link("", "Overview")}</div>
    <div class="side-group"><p class="side-label">Apps</p>${CLIENTS.map(cl => link(cl.id, cl.name, icon(cl.id))).join("")}</div>
    <div class="side-group"><p class="side-label">Help</p><a href="${faqUrl(base)}"><span>FAQ</span></a>${link(PERSONAL_URL.id, PERSONAL_URL.name)}</div>
  </aside>`;
}

function pager(base: string, slug: string): string {
  const i = PAGES.findIndex(p => p.item.id === slug);
  const prev = PAGES[i - 1]?.item;
  const next = PAGES[i + 1]?.item;
  return `<nav class="pager" aria-label="More pages">
    ${prev ? `<a class="prev" href="${pageUrl(base, prev.id)}"><span class="dir">← Previous</span><span class="nm">${escapeHtml(prev.name)}</span></a>` : ""}
    ${next ? `<a class="next" href="${pageUrl(base, next.id)}"><span class="dir">Next →</span><span class="nm">${escapeHtml(next.name)}</span></a>` : ""}
  </nav>`;
}

function docShell(base: string, slug: string, title: string, description: string, content: string): Response {
  return shell(base, `${title} — Harvia MCP server setup`, description, "docs",
    `<div class="docs-wrap">
    ${sidebar(base, slug)}
    <article class="doc">
      <a class="back" href="${pageUrl(base, "")}">← All apps</a>
      ${content}
      ${pager(base, slug)}
    </article>
  </div>`);
}

function renderClient(base: string, cl: Client): Response {
  const notes = cl.notes?.length
    ? `<div class="callout"><p class="cl-label">Before you start</p><ul>${cl.notes.map(n => `<li>${n}</li>`).join("")}</ul></div>`
    : "";
  const steps = cl.steps.length
    ? `<h2 id="setup">Setup</h2><ol class="steps-doc">${cl.steps.map((s, i) =>
        `<li><span class="step-num">${i + 1}</span><div class="s-body"><p>${s.html}</p>${s.code ? codeBlock(s.code) : ""}${s.more ?? ""}</div></li>`).join("")}</ol>`
    : "";
  const tips = cl.tips?.map(t => `<p class="tip">${t}</p>`).join("") ?? "";
  const usage = cl.usage
    ? `<h2 id="usage">Usage</h2>
       <p>${cl.usage}</p>
       <div class="cb prompt-cb"><code>${escapeHtml(EXAMPLE_PROMPT)}</code><button type="button" class="copy-btn" data-copy="${escapeHtml(EXAMPLE_PROMPT)}" aria-label="Copy">Copy</button></div>
       ${cl.usageNote ? `<p class="tip">${cl.usageNote}</p>` : ""}
       <p class="tip">More ideas: <a href="${faqUrl(base, "what-can-it-do")}">What can I ask the AI to do?</a></p>`
    : "";
  const trouble = cl.troubleshooting?.length
    ? `<h2 id="troubleshooting">Troubleshooting</h2>
       ${cl.troubleshooting.map(t => `<h3>${t.q}</h3><div class="p">${t.a}</div>`).join("")}
       <p class="tip">Still stuck? See the <a href="${faqUrl(base)}">FAQ</a>.</p>`
    : "";
  const disconnect = cl.disconnect ? `<h2 id="disconnect">Disconnect</h2><div class="p">${cl.disconnect}</div>` : "";

  const content = `
    <div class="doc-title">
      <span class="doc-icon">${icon(cl.id)}</span>
      <div><h1>${escapeHtml(cl.name)}</h1><p class="doc-where">${escapeHtml(cl.where)}</p></div>
    </div>
    <p class="intro">${cl.intro}</p>
    ${notes}
    ${steps}
    ${tips}
    ${usage}
    ${trouble}
    ${disconnect}`;
  return docShell(base, cl.id, `Connect ${cl.name}`,
    `How to connect the Harvia MCP server to ${cl.name}.`, expand(content, base));
}

function renderPersonalUrl(base: string, t: Topic, hasError: boolean): Response {
  const body = `
      <div class="alt-card">
        <p class="warn">Keep it private: anyone with the URL can use your saunas. It stays valid for one year, and you can revoke it here at any time.</p>
        <form method="POST" action="${escapeHtml(base + "/setup")}">
          ${hasError ? `<div class="error-msg">Incorrect email or password. Please try again.</div>` : ""}
          <label for="email">Email</label>
          <input type="email" id="email" name="email" required autocomplete="email" placeholder="you@example.com">
          <label for="password">Password</label>
          <input type="password" id="password" name="password" required autocomplete="current-password" placeholder="••••••••">
          <button type="submit" class="btn btn-primary su-submit">Get my personal URL</button>
        </form>
        <p class="hint su-hint">Use your MyHarvia credentials &mdash; the same ones you use in the MyHarvia app.</p>
        <button type="button" class="forgot-btn" onclick="document.getElementById('forgot-info').classList.toggle('open')">Forgot password?</button>
        <div class="forgot-info" id="forgot-info">You can restore a forgotten password in the MyHarvia app or Harvia Web Portal.</div>
      </div>
      <h3>Revoking a personal URL</h3>
      <p>Sign in above. The next page lists all your personal URLs, each with a ${b("Revoke")} button.</p>`;

  const content = `<h1>${escapeHtml(t.name)}</h1><p class="intro" style="margin-top:1rem">${t.intro}</p>${body}`;
  return docShell(base, t.id, t.name, t.intro.replace(/<[^>]+>/g, ""), expand(content, base));
}

// --------------------------------------------------------------- handlers

export async function handleSetupPage(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const base = getPublicBase(request);
  const ms = url.searchParams.get("s");

  // If a valid manage session exists, skip re-auth
  if (ms) {
    const msData = await env.SESSIONS.get<{ email: string; idToken: string; refreshToken: string; expiresAt: number }>(`manage:${ms}`, "json");
    if (msData) {
      // If an existing token is provided (e.g. after revoke-previous), show it without generating a new one
      const t = url.searchParams.get("t");
      if (t) {
        const existing = await env.SESSIONS.get<Session>(`session:${t}`, "json");
        if (existing) {
          return renderSetupSuccess(request, env, msData.email, t, ms);
        }
      }
      // Otherwise generate a new token
      const session: Session = { email: msData.email, idToken: msData.idToken, refreshToken: msData.refreshToken, expiresAt: msData.expiresAt };
      const sessionToken = await createMcpSession(env, msData.email, session);
      return renderSetupSuccess(request, env, msData.email, sessionToken, ms);
    }
  }

  // The personal URL form used to live on this page; keep old error links working.
  if (url.searchParams.has("error")) {
    return Response.redirect(`${pageUrl(base, "personal-url")}?error=1`, 302);
  }

  return renderOverview(base);
}

/** GET /setup/<slug>: one app's setup guide, or the personal URL page. */
export function handleSetupDoc(request: Request, slug: string): Response {
  const base = getPublicBase(request);
  if (Object.prototype.hasOwnProperty.call(MOVED_TO_FAQ, slug)) return Response.redirect(faqUrl(base, MOVED_TO_FAQ[slug]), 302);
  const page = PAGES.find(p => p.item.id === slug);
  if (!page) return Response.redirect(pageUrl(base, ""), 302);
  if (page.kind === "client") return renderClient(base, page.item);
  return renderPersonalUrl(base, page.item, new URL(request.url).searchParams.has("error"));
}

export async function handleSetupSubmit(request: Request, env: Env): Promise<Response> {
  const base = getPublicBase(request);
  const form = await request.formData();
  const email = ((form.get("email") as string) ?? "").trim();
  const password = (form.get("password") as string) ?? "";

  let session: Session;
  try {
    session = await loginWithCredentials(email, password);
  } catch {
    return Response.redirect(`${pageUrl(base, "personal-url")}?error=1`, 302);
  }

  const sessionToken = await createMcpSession(env, email, session);
  const ms = await createManageSession(env, email, session);
  return renderSetupSuccess(request, env, email, sessionToken, ms);
}
