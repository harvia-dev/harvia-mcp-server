// Copy for the setup docs: one entry per AI app and the FAQ.
// Rendering lives in setup.ts; this file is only words and commands.

import { escapeHtml } from "../utils.js";

/**
 * The address users paste into their AI app. Always the public one, whatever
 * host served the page: a user who lands on workers.dev or localhost should
 * still be told to use the canonical URL.
 */
export const SERVER_URL = "https://www.harvialabs.com/harvia-mcp/mcp";

export interface Step {
  html: string;
  /** A command or URL to copy, shown in its own block under the step. */
  code?: string;
  /** What the terminal prints when the command worked. */
  result?: string;
}

export interface QA {
  q: string;
  a: string;
}

export interface Client {
  /** URL slug: /setup/<id>. Also the key into BRAND_ICONS. */
  id: string;
  name: string;
  /** The page's big promise-style heading. Keep it honest about effort. */
  headline: string;
  /** Where it runs, shown next to the app name. */
  where: string;
  intro: string;
  /** Plan limits and other things to know before starting. */
  notes?: string[];
  steps: Step[];
  /** Sentence before the example prompt. */
  usage?: string;
  usageNote?: string;
  troubleshooting?: QA[];
  disconnect?: string;
}

export const b = (s: string) => `<strong>${s}</strong>`;
export const c = (s: string) => `<code class="ic">${escapeHtml(s)}</code>`;
const ext = (href: string, label: string) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;

/** Placeholder replaced with a copyable block when rendered. */
export const CODE = (code: string) => `{{code:${encodeURIComponent(code)}}}`;

export const EXAMPLE_PROMPT = "List my saunas";

const SIGN_IN = "Sign in with your MyHarvia account";
const kbd = (s: string) => `<kbd>${s}</kbd>`;

/** First step on every terminal page: how to open a terminal on Mac and Windows. */
const OPEN_TERMINAL: Step = {
  html: `Open ${b("Terminal")}. On a Mac, press ${kbd("⌘ Cmd")} + ${kbd("Space")}, type ${b("Terminal")} and press ${kbd("Return")}. On Windows, open the ${b("Start")} menu, type ${b("PowerShell")} and press ${kbd("Enter")}.`,
};
const PASTE = `Paste this command into the terminal and press ${kbd("Return")}:`;
const BROWSER_SIGN_IN: Step = { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}.` };

/** Alphabetical, except that the catch-all comes last. */
export const CLIENTS: Client[] = [
  {
    id: "antigravity",
    name: "Antigravity",
    headline: "Connect Antigravity in under a minute.",
    where: "App, CLI & IDE",
    intro: `One command and one sign-in. The Antigravity app, CLI and IDE share them, so you set it up once.`,
    notes: [`You need the Antigravity CLI (${c("agy")}) installed.`],
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `agy mcp add harvia ${SERVER_URL}`, result: `Added MCP server "harvia" (http)` },
      { html: `Start the Antigravity CLI: type ${c("agy")} and press ${kbd("Return")}.` },
      { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")}, then ${b("Authenticate")}.` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask the agent:`,
    troubleshooting: [
      { q: `harvia shows as not signed in`, a: `In the Antigravity CLI, type ${c("/mcp")}, choose ${b("harvia")} → ${b("Authenticate")} and sign in again.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("agy mcp remove harvia")}`,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    headline: "Connect ChatGPT in a few clicks.",
    where: "Web & mobile",
    intro: `Add Harvia on chatgpt.com once, then use it in the ChatGPT mobile apps too.`,
    notes: [
      `Do this in a web browser on a computer. The mobile app can't add MCP servers.`,
      `Your ChatGPT plan must allow custom MCP servers. In a ${b("Business")} workspace, only admins and owners can add them.`,
      `If your workspace already has ${b("Harvia MCP")} on its tab under ${b("Plugins")}, just install it there and sign in. You don't need to create it.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")} and sign in to ChatGPT.` },
      { html: `Click the ${b("+")} button at the top right, then ${b("Add custom MCP server")}.` },
      { html: `In the ${b("Name")} field, type ${b("Harvia")}.` },
      { html: `Under ${b("Connection")}, keep ${b("Server URL")} selected and paste this URL into the URL field:`, code: SERVER_URL },
      { html: `Leave ${b("Authentication")} on ${b("OAuth")} and don't change the OAuth advanced settings.` },
      { html: `Tick ${b("I understand and want to continue")}, then click ${b("Create as a plugin")}.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    troubleshooting: [
      { q: `I don't see "Add custom MCP server"`, a: `Your plan or workspace doesn't allow custom MCP servers. In a Business workspace, ask an admin or owner to add Harvia.` },
      { q: `It says the name is already taken`, a: `Your workspace already has Harvia. Install it from your workspace's tab under ${b("Plugins")} instead.` },
      { q: `ChatGPT doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
    ],
    disconnect: `Open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Disconnect")}.`,
  },
  {
    id: "claude",
    name: "Claude",
    headline: "Connect Claude in under a minute.",
    where: "Web, desktop & mobile",
    intro: `Add Harvia as a connector on claude.ai once. It then works in the Claude desktop and mobile apps too.`,
    notes: [
      `${b("Free plan:")} one custom connector at a time.`,
      `${b("Team or Enterprise:")} an owner adds Harvia in ${b("Organization settings → Connectors")}. You then only do the last step.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://claude.ai/customize/connectors", "claude.ai/customize/connectors")}. You can also get there from claude.ai: ${b("Customize")} in the sidebar, then ${b("Connectors")}.` },
      { html: `Click ${b("+ Add")}, then ${b("Add custom connector")}.` },
      { html: `Paste this URL into the server URL field and click ${b("Continue")}:`, code: SERVER_URL },
      { html: `Under ${b("Sign-in method")}, choose ${b("OAuth")}, then click ${b("Add")}.` },
      { html: `Click ${b("Connect")} next to the new connector. ${SIGN_IN} on the Harvia page that opens.` },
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
    headline: "Connect Claude Code in under a minute.",
    where: "CLI",
    intro: `One command, then sign in. Harvia is then available in every project.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `claude mcp add --transport http --scope user harvia ${SERVER_URL}`, result: `Added HTTP MCP server harvia with URL: ${SERVER_URL} to user config` },
      { html: `Start Claude Code: type ${c("claude")} and press ${kbd("Return")}.` },
      { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")}, then ${b("Authenticate")}.` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    troubleshooting: [
      { q: `harvia says it needs authentication`, a: `In Claude Code, type ${c("/mcp")}, choose ${b("harvia")} and click ${b("Authenticate")}.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("claude mcp remove --scope user harvia")}`,
  },
  {
    id: "codex",
    name: "Codex",
    headline: "Connect Codex with one command.",
    where: "CLI",
    intro: `Run one command and Codex opens the sign-in for you.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `codex mcp add harvia --url ${SERVER_URL}`, result: `Added global MCP server 'harvia'.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}. The terminal then shows ${c("Successfully logged in to MCP server 'harvia'.")}` },
    ],
    usage: `Start Codex (type ${c("codex")} and press ${kbd("Return")}) and ask:`,
    troubleshooting: [
      { q: `The browser didn't open`, a: `Start the sign-in yourself. Paste this into the terminal and press Return:${CODE("codex mcp login harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("codex mcp remove harvia")}`,
  },
  {
    id: "gemini",
    name: "Gemini",
    headline: "Connect Gemini in a few clicks.",
    where: "Web & mobile",
    intro: `Add Harvia as a custom app on gemini.google.com once, then use it in the Gemini mobile app too.`,
    notes: [
      `Do this in a web browser on a computer.`,
      `Needs a ${b("personal Google account")}. Work and school accounts can't add custom apps. Google may also limit this by country and age.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and sign in with your Google account. You'll see the ${b("Connectors")} page.` },
      { html: `Click ${b("Create custom app")}.` },
      { html: `Paste this URL into the MCP server URL field and continue:`, code: SERVER_URL },
      { html: `Click ${b("Connect")}. ${SIGN_IN} on the Harvia page that opens.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    usageNote: `Gemini asks before each tool use. Choose ${b("Allow once")} or ${b("Always allow")}.`,
    troubleshooting: [
      { q: `I don't see "Create custom app"`, a: `You're signed in with a work or school account, or custom apps aren't available for your account yet. Try a personal Google account.` },
      { q: `Gemini doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
    ],
    disconnect: `Open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and select Harvia. Click ${b("Disconnect")} to sign out. To remove it completely, open the ${b("⋯")} ${b("More options")} menu, choose ${b("Delete")} and confirm with ${b("Remove")}.`,
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    headline: "Connect Gemini CLI in under a minute.",
    where: "CLI",
    intro: `One command, then sign in. Harvia is then available in every folder.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `gemini mcp add --scope user --transport http harvia ${SERVER_URL}`, result: `MCP server "harvia" added to user settings. (http)` },
      { html: `Start Gemini CLI: type ${c("gemini")} and press ${kbd("Return")}.` },
      { html: `Type this and press ${kbd("Return")}:`, code: `/mcp auth harvia` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    usageNote: `Type ${c("/mcp")} to check that harvia is connected.`,
    troubleshooting: [
      { q: `harvia is disconnected or unauthorized`, a: `In Gemini CLI, type this and press Return to sign in again:${CODE("/mcp auth harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("gemini mcp remove --scope user harvia")}`,
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    headline: "Connect Copilot CLI in under a minute.",
    where: "CLI",
    intro: `One command, then sign in.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `copilot mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Copilot CLI: type ${c("copilot")} and press ${kbd("Return")}.` },
      { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")} and follow the prompt to sign in.` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    troubleshooting: [
      { q: `harvia asks me to sign in again`, a: `In Copilot CLI, type ${c("/mcp")}, choose ${b("harvia")} and sign in again.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("copilot mcp remove harvia")}`,
  },
  {
    id: "other",
    name: "Other apps",
    headline: "Connect any MCP app in four steps.",
    where: "Any MCP client",
    intro: `Harvia works with any app that supports remote MCP servers over ${b("Streamable HTTP")} with ${b("OAuth")} sign-in.`,
    steps: [
      { html: `Open your AI app and go to its ${b("MCP")}, ${b("connector")} or ${b("tools")} settings.` },
      { html: `Add a new remote (HTTP) MCP server and name it ${b("Harvia")}.` },
      { html: `Paste this URL into the server URL field and save:`, code: SERVER_URL },
      { html: `When your browser opens a Harvia sign-in page, sign in with your MyHarvia account.` },
    ],
    usage: `Start a new chat and ask:`,
    disconnect: `Remove the Harvia server in your app's MCP settings.`,
  },
];

// --------------------------------------------------------------------- FAQ

export interface FaqItem {
  /** Anchor: /setup#faq-<id>. App pages link to some of these. */
  id: string;
  q: string;
  a: string;
}

export const PROMPTS = ["List my saunas", "Is my sauna warm?", "Show yesterday's sauna sessions", "Start my sauna"];

/** Shown as an accordion on the overview page, in this order. Keep it to the
 *  seven questions new users need most; app-specific fixes live on each app page. */
export const FAQ: FaqItem[] = [
  {
    id: "what-is-it",
    q: "What is the Harvia MCP server?",
    a: `<p>It connects your MyHarvia account to AI apps such as Claude, ChatGPT and Gemini, so you can check and control your sauna by chatting. MCP (Model Context Protocol) is the open standard these apps use to connect to other services.</p>`,
  },
  {
    id: "what-can-it-do",
    q: "What can I ask the AI to do?",
    a: `<p>The AI can use your saunas the same way the MyHarvia app does:</p>
      <ul>
        <li>${b("Read")} your saunas, their current state and temperature, measurements, past sauna sessions and events.</li>
        <li>${b("Control")} the sauna: start or stop it, and switch lights, fan and other features. Most AI apps ask you to confirm before a command is sent.</li>
      </ul>
      <p>Try one of these. Tap to copy:</p>
      <div class="prompts">{{prompts}}</div>`,
  },
  {
    id: "free",
    q: "Is it free?",
    a: `<p>Yes. The Harvia MCP server costs nothing; you only need a MyHarvia account. Some AI apps limit custom connectors on their free plans. Check the notes on your app's page.</p>`,
  },
  {
    id: "account",
    q: "Which account do I sign in with?",
    a: `<p>Your MyHarvia account: the same email and password as in the MyHarvia app. Your sauna must already be added to that account. You can reset a forgotten password in the MyHarvia app or the Harvia Web Portal.</p>`,
  },
  {
    id: "phone",
    q: "Can I use it on my phone?",
    a: `<p>Yes. Do the one-time setup in a web browser (ChatGPT and Gemini need a computer for it). After that, Harvia works in the Claude, ChatGPT and Gemini mobile apps with the same account.</p>`,
  },
  {
    id: "password",
    q: "Does the AI app see my password or my data?",
    a: `<p>It never sees your password. You sign in on Harvia's own sign-in page, and the AI app only receives an access token.</p>
      <p>The app can reach only the saunas on the account you signed in with. It receives the device data its requests return and handles it under its own privacy terms. See the <a href="https://www.harvia.com/en/privacy-notice/" target="_blank" rel="noopener">Harvia privacy notice</a>.</p>`,
  },
  {
    id: "disconnect",
    q: "How do I disconnect?",
    a: `<p>Remove Harvia in the AI app. Each app's page shows how, under Disconnect.</p>`,
  },
];

/**
 * Help pages that used to exist at /setup/<slug>, now FAQ answers.
 * Kept so old links land on the right question.
 */
export const MOVED_TO_FAQ: Record<string, string> = {
  features: "what-can-it-do",
  troubleshooting: "",
  disconnect: "disconnect",
  privacy: "password",
};
