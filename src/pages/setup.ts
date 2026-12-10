import { escapeHtml, getPublicBase } from "../utils.js";
import { BRAND_FONTS, stylesLink, THEME_COLOR, setupHeader, siteFooter } from "../templates.js";
import { BRAND_ICONS } from "../icons.js";
import { CLIENTS, FAQ, PROMPTS, EXAMPLE_PROMPT, MOVED_TO_FAQ, FIRST_USE, COMMON_TROUBLE, Client, Step } from "./setup-content.js";

// The setup docs: an app grid and FAQ at /setup, and one documentation-style
// page per AI app at /setup/<app> (sidebar, page, "On this page"). Content is
// in setup-content.ts.

// --------------------------------------------------------------- helpers

const ICON_COPY = `<svg class="i-copy" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
const ICON_CHECK = `<svg class="i-check" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const ICON_INFO = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`;
const ICON_OK = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>`;

function codeBlock(code: string, prose = false): string {
  return `<div class="cb${prose ? " cb-prose" : ""}"><code>${escapeHtml(code)}</code><button type="button" class="copy-ic" data-copy="${escapeHtml(code)}" aria-label="Copy" title="Copy">${ICON_COPY}${ICON_CHECK}</button></div>`;
}

function callout(kind: "info" | "ok" | "warn", body: string, label = ""): string {
  return `<div class="callout callout-${kind}">${kind === "ok" ? ICON_OK : ICON_INFO}<div>${label ? `<p class="cl-label">${label}</p>` : ""}${body}</div></div>`;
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
  return BRAND_ICONS[id] ?? BRAND_ICONS[id.replace(/-(app|cli|ide)$/, "")] ?? "";
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ------------------------------------------------------------------ shell

const SETUP_CSS = `
.ic{font-size:.85em;background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:5px;padding:.08em .38em;color:var(--text);word-break:break-word;}

/* ---- overview (landing) */
body.landing{
  background-image:
    radial-gradient(70% 520px at 50% 0%,rgba(237,28,36,.30) 0%,rgba(237,28,36,.10) 45%,rgba(237,28,36,0) 75%),
    radial-gradient(75% 50% at 50% 34%,rgba(237,28,36,.18) 0%,rgba(237,28,36,.07) 44%,rgba(237,28,36,0) 76%);
  background-repeat:no-repeat,repeat-y;
  background-size:100% 900px,100% 100dvh;
}
.ov{width:100%;max-width:820px;text-align:center;}
.ov h1{font-size:clamp(2.4rem,6vw,3.75rem);font-weight:700;letter-spacing:-.035em;line-height:1.04;margin-bottom:1rem;}
.ov .subtitle{max-width:52ch;font-size:1rem;margin:0 auto;}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,160px));justify-content:center;gap:.75rem;}
.grid-label{font-family:var(--font-display);font-weight:700;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--text-dim);margin:2.25rem 0 .85rem;}
.grid-label span{color:var(--harvia-red);}
.card-app{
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
.faq details:hover{border-color:var(--line-strong);}
.faq details[open]{background:var(--bg-2);border-color:rgba(237,28,36,.55);box-shadow:inset 3px 0 0 var(--harvia-red);}
.faq summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.15rem 1.35rem;font-weight:500;font-size:1rem;line-height:1.4;color:var(--text);}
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
.faq .a p.safety{margin-top:.85rem;padding:.7rem .9rem;border-left:3px solid var(--harvia-orange);background:rgba(255,255,255,.04);border-radius:4px;color:var(--text);font-size:.88rem;}
.prompts{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem;}
.prompt{font-family:var(--font-body);font-size:.875rem;color:var(--text);background:var(--bg-1);border:1px solid var(--line-strong);border-radius:8px;padding:.55rem .85rem;cursor:pointer;transition:border-color .15s,background-color .15s;}
.prompt:hover{border-color:var(--text-muted);background:var(--bg-2);}
.prompt.ok{border-color:var(--harvia-red);}
.prompt:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}

/* ---- docs layout: sidebar | page | on this page */
:root{--link:#ff5a60;}
main.docs{align-items:stretch;padding-top:calc(var(--header-h) + 40px);}
.docs-wrap{display:grid;grid-template-columns:220px minmax(0,1fr) 190px;gap:3rem;width:100%;max-width:1240px;margin:0 auto;}
.side,.toc{position:sticky;top:calc(var(--header-h) + 40px);align-self:start;max-height:calc(100vh - var(--header-h) - 56px);overflow-y:auto;}
.side-group+.side-group{margin-top:1.4rem;}
.side-label{font-family:var(--font-display);font-weight:700;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--text-dim);margin:0 0 .4rem .65rem;}
.side a{display:flex;align-items:center;gap:.6rem;padding:.38rem .65rem;border-radius:6px;font-size:.875rem;color:var(--text-muted);text-decoration:none;transition:background-color .15s,color .15s;}
.side a svg{width:15px;height:15px;flex-shrink:0;opacity:.75;}
.side a:hover{background:rgba(255,255,255,.05);color:var(--text);}
.side a[aria-current="page"]{background:rgba(237,28,36,.13);color:var(--text);font-weight:600;box-shadow:inset 2px 0 0 var(--harvia-red);}
.side a[aria-current="page"] svg{opacity:1;color:var(--harvia-red);}

.doc{max-width:720px;width:100%;min-width:0;justify-self:center;}
.doc h1{font-size:clamp(1.9rem,4vw,2.4rem);font-weight:700;letter-spacing:-.025em;line-height:1.15;}
.doc-where{font-size:.85rem;color:var(--text-dim);margin-top:.45rem;}
.doc p.intro{font-size:1.05rem;margin-top:1.1rem;}
.doc p.see-also{font-size:.95rem;margin-top:.6rem;}
.doc h2{font-size:1.45rem;letter-spacing:-.015em;line-height:1.3;margin:3rem 0 1rem;scroll-margin-top:calc(var(--header-h) + 28px);}
.doc h3{font-family:var(--font-display);font-weight:600;font-size:1.1rem;line-height:1.35;margin:2rem 0 .75rem;scroll-margin-top:calc(var(--header-h) + 28px);}
.doc h3.q{font-family:var(--font-body);font-size:1rem;margin:1.6rem 0 .35rem;}
.doc p,.doc .p,.doc li{font-size:1rem;color:var(--text-muted);line-height:1.75;}
.doc strong{color:var(--text);font-weight:600;}
.doc a{color:var(--link);text-decoration:underline;text-decoration-color:rgba(255,90,96,.4);text-underline-offset:3px;}
.doc a:hover{text-decoration-color:var(--link);}
.doc kbd{font-family:var(--font-body);font-size:.8em;font-weight:500;color:var(--text);background:rgba(255,255,255,.08);border:1px solid var(--line-strong);border-bottom-width:2px;border-radius:5px;padding:.05em .4em;white-space:nowrap;}
.doc p.tip{font-size:.95rem;color:var(--text-dim);margin-top:.9rem;}

ol.doc-steps{list-style:decimal;padding-left:1.4rem;margin:1rem 0 0;}
ol.doc-steps>li{padding-left:.4rem;}
ol.doc-steps>li+li{margin-top:1rem;}
ol.doc-steps>li::marker{color:var(--text-dim);font-weight:600;}
.doc p.s-result{font-size:.9rem;color:var(--text-dim);margin-top:.5rem;}

.callout{display:flex;gap:.75rem;align-items:flex-start;margin:1.25rem 0;padding:.9rem 1.1rem;background:rgba(255,255,255,.035);border:1px solid var(--line);border-left:3px solid var(--harvia-red);border-radius:8px;}
.callout>svg{width:18px;height:18px;flex-shrink:0;margin-top:.2rem;color:var(--harvia-red);}
.callout-ok{border-left-color:#3fb950;}
.callout-ok>svg{color:#3fb950;}
.callout-warn{border-left-color:var(--harvia-orange);}
.callout-warn>svg{color:var(--harvia-orange);}
.callout p,.callout li{font-size:.95rem;line-height:1.65;}
.callout .cl-label{font-weight:600;color:var(--text);margin-bottom:.2rem;}
.callout ul{list-style:disc;padding-left:1.1rem;}
.callout li+li{margin-top:.3rem;}

.cb{position:relative;background:#050203;border:1px solid var(--line);border-radius:10px;margin:.75rem 0 0;}
.cb code{display:block;padding:.85rem 3.25rem .85rem 1rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.85rem;line-height:1.6;color:var(--text);white-space:pre-wrap;word-break:break-all;}
.cb-prose code{font-family:var(--font-body);font-size:.95rem;}
.copy-ic{position:absolute;top:.45rem;right:.45rem;width:32px;height:32px;display:grid;place-items:center;background:transparent;border:1px solid transparent;border-radius:6px;color:var(--text-dim);cursor:pointer;transition:background-color .15s,color .15s,border-color .15s;}
.copy-ic:hover{background:rgba(255,255,255,.08);border-color:var(--line);color:var(--text);}
.copy-ic:focus-visible{outline:2px solid var(--harvia-red);outline-offset:1px;}
.copy-ic svg{width:16px;height:16px;}
.copy-ic .i-check{display:none;}
.copy-ic.ok .i-copy{display:none;}
.copy-ic.ok .i-check{display:block;color:#3fb950;}
.copy-ic.ok::after{content:'Copied';position:absolute;right:calc(100% + 6px);top:50%;transform:translateY(-50%);font-family:var(--font-body);font-size:.75rem;color:var(--text);background:var(--bg-2);border:1px solid var(--line-strong);border-radius:5px;padding:.15rem .45rem;white-space:nowrap;}

.toc{font-size:.85rem;}
.toc-label{font-weight:600;color:var(--text);font-size:.8rem;margin-bottom:.6rem;}
.toc a{display:block;padding:.3rem 0 .3rem .8rem;border-left:1px solid var(--line);color:var(--text-dim);text-decoration:none;line-height:1.4;transition:color .15s,border-color .15s;}
.toc a.l3{padding-left:1.6rem;}
.toc a:hover{color:var(--text);}
.toc a.active{color:var(--link);border-left-color:var(--harvia-red);}

.mnav{display:none;margin-bottom:1.75rem;background:var(--bg-1);border:1px solid var(--line);border-radius:8px;}
.mnav summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem;font-size:.9rem;font-weight:500;color:var(--text);}
.mnav summary::-webkit-details-marker{display:none;}
.mnav summary svg{width:16px;height:16px;transition:transform .2s;}
.mnav[open] summary svg{transform:rotate(180deg);}
.mnav .side{position:static;max-height:none;padding:.25rem .5rem .9rem;}
/* The menu sits inside the article: keep the sidebar's own look. */
.doc .side a{color:var(--text-muted);text-decoration:none;}
.doc .side a[aria-current="page"]{color:var(--text);}
.doc .side-label{font-size:.68rem;line-height:1.4;color:var(--text-dim);}

.pager{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:4rem;padding-top:1.75rem;border-top:1px solid var(--line);}
.doc .pager a{display:flex;flex-direction:column;gap:.2rem;padding:.85rem 1rem;border:1px solid var(--line);border-radius:8px;text-decoration:none;}
.doc .pager a:hover{border-color:var(--line-strong);}
.pager .dir{font-size:.75rem;color:var(--text-dim);}
.pager .nm{font-size:.92rem;color:var(--text);font-weight:500;}
.doc .pager .next{text-align:right;align-items:flex-end;grid-column:2;}

@media (max-width:1100px){
  .docs-wrap{grid-template-columns:210px minmax(0,1fr);gap:2.5rem;}
  .toc{display:none;}
}
@media (max-width:800px){
  main.docs{padding-top:calc(var(--header-h) + 24px);}
  .docs-wrap{display:block;}
  .docs-wrap>.side{display:none;}
  .mnav{display:block;}
}
@media (max-width:560px){
  .grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;}
  .card-app{min-height:92px;padding:.8rem .35rem;}
  .card-app .name{font-size:.8rem;}
  .faq{margin-top:3.5rem;}
  .faq>h2{margin-bottom:1.5rem;}
  .faq summary{padding:1rem 1.1rem;font-size:.95rem;}
  .faq .a{padding:0 1.1rem 1.1rem;}
  .doc h2{font-size:1.3rem;margin-top:2.5rem;}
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
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
    btn.classList.add('ok');
    if (btn.classList.contains('copy-ic')) btn.setAttribute('aria-label', 'Copied');
    setTimeout(function () { btn.classList.remove('ok'); btn.setAttribute('aria-label', 'Copy'); }, 1500);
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

  // "On this page": highlight the section being read.
  var toc = document.querySelector('.toc');
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var spy = function () {
      var line = 200, cur = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= line) cur = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = heads.length - 1;
      links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }
})();
</script>`;

function shell(base: string, title: string, description: string, mainClass: string, body: string, bodyClass = ""): Response {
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
<body${bodyClass ? ` class="${bodyClass}"` : ""}>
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

/** Antigravity has one docs page per form but one card on the landing page. */
const isAntigravityForm = (id: string) => id.startsWith("antigravity-");

function renderOverview(base: string): Response {
  const card = (href: string, id: string, name: string) => `<a class="card-app" href="${href}">
      ${icon(id)}
      <span class="name">${escapeHtml(name)}</span>
    </a>`;
  const cards = (group: Client["group"]) => CLIENTS
    .filter(cl => cl.group === group && (!isAntigravityForm(cl.id) || cl.id === "antigravity-app"))
    .map(cl => cl.id === "antigravity-app" ? card(pageUrl(base, cl.id), cl.id, "Antigravity") : card(pageUrl(base, cl.id), cl.id, cl.name))
    .join("");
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
    <h1>Fast Set Up</h1>
    <p class="subtitle">Connect Harvia to your AI assistant, then check and control your sauna by chatting. Pick your app. All you need is your MyHarvia account.</p>
    <nav aria-label="AI apps">
      <h2 class="grid-label">Chat apps <span>(easiest)</span></h2>
      <div class="grid">${cards("chat")}</div>
      <h2 class="grid-label">Developer tools</h2>
      <div class="grid">${cards("dev")}</div>
    </nav>
    <section class="faq" id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">Frequently asked questions</h2>
      ${expand(faq, base)}
    </section>
  </div>`, "landing");
}

// ------------------------------------------------------------------- docs

const faqUrl = (base: string, id = "") => `${base}/setup#faq${id ? `-${id}` : ""}`;

function sideNav(base: string, active: string): string {
  const link = (slug: string, label: string, ico = "") =>
    `<a href="${pageUrl(base, slug)}"${slug === active ? ` aria-current="page"` : ""}>${ico}<span>${escapeHtml(label)}</span></a>`;
  const group = (g: Client["group"]) => CLIENTS.filter(cl => cl.group === g).map(cl => link(cl.id, cl.name, icon(cl.id))).join("");
  return `<nav class="side" aria-label="Setup guide">
    <div class="side-group">${link("", "Overview")}</div>
    <div class="side-group"><p class="side-label">Chat apps</p>${group("chat")}</div>
    <div class="side-group"><p class="side-label">Developer tools</p>${group("dev")}</div>
    <div class="side-group"><p class="side-label">Help</p><a href="${faqUrl(base)}"><span>FAQ</span></a></div>
  </nav>`;
}

function pager(base: string, slug: string): string {
  const i = CLIENTS.findIndex(cl => cl.id === slug);
  const prev = CLIENTS[i - 1];
  const next = CLIENTS[i + 1];
  return `<nav class="pager" aria-label="More pages">
    ${prev ? `<a class="prev" href="${pageUrl(base, prev.id)}"><span class="dir">← Previous</span><span class="nm">${escapeHtml(prev.name)}</span></a>` : ""}
    ${next ? `<a class="next" href="${pageUrl(base, next.id)}"><span class="dir">Next →</span><span class="nm">${escapeHtml(next.name)}</span></a>` : ""}
  </nav>`;
}

type TocEntry = { id: string; text: string; level: 2 | 3 };

function docShell(base: string, slug: string, title: string, description: string, content: string, toc: TocEntry[]): Response {
  const chevron = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`;
  return shell(base, `${title} — Harvia MCP server setup`, description, "docs",
    `<div class="docs-wrap">
    ${sideNav(base, slug)}
    <article class="doc">
      <details class="mnav"><summary>All apps and help${chevron}</summary>${sideNav(base, slug).replace('aria-label="Setup guide"', 'aria-label="Setup guide (menu)"')}</details>
      ${content}
      ${pager(base, slug)}
    </article>
    <aside class="toc" aria-label="On this page">
      <p class="toc-label">On this page</p>
      ${toc.map(t => `<a class="l${t.level}" href="#${t.id}">${escapeHtml(t.text)}</a>`).join("")}
    </aside>
  </div>`);
}

/** "Using the CLI or IDE? See …" links between the Antigravity pages. */
function seeAlso(base: string, cl: Client): string {
  if (!isAntigravityForm(cl.id)) return "";
  const others = CLIENTS.filter(o => isAntigravityForm(o.id) && o.id !== cl.id);
  const forms = others.map(o => o.name.replace("Antigravity ", "")).join(" or ");
  return `<p class="see-also">Using the ${forms}? See ${others.map(o => `<a href="${pageUrl(base, o.id)}">${escapeHtml(o.name)}</a>`).join(" or ")}.</p>`;
}

function renderClient(base: string, cl: Client): Response {
  const toc: TocEntry[] = [];
  const h2 = (id: string, text: string) => { toc.push({ id, text, level: 2 }); return `<h2 id="${id}">${escapeHtml(text)}</h2>`; };
  const h3 = (text: string) => { const id = slugify(text); toc.push({ id, text, level: 3 }); return `<h3 id="${id}">${escapeHtml(text)}</h3>`; };

  const stepList = (list: Step[]) => `<ol class="doc-steps">${list.map(s =>
    `<li><p>${s.html}</p>${s.code ? codeBlock(s.code) : ""}${s.result ? `<p class="s-result">You&rsquo;ll see <code class="ic">${escapeHtml(s.result)}</code></p>` : ""}</li>`).join("")}</ol>`;

  const before = cl.notes?.length
    ? callout("info", `<ul>${cl.notes.map(n => `<li>${n}</li>`).join("")}</ul>`, "Before you start")
    : "";
  const setup = `${h2("setup", "Setup")}${before}${stepList(cl.steps)}`;
  const signIn = cl.signIn
    ? `${h2("sign-in", "Sign in")}
       <p>${cl.signIn.intro}</p>
       ${cl.signIn.paths.map(p => `${h3(p.title)}${stepList(p.steps)}${p.check ? callout("ok", `<p>${p.check}</p>`, "Check") : ""}`).join("")}
       ${cl.signIn.after ? `<p class="tip">${cl.signIn.after}</p>` : ""}`
    : "";
  const usage = cl.usage
    ? `${h2("usage", "Usage")}
       <p>${cl.usage}</p>
       ${codeBlock(EXAMPLE_PROMPT, true)}
       ${callout("info", `<p>${FIRST_USE}</p>`)}
       ${cl.check ? callout("ok", `<p>${cl.check.charAt(0).toUpperCase() + cl.check.slice(1)}</p>`, "Check that it's connected") : ""}
       <p class="tip">More ideas: <a href="${faqUrl(base, "what-can-it-do")}">What can I ask the AI to do?</a></p>`
    : "";
  const trouble = `${h2("troubleshooting", "Troubleshooting")}
       ${[...(cl.troubleshooting ?? []), ...COMMON_TROUBLE].map(t => `<h3 class="q">${t.q}</h3><div class="p">${t.a}</div>`).join("")}
       <p class="tip">Still stuck? See the <a href="${faqUrl(base)}">FAQ</a>.</p>`;
  const disconnect = cl.disconnect ? `${h2("disconnect", "Disconnect")}<div class="p">${cl.disconnect}</div>` : "";

  const content = `
    <h1>${escapeHtml(cl.name)}</h1>
    <p class="doc-where">${escapeHtml(cl.where)}</p>
    <p class="intro">${cl.intro}</p>
    ${seeAlso(base, cl)}
    ${setup}
    ${signIn}
    ${usage}
    ${trouble}
    ${disconnect}`;
  return docShell(base, cl.id, `Connect ${cl.name}`,
    `How to connect the Harvia MCP server to ${cl.name}.`, expand(content, base), toc);
}

// --------------------------------------------------------------- handlers

export function handleSetupPage(request: Request): Response {
  return renderOverview(getPublicBase(request));
}

/** Personal URLs used to be issued here. Existing ones keep working until
 *  they expire; new ones are no longer created. */
export function handleSetupSubmit(request: Request): Response {
  const base = getPublicBase(request);
  return new Response(
    `Personal URLs are no longer available. Connect your AI app with the Harvia sign-in instead: ${base}/setup\n`,
    { status: 410, headers: { "Content-Type": "text/plain;charset=UTF-8" } });
}

/** GET /setup/<slug>: one app's setup guide. */
export function handleSetupDoc(request: Request, slug: string): Response {
  const base = getPublicBase(request);
  if (Object.prototype.hasOwnProperty.call(MOVED_TO_FAQ, slug)) return Response.redirect(faqUrl(base, MOVED_TO_FAQ[slug]), 302);
  // Old bookmarks of the personal URL page: only revoking is left.
  if (slug === "personal-url") return Response.redirect(`${base}/setup/revoke`, 302);
  // Antigravity used to be one page; it now has one per form.
  if (slug === "antigravity") return Response.redirect(pageUrl(base, "antigravity-app"), 301);
  const cl = CLIENTS.find(c => c.id === slug);
  return cl ? renderClient(base, cl) : Response.redirect(pageUrl(base, ""), 302);
}
