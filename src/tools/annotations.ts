import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

// MCP tool annotations (spec 2025-03-26+). Clients such as ChatGPT use them
// to decide when to ask the user before calling a tool.

/** Reads data from Harvia's cloud; changes nothing. */
export const READ_ONLY: ToolAnnotations = { readOnlyHint: true, openWorldHint: false };

/** Changes a physical device's state (start/stop, settings). Nothing is
 *  deleted, repeating it is not guaranteed to be harmless, and the effect
 *  happens outside the conversation, on the sauna itself. */
export const DEVICE_ACTION: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
};
