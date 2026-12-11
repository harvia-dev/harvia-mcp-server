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
  /** Where it runs, shown under the page heading. */
  where: string;
  intro: string;
  steps: Step[];
  /** Separate sign-in section, for apps whose sign-in differs by surface. */
  signIn?: { intro: string; paths: SignInPath[]; after?: string };
  /** Sentence before the example prompt. */
  usage?: string;
  /** How this app asks before Harvia acts. Shown under Usage. */
  permission?: string;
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
/** Troubleshooting entry for a CLI that isn't installed yet. */
const NOT_FOUND = (cmd: string, url: string, guide: string, extra = ""): QA => ({
  q: `Terminal says ${c(`${cmd}: command not found`)}`,
  a: `Install it from the ${ext(url, guide)}, then open a new Terminal window and try again.${extra ? ` ${extra}` : ""}`,
});


// Antigravity's CLI and IDE share one MCP config and one sign-in store
// (antigravity.google/docs/cli/mcp), and the app lists servers added with agy.
const AGY_NOT_FOUND = NOT_FOUND("agy", "https://antigravity.google/docs/getting-started", "Antigravity install guide");
const AGY_ADD: Step = { html: PASTE, code: `agy mcp add harvia ${SERVER_URL}`, result: `Added MCP server "harvia" (http)` };
const AGY_CLI_SIGN_IN: Step[] = [
  { html: `Start the Antigravity CLI: type ${c("agy")} and press ${kbd("Return")}.` },
  { html: `Type ${c("/mcp")} and press ${kbd("Return")}. In the ${b("MCP Manager")}, choose ${b("harvia")} and press ${kbd("Return")}, then choose ${b("Authenticate")}.` },
  BROWSER_SIGN_IN,
  { html: `The browser then shows an authorization code. Copy it, paste it into the terminal and press ${kbd("Return")}.` },
];
const AGY_DISCONNECT = `Open Terminal, paste this command and press Return:${CODE("agy mcp remove harvia")}`;

/** Pages are shown alphabetically (see ORDERED in setup.ts), "Other apps" last. */
export const CLIENTS: Client[] = [
  {
    id: "antigravity-app",
    name: "Antigravity App",
    where: "Desktop app",
    intro: `Add Harvia to the Antigravity app and sign in with MyHarvia.`,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
      { html: `Open the Antigravity app and click ${b("Customizations")} in the left sidebar.` },
      { html: `Open ${b("Installed")} → ${b("MCP Servers")} and click ${b("Authenticate")} next to ${b("harvia")}.` },
      BROWSER_SIGN_IN,
      { html: `Copy the authorization code the browser shows.` },
      { html: `Back in the Antigravity app, paste it into the ${b("Enter authorization code")} field and click ${b("Submit")}.` },
    ],
    usage: `Ask the agent:`,
    troubleshooting: [
      AGY_NOT_FOUND,
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code and paste it into the ${b("Enter authorization code")} field in the Antigravity app, then click ${b("Submit")}.` },
      { q: `harvia shows as not signed in`, a: `Open ${b("Customizations")} → ${b("Installed")} → ${b("MCP Servers")}, click ${b("Authenticate")} next to harvia and sign in again.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "antigravity-cli",
    name: "Antigravity CLI",
    where: "CLI",
    intro: `Add Harvia to the Antigravity CLI and sign in with MyHarvia.`,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
      ...AGY_CLI_SIGN_IN,
    ],
    usage: `Ask the agent:`,
    check: `in the Antigravity CLI, type ${c("/mcp")}. harvia shows ✓ (connected). Right after ${c("agy")} starts, it shows ${c("initializing...")} until the connection is up.`,
    troubleshooting: [
      AGY_NOT_FOUND,
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code, paste it into the terminal and press Return.` },
      { q: `harvia shows ${c("[Auth Needed]")}`, a: `In the Antigravity CLI, type ${c("/mcp")}, choose ${b("harvia")} → ${b("Authenticate")} and sign in again.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "antigravity-ide",
    name: "Antigravity IDE",
    where: "IDE",
    intro: `Add Harvia to the Antigravity IDE and sign in with MyHarvia.`,
    steps: [
      OPEN_TERMINAL,
      AGY_ADD,
    ],
    signIn: {
      intro: `The IDE shares its MCP servers and sign-in with the Antigravity CLI. If you've already signed in to harvia in the CLI, you're done: just ask the agent. Otherwise, sign in once from Terminal:`,
      paths: [
        { title: "Sign in from Terminal", steps: AGY_CLI_SIGN_IN },
      ],
      after: `Then go back to the IDE and start a new conversation with the agent.`,
    },
    usage: `In the IDE, ask the agent:`,
    check: `the agent answers with your saunas. In Terminal, ${c("agy mcp list")} lists harvia.`,
    troubleshooting: [
      AGY_NOT_FOUND,
      { q: `The agent doesn't use Harvia`, a: `Sign in from Terminal as shown above, then start a new conversation in the IDE.` },
      { q: `The browser page shows a code, and nothing else happens`, a: `That's expected. Copy the code, paste it into the terminal and press Return.` },
    ],
    disconnect: AGY_DISCONNECT,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    where: "Web",
    intro: `Add Harvia to ChatGPT on the web and sign in with MyHarvia.`,
    steps: [
      { html: `In your browser, open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")} and sign in to ChatGPT.` },
      { html: `Click ${b("Add")} at the top right, then ${b("Add custom MCP server")}.` },
      { html: `In the ${b("Name")} field, type ${b("Harvia MCP")}.` },
      { html: `Under ${b("Connection")}, keep ${b("Server URL")} selected and paste this URL into the URL field:`, code: SERVER_URL },
      { html: `Leave ${b("Authentication")} on ${b("OAuth")} and don't change the OAuth advanced settings.` },
      { html: `Tick ${b("I understand and want to continue")}, then click ${b("Create as a plugin")}.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}. Harvia MCP then shows as connected under ${b("Plugins")}.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia MCP")}. Then ask:`,
    permission: `ChatGPT asks you to approve before Harvia starts or changes anything on your sauna. You can approve for the rest of the conversation.`,
    troubleshooting: [
      { q: `I don't see "Add custom MCP server"`, a: `Custom MCP servers are part of ${b("ChatGPT Business")}, ${b("Enterprise")} and ${b("Edu")}. In a workspace, admins and owners add them, and members can when an admin gives them permission. Ask your admin to add Harvia.` },
      { q: `Harvia MCP is already in my workspace`, a: `Install it from your workspace's tab under ${b("Plugins")} and sign in. You don't need to create it.` },
      { q: `ChatGPT doesn't use Harvia`, a: `Choose ${b("Harvia MCP")} in each message: type ${b("@")} and pick it, or click ${b("+")} and pick it from the menu.` },
      { q: `Can I set this up on my phone?`, a: `No. Custom MCP servers are added on the web, at ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")}.` },
    ],
    disconnect: `Open ${ext("https://chatgpt.com/plugins", "chatgpt.com/plugins")}, find ${b("Harvia MCP")}, open its ${b("⋯")} menu and choose ${b("Uninstall")}.`,
  },
  {
    id: "claude",
    name: "Claude",
    where: "Web, desktop & mobile",
    intro: `Add Harvia as a connector on claude.ai and sign in with MyHarvia. It then works in the desktop and mobile apps too.`,
    steps: [
      { html: `In your browser, open ${ext("https://claude.ai/plugins", "claude.ai/plugins")} and sign in to Claude. You'll see the ${b("Plugins")} page.` },
      { html: `Click ${b("Add")} at the top right, then ${b("Add custom connector")}.` },
      { html: `Paste this URL into the server URL field and click ${b("Continue")}:`, code: SERVER_URL },
      { html: `Keep the name Claude fills in, or type ${b("Harvia")}. Under ${b("Sign-in method")}, choose ${b("OAuth")} and click ${b("Add")}.` },
      { html: `${SIGN_IN} on the Harvia page that opens. If it doesn't open, click ${b("Connect")} next to Harvia. Harvia then shows as connected.` },
    ],
    usage: `Start a new chat and ask:`,
    permission: `When Claude asks to use Harvia, choose ${b("Allow once")} or ${b("Always allow")}.`,
    troubleshooting: [
      { q: `Claude doesn't use Harvia`, a: `Click ${b("+")} in the lower left of the message box, point to ${b("Connectors")} and switch ${b("Harvia")} on.` },
      { q: `It asks me to connect again`, a: `Your sign-in has expired. Open ${ext("https://claude.ai/plugins", "claude.ai/plugins")}, select ${b("Harvia")} and click ${b("Connect")}.` },
      { q: `I can't add another connector`, a: `The Free plan allows one custom connector. Remove the other one first, or upgrade.` },
      { q: `${b("Add custom connector")} is greyed out`, a: `On Team and Enterprise plans, owners add custom connectors for the whole organization. Ask an owner to add Harvia. You then find it on the ${b("Connectors")} tab and click ${b("Connect")}.` },
    ],
    disconnect: `Open ${ext("https://claude.ai/plugins", "claude.ai/plugins")}, open the ${b("⋯")} menu next to ${b("Harvia")} and choose ${b("Remove")}.`,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    where: "CLI",
    intro: `Add Harvia to Claude Code for all your projects and sign in with MyHarvia.`,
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
      NOT_FOUND("claude", "https://code.claude.com/docs/en/setup", "Claude Code install guide"),
      { q: `Which plan do I need?`, a: `A Claude Pro, Max, Ultra, Team or Enterprise plan, or a Claude Console account. The Free plan doesn't include Claude Code.` },
      { q: `harvia says it needs authentication`, a: `In Claude Code, type ${c("/mcp")}, choose ${b("harvia")} and click ${b("Authenticate")}.` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("claude mcp remove --scope user harvia")}`,
  },
  {
    id: "codex",
    name: "Codex",
    where: "CLI",
    intro: `Add Harvia to Codex and sign in with MyHarvia.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `codex mcp add harvia --url ${SERVER_URL}`, result: `Added global MCP server 'harvia'.` },
      { html: `Your browser opens a Harvia sign-in page. ${SIGN_IN}. The terminal then shows ${c("Successfully logged in to MCP server 'harvia'.")}` },
    ],
    usage: `Start Codex (type ${c("codex")} and press ${kbd("Return")}) and ask:`,
    check: `In Terminal, run ${c("codex mcp list")}. harvia is in the list.`,
    troubleshooting: [
      NOT_FOUND("codex", "https://learn.chatgpt.com/docs/codex/cli", "Codex CLI install guide"),
      { q: `Which account do I need?`, a: `Sign in to Codex with your ChatGPT account (Codex is included in every ChatGPT plan, Free too) or with an OpenAI API key.` },
      { q: `The browser didn't open`, a: `Start the sign-in yourself. Paste this into the terminal and press Return:${CODE("codex mcp login harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("codex mcp remove harvia")}`,
  },
  {
    id: "gemini",
    name: "Gemini",
    where: "Web & mobile",
    intro: `Add Harvia to Gemini on the web and sign in with MyHarvia. It then works in the mobile app too.`,
    steps: [
      { html: `In your browser, open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and sign in with your Google account. You'll see the ${b("Connectors")} page.` },
      { html: `Click ${b("Create custom app")}.` },
      { html: `In ${b("Connect to an MCP server")}, paste this URL into the ${b("MCP server URL")} field and click ${b("Next")}:`, code: SERVER_URL },
      { html: `Follow the steps on screen. ${SIGN_IN} on the Harvia page that opens. Harvia then shows under ${b("Installed")} on the ${b("Connectors")} page.` },
    ],
    usage: `Start a new chat, type ${b("@")} and choose ${b("Harvia")}. Then ask:`,
    troubleshooting: [
      { q: `I don't see "Create custom app"`, a: `Google's requirements for custom apps: a ${b("personal Google account")} (work and school accounts can't add them), age 18 or over, the United States, English, and Gemini Apps history turned on.` },
      { q: `Gemini doesn't use Harvia`, a: `Type ${b("@")} and choose ${b("Harvia")} before your question.` },
      { q: `Can I set this up on my phone?`, a: `No. Add Harvia once in a web browser. It then works in the Gemini mobile app too.` },
    ],
    disconnect: `Open ${ext("https://gemini.google.com/customize/connectors", "gemini.google.com/customize/connectors")} and select Harvia. Click ${b("Disconnect")} to sign out. To remove it completely, open the ${b("⋯")} ${b("More options")} menu, choose ${b("Delete")} and confirm with ${b("Remove")}.`,
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    where: "CLI",
    intro: `Add Harvia to Gemini CLI for all your folders and sign in with MyHarvia.`,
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
      NOT_FOUND("gemini", "https://geminicli.com/docs/get-started/installation/", "Gemini CLI install guide"),
      { q: `Which account do I need?`, a: `Gemini CLI works with a Gemini Code Assist Standard or Enterprise licence or a paid Gemini API key. Since June 18, 2026, free, Google One, Google AI Pro and Ultra accounts use Antigravity CLI instead: follow the ${LINK("antigravity-cli", "Antigravity CLI")} guide.` },
      { q: `harvia is disconnected or unauthorized`, a: `In Gemini CLI, type this and press Return to sign in again:${CODE("/mcp auth harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("gemini mcp remove --scope user harvia")}`,
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    where: "CLI",
    intro: `Add Harvia to GitHub Copilot CLI and sign in with MyHarvia.`,
    steps: [
      OPEN_TERMINAL,
      { html: PASTE, code: `copilot mcp add --transport http harvia ${SERVER_URL}` },
      { html: `Start Copilot CLI: type ${c("copilot")} and press ${kbd("Return")}.` },
      { html: `Type this and press ${kbd("Return")}:`, code: `/mcp auth harvia` },
      BROWSER_SIGN_IN,
    ],
    usage: `Ask:`,
    check: `In Copilot CLI, type ${c("/mcp")}. harvia is in the list and no longer shows ${c("needs-auth")}.`,
    troubleshooting: [
      NOT_FOUND("copilot", "https://docs.github.com/en/copilot/how-tos/copilot-cli/install-copilot-cli", "Copilot CLI install guide"),
      { q: `Which plan do I need?`, a: `An active GitHub Copilot subscription. If your organization manages Copilot, an admin must enable Copilot CLI.` },
      { q: `harvia shows ${c("needs-auth")}`, a: `In Copilot CLI, type this and press Return to sign in again:${CODE("/mcp auth harvia")}` },
    ],
    disconnect: `Open Terminal, paste this command and press Return:${CODE("copilot mcp remove harvia")}`,
  },
  {
    id: "other",
    name: "Other apps",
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
        <li>${b("Control")} the sauna: start or stop it, and switch lights, fan and other features. ChatGPT asks you to approve each command; other apps follow their own permission settings.</li>
      </ul>
      <p>Try one of these. Tap to copy:</p>
      <div class="prompts">{{prompts}}</div>
      <p class="safety">${SAFETY}</p>`,
  },
  {
    id: "free",
    q: "Is it free?",
    a: `<p>Yes. The Harvia MCP server costs nothing; you only need a MyHarvia account. Your AI app's own plan rules still apply: for example, Claude's Free plan allows one custom connector, and in ChatGPT custom MCP servers need Business, Enterprise or Edu.</p>`,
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
    a: `<p>Yes, in the Claude and Gemini mobile apps. Do the one-time setup in a web browser; after that, Harvia works in the app with the same account. In ChatGPT, use Harvia on the web or in the desktop app.</p>`,
  },
  {
    id: "sign-in-length",
    q: "How long does the sign-in last?",
    a: `<p>30 days. After that, your AI app asks you to sign in to MyHarvia again.</p>`,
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
