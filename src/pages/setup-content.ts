// Copy for the setup docs: one entry per AI app, plus the help topics.
// Rendering lives in setup.ts; this file is only words and commands.

import { escapeHtml } from "../utils.js";

/**
 * The address users paste into their AI app. Always the public one, whatever
 * host served the page: a user who lands on workers.dev or localhost should
 * still be told to use the canonical URL.
 */
export const SERVER_URL: string = "https://www.harvialabs.com/harvia-mcp/mcp";

/**
 * ChatGPT cannot complete OAuth through the harvialabs.com proxy yet, so it
 * gets the worker's own address. Once the Vercel rewrite is fixed, set this to
 * SERVER_URL and the ChatGPT-specific wording disappears.
 */
export const CHATGPT_URL: string = "https://harvia-mcp.mobile-apps.workers.dev/mcp";

export interface Step {
  html: string;
  /** A command, URL or file to copy, shown in its own block under the step. */
  code?: string;
  /** Extra HTML after the code block, e.g. an alternative way to do the step. */
  more?: string;
}

export interface QA {
  q: string;
  a: string;
}

export interface Client {
  /** URL slug: /setup/<id>. Also the key into BRAND_ICONS. */
  id: string;
  name: string;
  /** Where it runs, shown under the page title. */
  where: string;
  intro: string;
  /** Plan limits and other things to know before starting. */
  notes?: string[];
  steps: Step[];
  /** Sentence before the example prompt. */
  usage?: string;
  usageNote?: string;
  tips?: string[];
  troubleshooting?: QA[];
  disconnect?: string;
  unsupported?: boolean;
}

export const b = (s: string) => `<strong>${s}</strong>`;
export const c = (s: string) => `<code class="ic">${escapeHtml(s)}</code>`;
const ext = (href: string, label: string) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;

/** Placeholder replaced with a copyable block when rendered. */
export const CODE = (code: string) => `{{code:${encodeURIComponent(code)}}}`;
/** Placeholder replaced with a link to another setup page when rendered. */
export const LINK = (slug: string, label: string) => `{{link:${slug}:${encodeURIComponent(label)}}}`;

export const EXAMPLE_PROMPT = "List my saunas";

const SIGN_IN = "Sign in with your MyHarvia account";
const SIGN_IN_LC = "sign in with your MyHarvia account";

/** Alphabetical, except that the catch-all comes last. */
export const CLIENTS: Client[] = [
  {
    id: "antigravity",
    name: "Antigravity",
    where: "App, CLI & IDE",
    intro: `Connect Harvia to Google Antigravity. The app, CLI and IDE share one configuration and one sign-in, so you only set it up once.`,
    steps: [
      {
        html: `Add the server:`,
        code: `agy mcp add --type http harvia ${SERVER_URL}`,
        more: `<p class="s-or">Or add it by hand to ${c("~/.gemini/config/mcp_config.json")}. If the file already lists servers, add ${c("harvia")} inside ${c("mcpServers")}.</p>`
          + CODE(JSON.stringify({ mcpServers: { harvia: { serverUrl: SERVER_URL } } }, null, 2)),
      },
      {
        html: `Sign in once, in the app or the CLI:`,
        more: `<ul class="s-list">
          <li>${b("App:")} open ${b("Customizations → Installed → MCP Servers")} and click ${b("Authenticate")} next to harvia. Sign in with MyHarvia in the browser, then paste the code it shows back into Antigravity.</li>
          <li>${b("CLI:")} type ${c("/mcp")}, choose ${b("harvia")} → ${b("Authenticate")} and sign in in the browser.</li>
        </ul>`,
      },
    ],
    usage: `Ask the agent:`,
    usageNote: `The IDE has no MCP menu. Once you've signed in through the app or CLI, just ask.`,
    troubleshooting: [
      { q: `harvia shows as not signed in`, a: `Sign in again: ${b("Authenticate")} in the app, or ${c("/mcp")} → ${b("harvia")} → ${b("Authenticate")} in the CLI.` },
    ],
    disconnect: `Remove the ${c("harvia")} entry from ${c("~/.gemini/config/mcp_config.json")} and restart Antigravity.`,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    where: "Web & mobile",
    intro: `Add Harvia to ChatGPT on the web. Once it's added, you can use it in the ChatGPT mobile apps too.`,
    notes: [
      `You need a computer for setup. The mobile app can't add MCP servers.`,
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
      { html: `${SIGN_IN} when asked.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    troubleshooting: [
      { q: `I don't see "Add custom MCP server"`, a: `Your plan or workspace doesn't allow custom MCP servers. In a Business workspace, ask an admin or owner to add Harvia.` },
      { q: `ChatGPT doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
    ],
    disconnect: `Open ${b("Settings → Plugins")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Disconnect")}. Uninstall the plugin to remove it completely.`,
  },
  {
    id: "claude",
    name: "Claude",
    where: "Web, desktop & mobile",
    intro: `Add Harvia as a custom connector on claude.ai. It then works in the Claude desktop and mobile apps too.`,
    notes: [
      `${b("Free plan:")} one custom connector at a time.`,
      `${b("Team or Enterprise:")} an owner adds Harvia in ${b("Organization settings → Connectors")}. You then only do step 4.`,
    ],
    steps: [
      { html: `Open ${ext("https://claude.ai", "claude.ai")} and click ${b("Customize")} in the sidebar, then ${b("Connectors")}.` },
      { html: `Click ${b("+")} and choose ${b("Add custom connector")}.` },
      { html: `Paste the server URL, name the connector ${b("Harvia")} and click ${b("Add")}.`, code: SERVER_URL },
      { html: `Click ${b("Connect")} and ${SIGN_IN_LC}.` },
    ],
    usage: `Start a new chat and ask:`,
    troubleshooting: [
      { q: `Claude doesn't use Harvia`, a: `Click ${b("+")} below the message box, open ${b("Connectors")} and switch ${b("Harvia")} on.` },
      { q: `It asks me to connect again`, a: `Your sign-in has expired. Go to ${b("Customize → Connectors")}, select ${b("Harvia")} and click ${b("Connect")}.` },
      { q: `I can't add another connector`, a: `The Free plan allows one custom connector. Remove the other one first, or upgrade.` },
    ],
    disconnect: `Open ${b("Customize → Connectors")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Remove")}.`,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    where: "CLI",
    intro: `Add Harvia to Claude Code with one command, then sign in.`,
    steps: [
      { html: `Add the server:`, code: `claude mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Claude Code and type ${c("/mcp")}.` },
      { html: `Choose ${b("harvia")} → ${b("Authenticate")} and ${SIGN_IN_LC} in the browser.` },
    ],
    usage: `Ask:`,
    tips: [`The server is added for the current project only. Add ${c("--scope user")} to the command to use it in every project.`],
    troubleshooting: [
      { q: `harvia says it needs authentication`, a: `Type ${c("/mcp")}, choose ${b("harvia")} and click ${b("Authenticate")}.` },
    ],
    disconnect: `Run:${CODE("claude mcp remove harvia")}`,
  },
  {
    id: "codex",
    name: "Codex",
    where: "CLI",
    intro: `Add Harvia to Codex with one command. Codex opens the sign-in for you.`,
    steps: [
      { html: `Add the server:`, code: `codex mcp add harvia --url ${SERVER_URL}` },
      { html: `A browser window opens. ${SIGN_IN}.` },
    ],
    usage: `Start Codex and ask:`,
    troubleshooting: [
      { q: `The browser didn't open`, a: `Start the sign-in yourself:${CODE("codex mcp login harvia")}` },
    ],
    disconnect: `Run:${CODE("codex mcp remove harvia")}`,
  },
  {
    id: "gemini",
    name: "Gemini",
    where: "Web & mobile",
    intro: `Add Harvia to Gemini on the web. Once it's added, you can use it in the Gemini mobile app too.`,
    notes: [
      `You need a computer for setup, at gemini.google.com.`,
      `Needs a ${b("personal Google account")}. Work and school accounts can't add custom apps. Google may also limit this by country and age.`,
    ],
    steps: [
      { html: `Open ${ext("https://gemini.google.com/apps", "gemini.google.com/apps")} (${b("Settings → Connected Apps")}).` },
      { html: `Under ${b("Custom apps")}, click ${b("+")} to add a custom app.` },
      { html: `Paste the server URL as the ${b("MCP server URL")} and click ${b("Next")}.`, code: SERVER_URL },
      { html: `Click ${b("Connect")} and ${SIGN_IN_LC}.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    usageNote: `Gemini asks before each tool use. Choose ${b("Allow once")} or ${b("Always allow")}.`,
    troubleshooting: [
      { q: `I don't see "Custom apps"`, a: `You're signed in with a work or school account, or custom apps aren't available for your account yet. Try a personal Google account.` },
      { q: `Gemini doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
    ],
    disconnect: `Open ${b("Settings → Connected Apps")}. Under ${b("Custom apps")}, open ${b("More details")} for Harvia and choose ${b("Remove app")}.`,
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    where: "CLI",
    intro: `Add Harvia to Gemini CLI with one command, then sign in.`,
    steps: [
      { html: `Add the server:`, code: `gemini mcp add -t http harvia ${SERVER_URL}` },
      { html: `Start Gemini CLI and run this, then ${SIGN_IN_LC} in the browser:`, code: `/mcp auth harvia` },
    ],
    usage: `Ask:`,
    usageNote: `Type ${c("/mcp")} to check that harvia is connected.`,
    troubleshooting: [
      { q: `harvia is disconnected or unauthorized`, a: `Sign in again:${CODE("/mcp auth harvia")}` },
    ],
    disconnect: `Run:${CODE("gemini mcp remove harvia")}`,
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    where: "CLI",
    intro: `Add Harvia to GitHub Copilot CLI with one command, then sign in.`,
    steps: [
      { html: `Add the server:`, code: `copilot mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Copilot CLI, type ${c("/mcp")} and ${SIGN_IN_LC}.` },
    ],
    usage: `Ask:`,
    troubleshooting: [
      { q: `harvia asks me to sign in again`, a: `Type ${c("/mcp")} and sign in with your MyHarvia account.` },
    ],
    disconnect: `Run:${CODE("copilot mcp remove harvia")}`,
  },
  {
    id: "copilot",
    name: "Microsoft Copilot",
    where: "Not supported",
    intro: `Harvia doesn't work with ${b("Microsoft Copilot")}, ${b("Microsoft 365 Copilot")} or ${b("Copilot Studio")} at the moment.`,
    steps: [],
    tips: [`Using GitHub Copilot in the terminal? ${LINK("copilot-cli", "GitHub Copilot CLI")} works.`],
    unsupported: true,
  },
  {
    id: "other",
    name: "Other apps",
    where: "Any MCP client",
    intro: `Harvia works with any app that supports remote MCP servers over ${b("Streamable HTTP")} with ${b("OAuth")} sign-in.`,
    steps: [
      { html: `Open your app's ${b("MCP")}, ${b("connector")} or ${b("tools")} settings.` },
      { html: `Add a new remote (HTTP) MCP server and name it ${b("Harvia")}.` },
      { html: `Paste the server URL.`, code: SERVER_URL },
      { html: `${SIGN_IN} when the browser opens.` },
    ],
    usage: `Start a new chat and ask:`,
    troubleshooting: [
      { q: `My app can't open a sign-in page`, a: `Use a ${LINK("personal-url", "personal URL")} instead.` },
    ],
    disconnect: `Remove the Harvia server in your app's MCP settings.`,
  },
];

// ------------------------------------------------------------------ topics

export interface Topic {
  id: string;
  name: string;
  intro: string;
  /** Body HTML; the personal URL page builds its own (it has a form). */
  body?: string;
}

export const PROMPTS = ["List my saunas", "Is my sauna warm?", "Show yesterday's sauna sessions", "Start my sauna"];

export const TOPICS: Topic[] = [
  {
    id: "features",
    name: "What it can do",
    intro: `The AI app can use your saunas the same way the MyHarvia app does, for the devices on your account.`,
    body: `
      <div class="cando">
        <div><h3>Read</h3><p>Your saunas, their current state and temperature, measurements, past sauna sessions and events.</p></div>
        <div><h3>Control</h3><p>Start or stop the sauna and switch lights, fan and other features. Most AI apps ask you to confirm before a command is sent.</p></div>
      </div>
      <h2>Try asking</h2>
      <p>Tap a prompt to copy it.</p>
      <div class="prompts">{{prompts}}</div>`,
  },
  {
    id: "troubleshooting",
    name: "Troubleshooting",
    intro: `Quick fixes for the most common problems. Each app's page has app-specific tips too.`,
    body: `
      <h3>The AI doesn't use Harvia</h3>
      <p>Start a new chat. If that doesn't help, restart the app. In Claude, switch Harvia on under ${b("+ → Connectors")}. In ChatGPT and Gemini, type ${b("@")} and choose ${b("Harvia")}.</p>
      <h3>It says "unauthorized" or asks me to sign in again</h3>
      <p>Your sign-in has expired. Connect again and sign in with your MyHarvia account. In a terminal app, run ${c("/mcp")} and choose ${b("Authenticate")}.</p>
      <h3>I can't sign in</h3>
      <p>Use the same email and password as in the MyHarvia app. You can reset a forgotten password in the MyHarvia app or the Harvia Web Portal.</p>
      <h3>It doesn't find my sauna</h3>
      <p>Make sure the sauna is added to the MyHarvia account you signed in with. Check it in the MyHarvia app.</p>
      <h3>My app isn't listed</h3>
      <p>Try the steps for ${LINK("other", "Other apps")}. If your app can't open a sign-in page, use a ${LINK("personal-url", "personal URL")}.</p>`,
  },
  {
    id: "disconnect",
    name: "Disconnect",
    intro: `Remove Harvia in the AI app to stop it using your saunas.`,
    body: `{{disconnect-list}}
      <h3>Personal URLs</h3>
      <p>Sign in on the ${LINK("personal-url", "Personal URL")} page. The next page lists your personal URLs, each with a ${b("Revoke")} button.</p>`,
  },
  {
    id: "privacy",
    name: "Privacy",
    intro: `How your account and sauna data are handled when you connect an AI app.`,
    body: `
      <h3>Does the AI app see my password?</h3>
      <p>No. You sign in on Harvia's own sign-in page, and the AI app only receives an access token.</p>
      <h3>What does the AI app get access to?</h3>
      <p>Only the saunas on the MyHarvia account you signed in with. The app receives the device data its requests return and handles it under its own privacy terms.</p>
      <h3>Where can I read more?</h3>
      <p>See the ${ext("https://www.harvia.com/en/privacy-notice/", "Harvia privacy notice")}.</p>`,
  },
  {
    id: "personal-url",
    name: "Personal URL",
    intro: `For apps that can't open a sign-in page. Sign in here to get a URL with your access built in, then paste it into your app as the server URL.`,
  },
];
