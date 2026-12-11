#!/usr/bin/env node
// Emits Cursor install deeplinks for the Browserless MCP server.
// These back the manual-install fallback only; the Marketplace listing is the
// primary install path.
// Run: node scripts/build-deeplinks.mjs
//
// The HTTPS install link is used in docs/install-cursor.md.
// Re-run when the server URL or default config changes.

const SERVER_URL = "https://mcp.browserless.io/mcp";
const NAME = "browserless";

const bearerCfg = {
  type: "http",
  url: SERVER_URL,
  headers: { Authorization: "Bearer YOUR_BROWSERLESS_TOKEN" },
};

const configJson = JSON.stringify(bearerCfg);
const configBytes = Buffer.from(configJson);
const configBase64Url = configBytes.toString("base64url");

const installUrl = new URL("https://cursor.com/install-mcp");
installUrl.searchParams.set("name", NAME);
installUrl.searchParams.set("config", configBytes.toString("base64"));

console.log(`\n# Bearer (paste token)`);
console.log(`config (json): ${configJson}`);
console.log(`config (base64url): ${configBase64Url}`);
console.log(`deeplink: cursor://anysphere.cursor-deeplink/mcp/install?name=${NAME}&config=${configBase64Url}`);
console.log(`install link: ${installUrl.href}`);
