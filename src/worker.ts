/// <reference types="@cloudflare/workers-types" />

// Entry point for the Cloudflare Worker. Routes every incoming HTTP request to
// the appropriate handler based on pathname.

import { Env } from "./types.js";
import { corsHeaders, jsonResponse } from "./utils.js";
import { STYLESHEET } from "./styles.js";
import { handleOAuthMetadata, handleProtectedResourceMetadata, handleClientRegistration, handleAuthorize, handleLogin, handleToken } from "./oauth.js";
import { handleMcp } from "./mcp.js";
import { handleSetupPage, handleSetupSubmit, handleSetupDoc } from "./pages/setup.js";
import { handleRevoke, handleRevokeAll, handleRevokePage, handleRevokeSignIn } from "./pages/revoke.js";

/** Cloudflare Worker default export — the sole HTTP router for this service. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    // Revoking old personal URLs (no longer issued, existing ones still work).
    if (pathname === "/setup/revoke") {
      if (request.method === "GET") return handleRevokePage(request, env);
      if (request.method === "POST") return handleRevokeSignIn(request, env);
      return new Response("Method Not Allowed", { status: 405 });
    }

    // Setup guide pages: /setup/<app>.
    if (pathname.startsWith("/setup/")) {
      return request.method === "GET"
        ? handleSetupDoc(request, pathname.slice("/setup/".length))
        : new Response("Method Not Allowed", { status: 405 });
    }

    switch (pathname) {
      // Shared stylesheet for the HTML pages. Purely presentational.
      case "/styles.css":
        return new Response(STYLESHEET, {
          headers: {
            "Content-Type": "text/css;charset=UTF-8",
            "Cache-Control": "public, max-age=600",
          },
        });

      case "/.well-known/oauth-protected-resource":
        return handleProtectedResourceMetadata(request);

      case "/.well-known/oauth-authorization-server":
        return handleOAuthMetadata(request);

      case "/setup":
        if (request.method === "GET") return handleSetupPage(request);
        if (request.method === "POST") return handleSetupSubmit(request);
        return new Response("Method Not Allowed", { status: 405 });

      case "/revoke":
        return request.method === "POST"
          ? handleRevoke(request, env)
          : new Response("Method Not Allowed", { status: 405 });

      case "/revoke-all":
        return request.method === "POST"
          ? handleRevokeAll(request, env)
          : new Response("Method Not Allowed", { status: 405 });

      case "/register":
        return request.method === "POST"
          ? handleClientRegistration(request, env)
          : new Response("Method Not Allowed", { status: 405 });

      case "/authorize":
        return handleAuthorize(request, env);

      case "/login":
        return request.method === "POST"
          ? handleLogin(request, env)
          : new Response("Method Not Allowed", { status: 405 });

      case "/token":
        return request.method === "POST"
          ? handleToken(request, env)
          : new Response("Method Not Allowed", { status: 405 });

      case "/mcp":
        if (request.method === "POST") return handleMcp(request, env);
        if (request.method === "GET") {
          // A client asking for an SSE stream must get a stream or 405 (MCP
          // streamable HTTP). We have no server-initiated messages, so 405.
          if ((request.headers.get("Accept") ?? "").includes("text/event-stream")) {
            return new Response("Method Not Allowed", {
              status: 405,
              headers: { ...corsHeaders(), Allow: "POST" },
            });
          }
          return jsonResponse({ name: "harvia-mcp-server", version: "0.1.0" });
        }
        return new Response("Method Not Allowed", { status: 405 });

      default:
        return new Response("Not Found", { status: 404 });
    }
  },
};
