# Sources for the setup docs

Where each claim on harvialabs.com/docs comes from, so it can be re-checked.
Checked 2026-12-10. "Live" means seen in the product's UI that day (the
ChatGPT and Claude checks were in the Finnish UI; English labels come from the
docs or earlier English-UI setups).

## ChatGPT
| Claim | Source |
|---|---|
| Plugins page at chatgpt.com/plugins; **Add** → **Add custom MCP server** → Connection → "I understand and want to continue" → **Create as a plugin** | Live; https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt |
| Custom MCP servers: Business, Enterprise and Edu, web only; not added from mobile | same article (FAQ: "No - web only") |
| Admins and owners add them; members can when an admin allows it | same article; https://help.openai.com/en/articles/11509118-admin-controls-security-and-compliance-for-plugins-and-apps |
| Pick the app with **@** or the **+** menu, per message | Live (both); https://help.openai.com/en/articles/11487775-connectors-in-chatgpt |
| Write actions need approval; approval can last for the conversation | https://developers.openai.com/api/docs/guides/developer-mode |
| Disconnect: ⋯ menu next to the plugin → **Uninstall** | Live (Finnish "Poista asennus"); Settings › Plugins per 11487775 |
| Plugins on web and desktop (no mobile claim) | https://help.openai.com/en/articles/6825453-chatgpt-release-notes (Jul 9, 2026) |

## Claude
| Claim | Source |
|---|---|
| claude.ai/plugins → **Add** → **Add custom connector** | Live |
| Form: URL → **Continue** → name → **Sign-in method** OAuth → **Add** | https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp |
| Free plan: one custom connector | same article |
| Team/Enterprise: owners add; members click **Connect**; greyed out for members | same article; live (greyed out on an org member account) |
| **+** lower left → **Connectors** → toggle | https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities |
| ⋯ → **Remove** | same article |
| Works in desktop and mobile apps after web setup | same article |
| **Allow once** / **Always allow** | 11175166; https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork |

## Claude Code
| Claim | Source |
|---|---|
| `claude mcp add --transport http --scope user …`, `/mcp` → **Authenticate**, `claude mcp remove` | https://code.claude.com/docs/en/mcp, https://code.claude.com/docs/en/mcp-quickstart; add output seen locally |
| Pro, Max, Ultra, Team, Enterprise or Console; not Free | https://code.claude.com/docs/en/setup |

## Codex
| Claim | Source |
|---|---|
| `codex mcp add … --url`, `codex mcp login`, `codex mcp list`, `codex mcp remove` | https://learn.chatgpt.com/docs/developer-commands?surface=cli, https://learn.chatgpt.com/docs/extend/mcp?surface=cli; add output seen locally |
| Sign in with ChatGPT (all plans incl. Free) or API key | https://learn.chatgpt.com/docs/auth, https://learn.chatgpt.com/docs/pricing |
| Install guide | https://learn.chatgpt.com/docs/codex/cli |

## Gemini
| Claim | Source |
|---|---|
| gemini.google.com/customize/connectors → **Create custom app** → "Connect to an MCP server" → **MCP server URL** → **Next** | Live |
| Personal account, 18+, US, English, history on | https://support.google.com/gemini/answer/17209137 |
| **@** to use the app; setup on web, works in mobile app | same article |
| Installed app page: **Disconnect** and ⋯ menu | Live |

## Gemini CLI
| Claim | Source |
|---|---|
| `gemini mcp add --scope user --transport http`, `/mcp auth`, `/mcp`, `gemini mcp remove` | https://geminicli.com/docs/tools/mcp-server/; add output seen locally |
| Free, Google One, AI Pro/Ultra moved to Antigravity CLI on June 18, 2026 | https://geminicli.com/docs/get-started/installation/, https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/ |

## Antigravity
| Claim | Source |
|---|---|
| `agy mcp add/list/remove`; `/mcp` → MCP Manager → **Authenticate**; paste the code; `initializing...` and ✓ | https://antigravity.google/docs/cli/mcp; add output seen locally |
| App: Customizations → Installed → MCP Servers → **Authenticate** → **Enter authorization code** → **Submit** | https://antigravity.google/docs/mcp |
| CLI and IDE share MCP config and sign-in | https://antigravity.google/docs/cli/mcp |
| Install guide | https://antigravity.google/docs/getting-started |

## GitHub Copilot CLI
| Claim | Source |
|---|---|
| `copilot mcp add --transport http …`, `copilot mcp remove` | https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers |
| `/mcp auth <name>`, `needs-auth` | https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference |
| Active Copilot subscription; org admin must enable it | https://docs.github.com/en/copilot/how-tos/copilot-cli/install-copilot-cli |
