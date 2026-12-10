import { Env, Session } from "../types.js";
import { escapeHtml, getPublicBase } from "../utils.js";
import { BRAND_FONTS, stylesLink, THEME_COLOR, setupHeader, siteFooter } from "../templates.js";
import { createManageSession, createMcpSession } from "../session.js";
import { loginWithCredentials } from "../auth.js";
import { renderSetupSuccess } from "./success.js";

/**
 * The address users paste into their AI app. Always the public one, whatever
 * host served this page: a user who lands on workers.dev or localhost should
 * still be told to use the canonical URL.
 */
const SERVER_URL: string = "https://www.harvialabs.com/harvia-mcp/mcp";

/**
 * ChatGPT cannot complete OAuth through the harvialabs.com proxy yet, so it
 * gets the worker's own address. Once the Vercel rewrite is fixed, set this to
 * SERVER_URL and the ChatGPT-specific notes disappear from the page.
 */
const CHATGPT_URL: string = "https://harvia-mcp.mobile-apps.workers.dev/mcp";

// ------------------------------------------------------------------ content

type Group = "chat" | "code" | "other";

interface Client {
  id: string;
  name: string;
  group: Group;
  /** Where it runs, shown under the name in the picker and panel. */
  where: string;
  /** Plan limits and other things to know before starting. */
  notes?: string[];
  steps: Step[];
  /** How to try it once connected. */
  usage?: string;
  tips?: string[];
}

interface Step {
  html: string;
  /** A command, URL or file to copy, shown in its own block under the step. */
  code?: string;
  /** Extra HTML after the code block, e.g. an alternative way to do the step. */
  more?: string;
}

const b = (s: string) => `<strong>${s}</strong>`;
const c = (s: string) => `<code class="ic">${escapeHtml(s)}</code>`;
const ext = (href: string, label: string) =>
  `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;

const TRY_IT = `Start a new chat and ask ${b("List my saunas")}.`;

const CLIENTS: Client[] = [
  {
    id: "claude",
    name: "Claude",
    group: "chat",
    where: "Web, desktop & mobile",
    notes: [
      `Add it once on the web. It then works in the Claude desktop and mobile apps too.`,
      `${b("Free plan:")} one custom connector at a time.`,
      `${b("Team or Enterprise:")} an owner adds it in ${b("Organization settings → Connectors")}. You then only click ${b("Connect")} (step 4).`,
    ],
    steps: [
      { html: `Open ${ext("https://claude.ai", "claude.ai")} and click ${b("Customize")} in the sidebar, then ${b("Connectors")}.` },
      { html: `Click ${b("+")} and choose ${b("Add custom connector")}.` },
      { html: `Paste the server URL, name the connector ${b("Harvia")} and click ${b("Add")}.`, code: SERVER_URL },
      { html: `Click ${b("Connect")} and sign in with your MyHarvia account.` },
    ],
    usage: `${TRY_IT} If Claude doesn't use Harvia, click ${b("+")} below the message box, open ${b("Connectors")} and switch ${b("Harvia")} on.`,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "chat",
    where: "Web & mobile",
    notes: [
      `Add it on a computer at chatgpt.com. You can't add it in the mobile app, but it works there once added.`,
      `Custom MCP servers aren't available on every ChatGPT plan. In a ${b("Business")} workspace, only admins and owners can add them.`,
    ],
    steps: [
      { html: `Open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")}.` },
      { html: `Click ${b("+")} and choose ${b("Add custom MCP server")}.` },
      {
        html: `Name it ${b("Harvia")}. Under ${b("Connection")}, paste this URL${CHATGPT_URL !== SERVER_URL ? " (ChatGPT uses its own address for now)" : ""}:`,
        code: CHATGPT_URL,
      },
      { html: `Set ${b("Authentication")} to ${b("OAuth")}. Tick ${b("I understand and want to continue")} and click ${b("Create as a plugin")}.` },
      { html: `Sign in with your MyHarvia account when asked.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask ${b("List my saunas")}.`,
  },
  {
    id: "gemini",
    name: "Gemini",
    group: "chat",
    where: "Web & mobile",
    notes: [
      `Add it on a computer at gemini.google.com. It then works in the Gemini mobile app too.`,
      `Needs a ${b("personal Google account")}. Work and school accounts can't add custom apps. Google may also limit this by country and age.`,
    ],
    steps: [
      { html: `Open ${ext("https://gemini.google.com/apps", "gemini.google.com/apps")} (${b("Settings → Connected Apps")}).` },
      { html: `Under ${b("Custom apps")}, click ${b("+")} to add a custom app.` },
      { html: `Paste the server URL as the ${b("MCP server URL")} and click ${b("Next")}.`, code: SERVER_URL },
      { html: `Click ${b("Connect")} and sign in with your MyHarvia account.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask ${b("List my saunas")}. Gemini asks before each tool use: choose ${b("Allow once")} or ${b("Always allow")}.`,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    group: "code",
    where: "Terminal",
    steps: [
      { html: `Add the server:`, code: `claude mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Claude Code and type ${c("/mcp")}.` },
      { html: `Choose ${b("harvia")} → ${b("Authenticate")} and sign in with your MyHarvia account in the browser.` },
    ],
    usage: `Ask ${b("List my saunas")}.`,
    tips: [`The server is added for the current project only. Add ${c("--scope user")} to the command to use it in every project.`],
  },
  {
    id: "codex",
    name: "Codex",
    group: "code",
    where: "Terminal, app & IDE",
    steps: [
      { html: `Add the server:`, code: `codex mcp add harvia --url ${SERVER_URL}` },
      { html: `A browser window opens. Sign in with your MyHarvia account.` },
    ],
    usage: `Start Codex and ask ${b("List my saunas")}.`,
    tips: [`If the browser didn't open, run ${c("codex mcp login harvia")}.`],
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    group: "code",
    where: "Terminal",
    steps: [
      { html: `Add the server:`, code: `gemini mcp add -t http harvia ${SERVER_URL}` },
      { html: `Start Gemini CLI and sign in with your MyHarvia account:`, code: `/mcp auth harvia` },
    ],
    usage: `Ask ${b("List my saunas")}. Type ${c("/mcp")} to check that harvia is connected.`,
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    group: "code",
    where: "Terminal",
    steps: [
      { html: `Add the server:`, code: `copilot mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Copilot CLI, type ${c("/mcp")} and sign in with your MyHarvia account.` },
    ],
    usage: `Ask ${b("List my saunas")}.`,
  },
  {
    id: "antigravity",
    name: "Antigravity",
    group: "code",
    where: "App, CLI & IDE",
    notes: [`The Antigravity app, CLI and IDE share one configuration and one sign-in. Set it up once.`],
    steps: [
      {
        html: `Add the server:`,
        code: `agy mcp add --type http harvia ${SERVER_URL}`,
        more: `<p class="s-or">Or add it by hand to ${c("~/.gemini/config/mcp_config.json")}. If the file already lists servers, add ${c("harvia")} inside ${c("mcpServers")}.</p>`
          + codeBlock(JSON.stringify({ mcpServers: { harvia: { serverUrl: SERVER_URL } } }, null, 2)),
      },
      {
        html: `Sign in once, in the app or the CLI:`,
        more: `<ul class="s-list">
          <li>${b("App:")} open ${b("Customizations → Installed → MCP Servers")} and click ${b("Authenticate")} next to harvia. Sign in with MyHarvia in the browser, then paste the code it shows back into Antigravity.</li>
          <li>${b("CLI:")} type ${c("/mcp")}, choose ${b("harvia")} → ${b("Authenticate")} and sign in in the browser.</li>
        </ul>`,
      },
    ],
    usage: `Ask the agent ${b("List my saunas")}. The IDE has no MCP menu: once you've signed in through the app or CLI, just ask.`,
  },
  {
    id: "other",
    name: "Other apps",
    group: "other",
    where: "Any MCP client",
    notes: [`Works with apps that support remote MCP servers over ${b("Streamable HTTP")} with ${b("OAuth")} sign-in.`],
    steps: [
      { html: `Open your app's ${b("MCP")}, ${b("connector")} or ${b("tools")} settings.` },
      { html: `Add a new remote (HTTP) MCP server and name it ${b("Harvia")}.` },
      { html: `Paste the server URL.`, code: SERVER_URL },
      { html: `Sign in with your MyHarvia account when the browser opens.` },
    ],
    usage: TRY_IT,
    tips: [`App can't open a sign-in page? Use a <a href="#personal-url">personal URL</a> instead.`],
  },
];

const PROMPTS = ["List my saunas", "Is my sauna warm?", "Show yesterday's sauna sessions", "Start my sauna"];

// --------------------------------------------------------------- rendering

function codeBlock(code: string): string {
  return `<div class="cb"><code>${escapeHtml(code)}</code><button type="button" class="copy-btn" data-copy="${escapeHtml(code)}" aria-label="Copy">Copy</button></div>`;
}

function renderPickerItem(cl: Client): string {
  return `<a class="pick" href="#${cl.id}" data-client="${cl.id}" role="tab" aria-controls="panel-${cl.id}" aria-selected="false">
      <span class="pick-name">${escapeHtml(cl.name)}</span>
      <span class="pick-where">${escapeHtml(cl.where)}</span>
    </a>`;
}

function renderPanel(cl: Client): string {
  const notes = cl.notes?.length
    ? `<ul class="p-notes">${cl.notes.map(n => `<li>${n}</li>`).join("")}</ul>`
    : "";
  const steps = cl.steps
    .map((s, i) => `<li><span class="step-num">${i + 1}</span><div class="s-body"><p>${s.html}</p>${s.code ? codeBlock(s.code) : ""}${s.more ?? ""}</div></li>`)
    .join("");
  const tips = cl.tips?.length ? cl.tips.map(t => `<p class="p-tip">${t}</p>`).join("") : "";
  return `<section class="panel" id="panel-${cl.id}" role="tabpanel" data-panel="${cl.id}">
    <div class="p-head">
      <h3>${escapeHtml(cl.name)}</h3>
      <span class="p-where">${escapeHtml(cl.where)}</span>
    </div>
    ${notes}
    <h4>Setup</h4>
    <ol class="p-steps">${steps}</ol>
    ${cl.usage ? `<h4>Check it works</h4><p class="p-usage">${cl.usage}</p>` : ""}
    ${tips}
  </section>`;
}

function renderUnsupportedPanel(): string {
  return `<section class="panel" id="panel-copilot" role="tabpanel" data-panel="copilot">
    <div class="p-head">
      <h3>Microsoft Copilot</h3>
      <span class="tag tag-no">Not supported</span>
    </div>
    <p class="p-usage">Harvia doesn't work with ${b("Microsoft Copilot")}, ${b("Microsoft 365 Copilot")} or ${b("Copilot Studio")} at the moment.</p>
    <p class="p-tip">Using GitHub Copilot in the terminal? <a href="#copilot-cli" data-client-link="copilot-cli">GitHub Copilot CLI</a> works.</p>
  </section>`;
}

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

  const hasError = url.searchParams.has("error");
  const byGroup = (g: Group) => CLIENTS.filter(cl => cl.group === g).map(renderPickerItem).join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Connect Harvia to your AI assistant — Harvia MCP server</title>
<meta name="description" content="Set up the Harvia MCP server in Claude, ChatGPT, Gemini and other AI apps, and sign in with your MyHarvia account.">
${THEME_COLOR}
${BRAND_FONTS}
${stylesLink(base)}
<script>document.documentElement.classList.add('js');</script>
<style>
.column{max-width:680px;}
section.block{margin-top:3.5rem;}
.eyebrow{
  font-family:var(--font-display);font-weight:700;
  font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);margin-bottom:.6rem;
}
h2{font-size:1.3rem;line-height:1.2;letter-spacing:-.01em;margin-bottom:.5rem;}
.lead{font-size:.9rem;color:var(--text-muted);line-height:1.6;margin-bottom:1.25rem;}
.ic{font-size:.85em;background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:var(--radius);padding:.05em .35em;color:var(--text);word-break:break-word;}

/* hero */
.hero h1{margin-bottom:.85rem;max-width:18ch;}
.hero .subtitle{max-width:56ch;}

/* server URL */
.url-card{margin-top:1.75rem;border:1px solid var(--line-strong);background:var(--bg-2);border-radius:var(--radius);padding:1rem;}
.url-card .eyebrow{margin-bottom:.5rem;}
.url-row{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;}
.url-row code{flex:1 1 16rem;min-width:0;font-size:.92rem;color:var(--text);word-break:break-all;background:#000;border:1px solid var(--line);padding:.7rem .8rem;border-radius:var(--radius);}
.url-row .btn{padding:.8rem 1.2rem;}
.url-help{font-size:.8rem;color:var(--text-muted);line-height:1.55;margin-top:.75rem;}
.url-alt{margin-top:.85rem;padding-top:.85rem;border-top:1px solid var(--line);font-size:.8rem;color:var(--text-muted);line-height:1.55;}
.url-alt .cb{margin-top:.45rem;margin-bottom:0;}

/* client picker */
.pick-group{margin-bottom:1rem;}
.pick-group-label{font-size:.75rem;color:var(--text-dim);margin-bottom:.45rem;}
/* One 3-column grid for every group so the cards line up; 2 columns on phones. */
.picks{display:grid;gap:.5rem;grid-template-columns:repeat(3,1fr);}
.pick{
  display:flex;flex-direction:column;gap:.2rem;
  padding:.75rem .85rem;min-height:3.6rem;
  background:var(--bg-1);border:1px solid var(--line);border-radius:var(--radius);
  color:var(--text);text-decoration:none;
  transition:border-color .15s,background-color .15s;
}
.pick:hover{border-color:var(--line-strong);background:var(--bg-2);color:var(--text);}
.pick:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}
.pick[aria-selected="true"]{border-color:var(--harvia-red);background:rgba(237,28,36,.1);box-shadow:inset 0 0 0 1px var(--harvia-red);}
.pick-name{font-family:var(--font-display);font-weight:700;font-size:.9rem;}
.pick-where{font-size:.72rem;color:var(--text-dim);}
.picks.chat .pick{padding:.95rem .9rem;}
.picks.chat .pick-name{font-size:1rem;}

/* client panel */
.panels{margin-top:1.25rem;scroll-margin-top:calc(var(--header-h) + 12px);}
.panel{background:var(--bg-2);border:1px solid var(--line);border-radius:var(--radius);padding:1.4rem 1.4rem 1.5rem;margin-bottom:1rem;scroll-margin-top:calc(var(--header-h) + 12px);}
.js .panel{display:none;}
.js .panel.active{display:block;}
.p-head{display:flex;align-items:baseline;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem;}
.p-head h3{font-size:1.25rem;}
.p-where{font-size:.78rem;color:var(--text-dim);}
.panel h4{
  font-family:var(--font-display);font-weight:700;
  font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);margin:1.4rem 0 .75rem;
}
.p-notes{list-style:none;background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:var(--radius);padding:.75rem .95rem;}
.p-notes li{font-size:.82rem;color:var(--text-muted);line-height:1.55;padding-left:1rem;position:relative;}
.p-notes li+li{margin-top:.35rem;}
.p-notes li::before{content:'';position:absolute;left:0;top:.6em;width:5px;height:5px;background:var(--text-dim);}
.p-steps{list-style:none;}
.p-steps>li{display:flex;gap:.8rem;align-items:flex-start;}
.p-steps>li+li{margin-top:1rem;}
.p-steps .step-num{width:24px;height:24px;font-size:.75rem;margin-top:0;}
.s-body{flex:1;min-width:0;}
.s-body p,.p-usage{font-size:.9rem;color:var(--text-muted);line-height:1.55;}
.s-body p{padding-top:.1rem;}
.s-body .s-or{margin-top:.85rem;}
.s-list{list-style:none;margin-top:.5rem;}
.s-list li{font-size:.9rem;color:var(--text-muted);line-height:1.55;padding-left:1rem;position:relative;}
.s-list li+li{margin-top:.4rem;}
.s-list li::before{content:'';position:absolute;left:0;top:.65em;width:5px;height:5px;background:var(--text-dim);}
.panel strong{color:var(--text);}
.panel a{color:var(--text);text-decoration:underline;text-underline-offset:2px;}
.panel a:hover{color:var(--harvia-red);}
.p-tip{font-size:.8rem;color:var(--text-dim);line-height:1.55;margin-top:.9rem;}
.p-tip a{color:var(--text-muted);}
.tag{
  display:inline-block;vertical-align:middle;
  font-family:var(--font-display);font-weight:700;
  font-size:.6rem;letter-spacing:.08em;text-transform:uppercase;
  padding:2px 6px;border-radius:var(--radius);
  background:var(--harvia-orange);color:var(--bg-0);
}
.tag-no{background:rgba(255,255,255,.1);color:var(--text-muted);}

/* copyable code */
.cb{display:flex;align-items:flex-start;gap:.5rem;background:#000;border:1px solid var(--line);border-radius:var(--radius);padding:.55rem .55rem .55rem .85rem;margin:.55rem 0 0;}
.cb code{flex:1;min-width:0;font-size:.8rem;line-height:1.5;color:var(--text);white-space:pre-wrap;word-break:break-all;padding-top:.1rem;}
.cb .copy-btn{padding:.4rem .65rem;}

/* prompts */
.prompts{display:flex;flex-wrap:wrap;gap:.5rem;}
.prompt{
  font-family:var(--font-body);font-size:.85rem;color:var(--text);
  background:var(--bg-1);border:1px solid var(--line-strong);border-radius:var(--radius);
  padding:.55rem .8rem;cursor:pointer;transition:border-color .15s,background-color .15s;
}
.prompt:hover{border-color:var(--text-muted);background:var(--bg-2);}
.prompt.ok{border-color:var(--harvia-red);}
.prompt:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}

/* can-do list */
.cando{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;}
.cando div{background:var(--bg-1);border:1px solid var(--line);border-radius:var(--radius);padding:1rem;}
.cando h3{font-size:.9rem;margin-bottom:.4rem;}
.cando p{font-size:.82rem;color:var(--text-muted);line-height:1.55;}

/* faq-ish lists */
.qa{border-top:1px solid var(--line);}
.qa details{border-bottom:1px solid var(--line);}
.qa summary{
  list-style:none;cursor:pointer;
  display:flex;justify-content:space-between;align-items:center;gap:1rem;
  padding:.95rem 0;font-weight:500;font-size:.9rem;color:var(--text);
}
.qa summary::-webkit-details-marker{display:none;}
.qa summary::after{content:'+';font-size:1.1rem;color:var(--text-dim);flex-shrink:0;}
.qa details[open] summary::after{content:'−';}
.qa summary:focus-visible{outline:2px solid var(--harvia-red);outline-offset:2px;}
.qa .a{padding:0 0 1rem;font-size:.85rem;color:var(--text-muted);line-height:1.6;}
.qa .a p+p,.qa .a p+ul,.qa .a ul+p{margin-top:.5rem;}
.qa .a ul{margin-left:1.1rem;}
.qa .a li+li{margin-top:.3rem;}
.qa .a a{color:var(--text);}

/* personal URL */
.alt-card{background:var(--bg-1);border:1px solid var(--line);border-radius:var(--radius);padding:1.4rem;}
.alt-card .lead{margin-bottom:.75rem;}
.alt-card .warn{font-size:.8rem;color:var(--text-muted);line-height:1.55;margin-bottom:1rem;}
.alt-card details>summary{list-style:none;display:inline-flex;}
.alt-card details>summary::-webkit-details-marker{display:none;}
.alt-card details[open]>summary{display:none;}
.su-submit{width:100%;margin-top:1.5rem;padding:.9rem;font-size:.9rem;}
.su-hint{margin-top:1rem;}

@media (max-width:720px){
  section.block{margin-top:2.75rem;}
  .panel{padding:1.15rem 1rem 1.25rem;}
  .alt-card{padding:1.15rem 1rem;}
  .cando{grid-template-columns:1fr;}
  .url-row .btn{flex:1 1 100%;}
}
@media (max-width:420px){
  .picks:not(.chat){grid-template-columns:1fr 1fr;}
  .picks.chat .pick{padding:.8rem .7rem;}
  .pick-where{font-size:.68rem;}
}
</style>
</head>
<body>
${setupHeader()}
<main>
  <div class="column">

  <div class="hero">
    <h1>Connect Harvia to your AI assistant</h1>
    <p class="subtitle">Check and control your sauna by chatting with Claude, ChatGPT, Gemini and other AI apps. Add the server URL to your app, then sign in with your MyHarvia account.</p>
  </div>

  <div class="url-card">
    <p class="eyebrow">Server URL</p>
    <div class="url-row">
      <code>${escapeHtml(SERVER_URL)}</code>
      <button type="button" class="btn btn-primary" data-copy="${escapeHtml(SERVER_URL)}">Copy URL</button>
    </div>
    ${CHATGPT_URL !== SERVER_URL ? `<div class="url-alt"><span class="tag">ChatGPT</span>&nbsp; For now, ChatGPT needs this address instead:${codeBlock(CHATGPT_URL)}</div>` : ""}
  </div>

  <section class="block" id="apps" aria-labelledby="apps-h">
    <p class="eyebrow">Step by step</p>
    <h2 id="apps-h">Choose your app</h2>
    <p class="lead">Setup takes about two minutes.</p>

    <div class="picker" role="tablist" aria-label="AI app">
      <div class="pick-group">
        <p class="pick-group-label">Chat apps</p>
        <div class="picks chat">${byGroup("chat")}</div>
      </div>
      <div class="pick-group">
        <p class="pick-group-label">Coding tools</p>
        <div class="picks">${byGroup("code")}</div>
      </div>
      <div class="pick-group">
        <p class="pick-group-label">Something else</p>
        <div class="picks">
          ${byGroup("other")}
          <a class="pick" href="#copilot" data-client="copilot" role="tab" aria-controls="panel-copilot" aria-selected="false">
            <span class="pick-name">Microsoft Copilot</span>
            <span class="pick-where">Not supported</span>
          </a>
        </div>
      </div>
    </div>

    <div class="panels" id="panels">
      ${CLIENTS.map(renderPanel).join("")}
      ${renderUnsupportedPanel()}
    </div>
  </section>

  <section class="block" aria-labelledby="try-h">
    <h2 id="try-h">Try asking</h2>
    <p class="lead">Tap a prompt to copy it.</p>
    <div class="prompts">
      ${PROMPTS.map(p => `<button type="button" class="prompt" data-copy="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}
    </div>
  </section>

  <section class="block" aria-labelledby="can-h">
    <h2 id="can-h">What it can do</h2>
    <p class="lead">The AI app can use your saunas the same way the MyHarvia app does, for the devices on your account.</p>
    <div class="cando">
      <div>
        <h3>Read</h3>
        <p>Your saunas, their current state and temperature, measurements, past sauna sessions and events.</p>
      </div>
      <div>
        <h3>Control</h3>
        <p>Start or stop the sauna and switch lights, fan and other features. Most AI apps ask you to confirm before a command is sent.</p>
      </div>
    </div>
  </section>

  <section class="block" id="troubleshooting" aria-labelledby="tr-h">
    <h2 id="tr-h">Troubleshooting</h2>
    <div class="qa">
      <details>
        <summary>The AI doesn't use Harvia</summary>
        <div class="a">
          <p>Start a new chat. If that doesn't help, restart the app.</p>
          <ul>
            <li>${b("Claude:")} click ${b("+")} below the message box, open ${b("Connectors")} and switch ${b("Harvia")} on.</li>
            <li>${b("ChatGPT and Gemini:")} type ${b("@")} and choose ${b("Harvia")} before your question.</li>
          </ul>
        </div>
      </details>
      <details>
        <summary>It says "unauthorized" or asks me to sign in again</summary>
        <div class="a">
          <p>Your sign-in has expired. Connect again and sign in with your MyHarvia account: in Claude, click ${b("Connect")} on the Harvia connector; in a terminal app, run ${c("/mcp")} and choose ${b("Authenticate")}.</p>
        </div>
      </details>
      <details>
        <summary>I can't sign in</summary>
        <div class="a">
          <p>Use the same email and password as in the MyHarvia app. You can reset a forgotten password in the MyHarvia app or the Harvia Web Portal.</p>
        </div>
      </details>
      <details>
        <summary>It doesn't find my sauna</summary>
        <div class="a">
          <p>Make sure the sauna is added to the MyHarvia account you signed in with. Check it in the MyHarvia app.</p>
        </div>
      </details>
      <details>
        <summary>My app isn't listed</summary>
        <div class="a">
          <p>Try the steps under <a href="#other" data-client-link="other">Other apps</a>. If your app can't open a sign-in page, use a <a href="#personal-url">personal URL</a>.</p>
        </div>
      </details>
    </div>
  </section>

  <section class="block" id="disconnect" aria-labelledby="dc-h">
    <h2 id="dc-h">Disconnect</h2>
    <p class="lead">Remove Harvia in the AI app to stop it using your saunas.</p>
    <div class="qa">
      <details>
        <summary>Claude</summary>
        <div class="a"><p>${b("Customize → Connectors")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Remove")}.</p></div>
      </details>
      <details>
        <summary>ChatGPT</summary>
        <div class="a"><p>${b("Settings → Plugins")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Disconnect")}. Uninstall the plugin to remove it completely.</p></div>
      </details>
      <details>
        <summary>Gemini</summary>
        <div class="a"><p>${b("Settings → Connected Apps")}. Under ${b("Custom apps")}, open ${b("More details")} for Harvia and choose ${b("Remove app")}.</p></div>
      </details>
      <details>
        <summary>Terminal apps</summary>
        <div class="a"><p>Run the app's remove command, for example:</p>${codeBlock("claude mcp remove harvia")}</div>
      </details>
      <details>
        <summary>Personal URLs</summary>
        <div class="a"><p>Sign in under <a href="#personal-url">Personal URL</a>. The next page lists your personal URLs, each with a ${b("Revoke")} button.</p></div>
      </details>
    </div>
  </section>

  <section class="block" aria-labelledby="pv-h">
    <h2 id="pv-h">Privacy</h2>
    <div class="qa">
      <details>
        <summary>Does the AI app see my password?</summary>
        <div class="a"><p>No. You sign in on Harvia's own sign-in page, and the AI app only receives an access token.</p></div>
      </details>
      <details>
        <summary>What does the AI app get access to?</summary>
        <div class="a"><p>Only the saunas on the MyHarvia account you signed in with. The app receives the device data its requests return and handles it under its own privacy terms.</p></div>
      </details>
      <details>
        <summary>Where can I read more?</summary>
        <div class="a"><p>See the ${ext("https://www.harvia.com/en/privacy-notice/", "Harvia privacy notice")}.</p></div>
      </details>
    </div>
  </section>

  <section class="block" id="personal-url" aria-labelledby="pu-h">
    <p class="eyebrow">Alternative</p>
    <h2 id="pu-h">Personal URL</h2>
    <div class="alt-card">
      <p class="lead">For apps that can't open a sign-in page. Sign in here to get a URL with your access built in, then paste it into your app as the server URL.</p>
      <p class="warn">Keep it private: anyone with the URL can use your saunas. It stays valid for one year, and you can revoke it here at any time.</p>
      <details${hasError ? " open" : ""}>
        <summary class="btn btn-ghost">Get a personal URL</summary>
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
      </details>
    </div>
  </section>

  </div>
</main>
${siteFooter()}
<script>
(function () {
  // ---- copy buttons (any element with data-copy)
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

  // ---- client picker. Every panel is visible without JS; with JS only the
  // selected one is. The selection lives in the URL hash so it can be shared.
  var picks = document.querySelectorAll('.pick[data-client]');
  var panels = document.querySelectorAll('.panel[data-panel]');
  var ids = Array.prototype.map.call(panels, function (p) { return p.getAttribute('data-panel'); });

  function select(id, scroll) {
    if (ids.indexOf(id) === -1) return false;
    picks.forEach(function (p) {
      var on = p.getAttribute('data-client') === id;
      p.setAttribute('aria-selected', on ? 'true' : 'false');
      p.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-panel') === id); });
    if (scroll) {
      var panel = document.getElementById('panel-' + id);
      var top = panel.getBoundingClientRect().top;
      // Only scroll when the panel starts below the fold (typical on phones).
      // Instant on purpose: smooth scrolling proved unreliable in testing.
      if (top > window.innerHeight * 0.6 || top < 0) panel.scrollIntoView({ block: 'start' });
    }
    return true;
  }
  function go(id) {
    if (select(id, true)) history.replaceState(null, '', '#' + id);
  }

  picks.forEach(function (p) {
    p.addEventListener('click', function (e) { e.preventDefault(); go(p.getAttribute('data-client')); });
  });
  document.querySelectorAll('[data-client-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var id = a.getAttribute('data-client-link');
      select(id, false);
      history.replaceState(null, '', '#' + id);
      document.getElementById('panel-' + id).scrollIntoView({ block: 'start' });
    });
  });
  // Arrow keys move between picker items, as in a tab list.
  document.querySelector('.picker').addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(e.key) === -1) return;
    var list = Array.prototype.slice.call(picks);
    var i = list.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    var next = list[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length];
    next.focus();
    go(next.getAttribute('data-client'));
  });

  var initial = location.hash.slice(1);
  if (!select(initial, false)) select('claude', false);
  else document.getElementById('apps').scrollIntoView();
  window.addEventListener('hashchange', function () { select(location.hash.slice(1), true); });

  // Opening the personal URL section from a link should open its form too.
  function openPersonal() {
    if (location.hash === '#personal-url') {
      var d = document.querySelector('#personal-url details');
      if (d) d.open = true;
    }
  }
  openPersonal();
  window.addEventListener('hashchange', openPersonal);
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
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
    // Land back on the form, not the top of the page.
    return Response.redirect(`${base}/setup?error=1#personal-url`, 302);
  }

  const sessionToken = await createMcpSession(env, email, session);
  const ms = await createManageSession(env, email, session);
  return renderSetupSuccess(request, env, email, sessionToken, ms);
}
