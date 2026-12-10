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

export interface SignInPath {
  title: string;
  steps: Step[];
  /** How to tell it worked. */
  check?: string;
}

export interface Client {
  /** URL slug: /setup/<id>. Also the key into BRAND_ICONS. */
  id: string;
  name: string;
  /** Overview grid group: chat apps first, developer tools second. */
  group: "chat" | "dev";
  /** Where it runs, shown under the page heading. */
  where: string;
  intro: string;
  /** Plan limits and other things to know before starting. */
  notes?: string[];
  steps: Step[];
  /** Separate sign-in section, for apps whose sign-in differs by surface. */
  signIn?: { intro: string; paths: SignInPath[]; after?: string };
  /** Sentence before the example prompt. */
  usage?: string;
  /** How to check that Harvia is connected. */
  check?: string;
  troubleshooting?: QA[];
  disconnect?: string;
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
const kbd = (s: string) => `<kbd>${s}</kbd>`;

/** First step on every terminal page: how to open a terminal on Mac and Windows. */
const OPEN_TERMINAL: Step = {
  html: `Open ${b("Terminal")}. On a Mac, press ${kbd("⌘ Cmd")} + ${kbd("Space")}, type ${b("Terminal")} and press ${kbd("Return")}. On Windows, open the ${b("Start")} menu, type ${b("PowerShell")} and press ${kbd("Enter")}.`,
};
const PASTE = `Paste this command into the terminal and press ${kbd("Return")}:`;
const BROWSER_SIGN_IN: Step = { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}.` };
const NOT_FOUND = (cmd: string) => `If Terminal says ${c(`${cmd}: command not found`)}, install it first.`;

// Antigravity's app, CLI and IDE share one MCP config and one sign-in, so
// all three pages add Harvia with the same command.
const AGY_NOTES = [
  `The first step uses the Antigravity CLI (${c("agy")}). If Terminal says ${c("agy: command not found")}, install it from the ${ext("https://antigravity.google/docs", "Antigravity install guide")}.`,
];
const AGY_ADD: Step = { html: PASTE, code: `agy mcp add harvia ${SERVER_URL}`, result: `Added MCP server "harvia" (http)` };
const AGY_CLI_SIGN_IN: Step[] = [
  { html: `Start the Antigravity CLI: type ${c("agy")} and press ${kbd("Return")}.` },
  { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")}, then ${b("Authenticate")}.` },
  BROWSER_SIGN_IN,
  { html: `Copy the code shown on the ${b("Google Antigravity")} page, paste it into the terminal and press ${kbd("Return")}.` },
];
const AGY_DISCONNECT = `Open Terminal, paste this command and press Return. It removes Harvia from the Antigravity app, CLI and IDE:${CODE("agy mcp remove harvia")}`;

/** Alphabetical within each group, except that the catch-all comes last. */
export const CLIENTS: Client[] = [
  {
    id: "antigravity-app",
    name: "Antigravity App",
    group: "dev",
    where: "Desktop app",
    intro: `Add Harvia to the Antigravity app and sign in with MyHarvia.`,
    notes: AGY_NOTES,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
      { html: `Open the Antigravity app and click ${b("Customizations")} in the left sidebar.` },
      { html: `Open ${b("Installed")} → ${b("MCP Servers")} and click ${b("Authenticate")} next to ${b("harvia")}.` },
      BROWSER_SIGN_IN,
      { html: `Copy the code shown on the ${b("Google Antigravity")} page.` },
      { html: `Back in the Antigravity app, paste it into the ${b("Paste code")} field and click ${b("Submit")}.` },
    ],
    usage: `Ask the agent:`,
    check: `in ${b("Customizations")} → ${b("Installed")} → ${b("MCP Servers")}, harvia shows its tools as enabled.`,
    troubleshooting: [
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code and paste it into the ${b("Paste code")} field in the Antigravity app, then click ${b("Submit")}.` },
      { q: `harvia shows as not signed in`, a: `Open ${b("Customizations")} → ${b("Installed")} → ${b("MCP Servers")}, click ${b("Authenticate")} next to harvia and sign in again.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "antigravity-cli",
    name: "Antigravity CLI",
    group: "dev",
    where: "CLI",
    intro: `Add Harvia to the Antigravity CLI and sign in with MyHarvia.`,
    notes: AGY_NOTES,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
      ...AGY_CLI_SIGN_IN,
    ],
    usage: `Ask the agent:`,
    check: `in the Antigravity CLI, type ${c("/mcp")}. harvia shows as connected. It can say ${b("initializing")} for about a minute. If it stays that way, quit ${c("agy")} and start it again.`,
    troubleshooting: [
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code, paste it into the terminal and press Return.` },
      { q: `harvia shows as not signed in`, a: `In the Antigravity CLI, type ${c("/mcp")}, choose ${b("harvia")} → ${b("Authenticate")} and sign in again.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "antigravity-ide",
    name: "Antigravity IDE",
    group: "dev",
    where: "IDE",
    intro: `Add Harvia to the Antigravity IDE and sign in with MyHarvia.`,
    notes: AGY_NOTES,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
    ],
    signIn: {
      intro: `The IDE uses the same sign-in as the Antigravity app and CLI. If you've already signed in there, you're done: just ask the agent. Otherwise, sign in once from Terminal:`,
      paths: [
        { title: "Sign in from Terminal", steps: AGY_CLI_SIGN_IN },
      ],
      after: `Then go back to the IDE and start a new conversation with the agent.`,
    },
    usage: `In the IDE, ask the agent:`,
    check: `the agent answers with your saunas. In Terminal, ${c("agy mcp list")} shows harvia as enabled.`,
    troubleshooting: [
      { q: `The agent doesn't use Harvia`, a: `Sign in from Terminal as shown above, then start a new conversation in the IDE.` },
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code, paste it into the terminal and press Return.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "chat",
    where: "Web & mobile",
    intro: `Add Harvia to ChatGPT on the web and sign in with MyHarvia. It then works in the mobile apps too.`,
    notes: [
      `Do this in a web browser on a computer. The mobile app can't add MCP servers.`,
      `Tested with ${b("ChatGPT Business")}. On personal plans, the option may not be available. In a Business workspace, only admins and owners can add servers.`,
      `If your workspace already has ${b("Harvia MCP")} on its tab under ${b("Plugins")}, just install it there and sign in. You don't need to create it.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")} and sign in to ChatGPT.` },
      { html: `Click the ${b("+")} button at the top right, then ${b("Add custom MCP server")}.` },
      { html: `In the ${b("Name")} field, type ${b("Harvia MCP")}.` },
      { html: `Under ${b("Connection")}, keep ${b("Server URL")} selected and paste this URL into the URL field:`, code: SERVER_URL },
      { html: `Leave ${b("Authentication")} on ${b("OAuth")} and don't change the OAuth advanced settings.` },
      { html: `Tick ${b("I understand and want to continue")}, then click ${b("Create as a plugin")}.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}. Harvia MCP then shows as connected under ${b("Plugins")}.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia MCP")}. Then ask:`,
    troubleshooting: [
      { q: `I don't see "Add custom MCP server"`, a: `Your plan or workspace doesn't allow custom MCP servers. In a Business workspace, ask an admin or owner to add Harvia.` },
      { q: `It says the name is already taken`, a: `Your workspace already has Harvia. Install it from your workspace's tab under ${b("Plugins")} instead.` },
      { q: `ChatGPT doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia MCP")} before your question.` },
    ],
    disconnect: `Open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")}, select ${b("Harvia MCP")}, open the ${b("⋯")} menu and choose ${b("Disconnect")}.`,
  },
  {
    id: "claude",
    name: "Claude",
    group: "chat",
    where: "Web, desktop & mobile",
    intro: `Add Harvia as a connector on claude.ai and sign in with MyHarvia. It then works in the desktop and mobile apps too.`,
    notes: [
      `${b("Free plan:")} one custom connector at a time.`,
      `${b("Team or Enterprise:")} only an owner can add custom connectors. Members then just click ${b("Connect")} next to Harvia.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://claude.ai/plugins", "claude.ai/plugins")} and sign in to Claude. You'll see the ${b("Plugins")} page.` },
      { html: `Click ${b("Add")} at the top right, then ${b("Add custom connector")}. If it's greyed out, ask your organization's owner to add Harvia.` },
      { html: `Give it the name ${b("Harvia")}, paste this URL into the server URL field, and add it:`, code: SERVER_URL },
      { html: `${SIGN_IN} on the Harvia page that opens. If it doesn't open, click ${b("Connect")} next to Harvia. Harvia then shows as connected.` },
    ],
    usage: `Start a new chat and ask:`,
    troubleshooting: [
      { q: `Claude doesn't use Harvia`, a: `Click ${b("+")} below the message box, open ${b("Connectors")} and switch ${b("Harvia")} on.` },
      { q: `It asks me to connect again`, a: `Your sign-in has expired. Open ${ext("https://claude.ai/plugins", "claude.ai/plugins")}, select ${b("Harvia")} and click ${b("Connect")}.` },
      { q: `I can't add another connector`, a: `The Free plan allows one custom connector. Remove the other one first, or upgrade.` },
    ],
    disconnect: `Open ${ext("https://claude.ai/plugins", "claude.ai/plugins")}, select ${b("Harvia")}, open the ${b("⋯")} menu and choose ${b("Remove")}.`,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    group: "dev",
    where: "CLI",
    intro: `Add Harvia to Claude Code for all your projects and sign in with MyHarvia.`,
    notes: [
      `Install Claude Code first: ${ext("https://code.claude.com/docs/en/setup", "Claude Code install guide")}. ${NOT_FOUND("claude")}`,
      `Claude Code needs a paid Claude plan (Pro, Max, Team or Enterprise) or a Claude Console account. The free plan doesn't include it.`,
    ],
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `claude mcp add --transport http --scope user harvia ${SERVER_URL}`, result: `Added HTTP MCP server harvia with URL: ${SERVER_URL} to user config` },
      { html: `Start Claude Code: type ${c("claude")} and press ${kbd("Return")}.` },
      { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")}, then ${b("Authenticate")}.` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    check: `In Claude Code, type ${c("/mcp")}. harvia shows as connected.`,
    troubleshooting: [
      { q: `harvia says it needs authentication`, a: `In Claude Code, type ${c("/mcp")}, choose ${b("harvia")} and click ${b("Authenticate")}.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("claude mcp remove --scope user harvia")}`,
  },
  {
    id: "codex",
    name: "Codex",
    group: "dev",
    where: "CLI",
    intro: `Add Harvia to Codex and sign in with MyHarvia.`,
    notes: [
      `Install Codex first: ${ext("https://learn.chatgpt.com/docs/codex/cli", "Codex CLI install guide")}. ${NOT_FOUND("codex")}`,
      `You sign in to Codex with your ChatGPT account.`,
    ],
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `codex mcp add harvia --url ${SERVER_URL}`, result: `Added global MCP server 'harvia'.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}. The terminal then shows ${c("Successfully logged in to MCP server 'harvia'.")}` },
    ],
    usage: `Start Codex (type ${c("codex")} and press ${kbd("Return")}) and ask:`,
    check: `In Terminal, run ${c("codex mcp list")}. harvia is in the list.`,
    troubleshooting: [
      { q: `The browser didn't open`, a: `Start the sign-in yourself. Paste this into the terminal and press Return:${CODE("codex mcp login harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("codex mcp remove harvia")}`,
  },
  {
    id: "gemini",
    name: "Gemini",
    group: "chat",
    where: "Web & mobile",
    intro: `Add Harvia to Gemini on the web and sign in with MyHarvia. It then works in the mobile app too.`,
    notes: [
      `Do this in a web browser on a computer.`,
      `Needs a ${b("personal Google account")}. Work and school accounts can't add custom apps. Google may also limit this by country and age.`,
    ],
    steps: [
      { html: `In your browser, open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and sign in with your Google account. You'll see the ${b("Connectors")} page.` },
      { html: `Click ${b("Create custom app")}.` },
      { html: `If the form asks for a name, type ${b("Harvia")}. Paste this URL into the MCP server URL field and continue:`, code: SERVER_URL },
      { html: `Click ${b("Connect")}. ${SIGN_IN} on the Harvia page that opens. Harvia then shows as connected on the ${b("Connectors")} page.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    troubleshooting: [
      { q: `I don't see "Create custom app"`, a: `You're signed in with a work or school account, or custom apps aren't available for your account yet. Try a personal Google account.` },
      { q: `Gemini doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
    ],
    disconnect: `Open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and select Harvia. Click ${b("Disconnect")} to sign out. To remove it completely, open the ${b("⋯")} ${b("More options")} menu, choose ${b("Delete")} and confirm with ${b("Remove")}.`,
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    group: "dev",
    where: "CLI",
    intro: `Add Harvia to Gemini CLI for all your folders and sign in with MyHarvia.`,
    notes: [
      `Install Gemini CLI first: ${ext("https://geminicli.com/docs/get-started/installation/", "Gemini CLI install guide")}. ${NOT_FOUND("gemini")}`,
      `Google has moved free and Google One accounts from Gemini CLI to Antigravity CLI. If that's you, follow the ${LINK("antigravity-cli", "Antigravity CLI")} guide instead.`,
    ],
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `gemini mcp add --scope user --transport http harvia ${SERVER_URL}`, result: `MCP server "harvia" added to user settings. (http)` },
      { html: `Start Gemini CLI: type ${c("gemini")} and press ${kbd("Return")}.` },
      { html: `Type this and press ${kbd("Return")}:`, code: `/mcp auth harvia` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    check: `In Gemini CLI, type ${c("/mcp")}. harvia shows as connected.`,
    troubleshooting: [
      { q: `harvia is disconnected or unauthorized`, a: `In Gemini CLI, type this and press Return to sign in again:${CODE("/mcp auth harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("gemini mcp remove --scope user harvia")}`,
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    group: "dev",
    where: "CLI",
    intro: `Add Harvia to GitHub Copilot CLI and sign in with MyHarvia.`,
    notes: [
      `Install Copilot CLI first: ${ext("https://docs.github.com/en/copilot/how-tos/copilot-cli/install-copilot-cli", "Copilot CLI install guide")}. ${NOT_FOUND("copilot")}`,
      `It needs an active GitHub Copilot subscription.`,
    ],
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `copilot mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Copilot CLI: type ${c("copilot")} and press ${kbd("Return")}.` },
      { html: `Type ${c("/mcp")} and press ${kbd("Return")}. Choose ${b("harvia")} and follow the prompt to sign in.` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    check: `In Copilot CLI, type ${c("/mcp")}. harvia shows as connected.`,
    troubleshooting: [
      { q: `harvia asks me to sign in again`, a: `In Copilot CLI, type ${c("/mcp")}, choose ${b("harvia")} and sign in again.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("copilot mcp remove harvia")}`,
  },
  {
    id: "other",
    name: "Other apps",
    group: "dev",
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

/** Shown under Usage on every app page. */
export const FIRST_USE = `The first time the AI uses Harvia, it asks for permission. Choose ${b("Allow")} (or ${b("Always allow")}).`;

/** Added to every app page's Troubleshooting. */
export const COMMON_TROUBLE: QA[] = [
  { q: `Sign-in fails`, a: `Check your MyHarvia email and password: the same ones as in the MyHarvia app. You can reset the password in the MyHarvia app.` },
  { q: `The AI says it can't find any saunas`, a: `Your sauna must be in the MyHarvia account you signed in with. Check that you see it in the MyHarvia app.` },
];

/** Shown next to every prompt that starts the sauna. */
export const SAFETY = `Only start your sauna remotely when it's safe: make sure nothing is on or near the heater. Follow the safety instructions for your heater.`;

// --------------------------------------------------------------------- FAQ

export interface FaqItem {
  /** Anchor: /setup#faq-<id>. App pages link to some of these. */
  id: string;
  q: string;
  a: string;
}

export const PROMPTS = ["List my saunas", "Is my sauna warm?", "Show yesterday's sauna sessions", "Start my sauna"];

/** Shown as an accordion on the overview page, in this order. Keep it short;
 *  app-specific fixes live on each app page. */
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
      <div class="prompts">{{prompts}}</div>
      <p class="safety">${SAFETY}</p>`,
  },
  {
    id: "free",
    q: "Is it free?",
    a: `<p>Yes. The Harvia MCP server costs nothing; you only need a MyHarvia account. Some AI apps limit custom connectors on their free plans. Check the notes on your app's page.</p>`,
  },
  {
    id: "account",
    q: "Which account and saunas work?",
    a: `<p>Sign in with your MyHarvia account: the same email and password as in the MyHarvia app. You can reset a forgotten password in the MyHarvia app or the Harvia Web Portal.</p>
      <p>It works with the saunas you see in the MyHarvia app, for example Fenix control units and SaunaSensor. Your sauna must already be added to that account.</p>`,
  },
  {
    id: "phone",
    q: "Can I use it on my phone?",
    a: `<p>Yes. Do the one-time setup in a web browser (ChatGPT and Gemini need a computer for it). After that, Harvia works in the Claude, ChatGPT and Gemini mobile apps with the same account.</p>`,
  },
  {
    id: "sign-in-length",
    q: "How long does the sign-in last?",
    a: `<p>About 30 days. After that, your AI app asks you to sign in to MyHarvia again.</p>`,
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
