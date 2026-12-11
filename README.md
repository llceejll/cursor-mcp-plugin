# Browserless MCP for Cursor

Headless browser automation for AI agents — scrape, crawl, search, screenshot, and run multi-step research from Cursor.

This repository is the Cursor plugin for the **Browserless MCP server** hosted at [`https://mcp.browserless.io/mcp`](https://mcp.browserless.io/mcp). The server uses the [Model Context Protocol](https://modelcontextprotocol.io) over streamable HTTP. The Marketplace plugin uses OAuth, and manual installs use a Bearer token.

Part of **[Browserless](https://www.browserless.io/?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=top-banner)**: real browsers for AI agents and automation, in our cloud or yours.

[Get a free API key](https://www.browserless.io/signup/email?plan=free&utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=cta-api-key) · [Docs](https://docs.browserless.io/ai-integrations/cursor-plugin?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=cta-docs) · [Install](#install)

---

## Install

### From the Cursor Marketplace (recommended)

1. Open **Cursor Settings → Plugins**.
2. Search for **Browserless**.
3. Click **Install**, then **Authenticate**.
4. Sign in with your Browserless account and approve access.

Or run `/add-plugin browserless` in chat.

Authentication uses OAuth — there is no token to copy, paste, or rotate by hand. Cursor stores the credentials itself; nothing is written into this repository or into `mcp.json`.

No account yet? [Sign up for free](https://www.browserless.io/signup/email?plan=free&utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=install).

### Manual install (fallback)

If you are on a Cursor build older than 3.13 or prefer to manage MCP config yourself, add this to `~/.cursor/mcp.json` (global) or `<project>/.cursor/mcp.json` (per-project), using an API token from [account.browserless.io](https://account.browserless.io/?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=install):

```json
{
  "mcpServers": {
    "browserless": {
      "type": "http",
      "url": "https://mcp.browserless.io/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_BROWSERLESS_TOKEN"
      }
    }
  }
}
```

Restart Cursor, then check **Settings → MCP** — `browserless` should appear with its tools listed.

See [docs/install-cursor.md](docs/install-cursor.md) for deeplink installs, project-scoped config, and troubleshooting, and [docs/auth.md](docs/auth.md) for token management.

---

## Tools

The tables below list the main tools. The hosted server supplies the live tool list, which can vary by account. It also exposes two read-only resources (`browserless://status` and `browserless://api-docs`). See [docs/tools.md](docs/tools.md) for tool parameters.

**Scrape & extract**

| Tool | What it does |
|---|---|
| `browserless_smartscraper` | Fetch a single URL as `markdown`, `html`, `links`, `screenshot`, or `pdf`. Auto-handles JS and anti-bot. |
| `browserless_crawl` | Recursively crawl and scrape every discovered page. Path filters, sitemap modes, depth control. |
| `browserless_map` | Discover all URLs on a site via sitemap + link extraction, ranked by relevance. |
| `browserless_export` | Return a page's native content (HTML/PDF/image), or bundle page + assets as a ZIP. |
| `browserless_function` | Run arbitrary Puppeteer JS in the cloud. Returns `{ data, type }` with real MIME support. |

**Search**

| Tool | What it does |
|---|---|
| `browserless_search` | Web / news / image search, geo-targetable and time-filterable, with optional per-result scraping. |

**Agent**

| Tool | What it does |
|---|---|
| `browserless_agent` | Stateful browser session — snapshot, click, type, evaluate, scroll, wait. Multi-step automation where the model decides what to do next. |
| `browserless_skill` | Load site-specific recipes and in-house skills on demand (shadow DOM, cookie consent, captchas, file transfers, and more). |

**Audit**

| Tool | What it does |
|---|---|
| `browserless_performance` | Lighthouse audit — accessibility, best-practices, performance, PWA, SEO. Supports custom budgets. |

**Account & diagnostics** — all read-only, scoped to the configured token

| Tool | What it does |
|---|---|
| `browserless_account` | Plan, unit balance, billing period, API key names. Never returns token values. |
| `browserless_usage` | Request and unit consumption over a timeframe. |
| `browserless_logs` | Per-request history for diagnosing failures on the Browserless side. |
| `browserless_sessions` | Running browsers, persistent sessions, recorded replays, credential integrations. |
| `browserless_profiles` | Saved logged-in browser states available to replay. Names and counts only, not cookie values. |

---

## What this plugin can access

Browserless drives real browser sessions, so some tools touch authenticated state. Everything below is scoped to the account behind your credentials.

- **The account tools are read-only.** `browserless_account`, `browserless_usage`, `browserless_logs`, `browserless_sessions`, and `browserless_profiles` only read. `browserless_account` does not return API token values, and `browserless_profiles` returns profile names with cookie and origin counts rather than the cookie values themselves.
- **Session replays.** `browserless_sessions` can list recorded sessions and return one as a self-contained playable recording. A replay reflects what happened in that browser session, so treat recordings of authenticated flows the way you would any other session recording.
- **Saved logins.** `browserless_profiles` lists saved logged-in browser states, which other tools can reuse by passing a profile name. `browserless_sessions` can list configured 1Password credential integrations.
- **Assisted sign-in.** `browserless_skill` provides an `autonomous-login` skill the agent loads when a task requires signing in to a site.

Credentials are managed by Browserless and by Cursor's OAuth store. **This plugin declares no credentials, ships none, and stores none** — it contains only the server URL and metadata.

---

## Example prompts

Drop these straight into Cursor chat once installed:

### 1. Scrape a pricing page

> Use the browserless smart scraper to fetch `https://stripe.com/pricing` as markdown, then summarize each plan in one bullet.

### 2. Multi-step research with the agent

> Use the browserless agent to research the top 3 self-hosted vector databases on GitHub. For each, navigate to the repo, snapshot the README, and extract the license, language, and star count. Compare them in a table.

### 3. Map and audit a site

> Use `browserless_map` to discover all URLs on `https://example.com`. Then run `browserless_performance` on the top 5 pages by URL depth and report Lighthouse scores.

More examples in [examples/](examples/).

---

## Why this server?

- **Stateful agent loop** (`browserless_agent`) — one of the few MCP servers that gives an LLM a persistent browser session with snapshot/observe/act primitives, not just one-shot scraping.
- **BrowserQL under the hood** — anti-bot, residential proxy, captcha solving, session replay.
- **Geo-targetable** — country, state and city-level proxying.
- **Built for production** — same backend that powers Browserless's enterprise self-hosted deployments.

---

## Development

<details>
<summary><b>Plugin layout and maintainer checks</b></summary>

The plugin connects to a remote MCP server; installing it in Cursor does not require
local Node.js. The dependency-free maintainer scripts use **Node 26**, selected in
`.nvmrc`. With nvm installed, run `nvm install` and `nvm use` in this repository.
Official Node 26 Linux binaries require `libatomic.so.1` (provided by `libatomic1`
on Debian/Ubuntu). This selection does not change Cursor's runtime or the
hosted server's runtime.

Offline checks (also checked on Node 22 and 24):

```bash
node --check scripts/build-deeplinks.mjs
node --check scripts/verify-mcp.mjs
node scripts/build-deeplinks.mjs
```

No npm install is needed. The connectivity check below contacts the hosted service
and requires a token; adding `--exec` also runs a billable scraping tool.

```
.cursor-plugin/plugin.json   Plugin manifest
mcp.json                     MCP server definition
assets/logo.svg              Marketplace logo
docs/                        Install, auth, and tool reference
examples/                    Worked example prompts
scripts/verify-mcp.mjs       Connectivity and tool-discovery check
scripts/build-deeplinks.mjs  Regenerates the manual-install deeplinks
```

To verify the hosted server from the command line:

```bash
BROWSERLESS_TOKEN=your_token node scripts/verify-mcp.mjs
```

</details>

---

## Resources

- Hosted server: [`https://mcp.browserless.io/mcp`](https://mcp.browserless.io/mcp)
- Get a token: [sign up for free](https://www.browserless.io/signup/email?plan=free&utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=resources)
- Browserless docs: [docs.browserless.io](https://docs.browserless.io/?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=resources)
- Cursor plugin reference: [cursor.com/docs/reference/plugins](https://cursor.com/docs/reference/plugins)
- MCP spec: [modelcontextprotocol.io](https://modelcontextprotocol.io)

---

## More from Browserless

- [`browserless`](https://github.com/browserless/browserless): headless browsers for Puppeteer and Playwright, in Docker or our cloud.
- [`browserless-mcp`](https://github.com/browserless/browserless-mcp): give any AI agent a real browser through the Model Context Protocol.
- [`browserless-cli`](https://github.com/browserless/browserless-cli): turn logins from your local browser into reusable cloud profiles, from your terminal.
- [`bap-py`](https://github.com/browserless/bap-py): Python client for the Browser Automation Protocol (BAP).
- Other plugins: [Claude Code](https://github.com/browserless/claude-plugin), [Gemini CLI](https://github.com/browserless/gemini-extension), [n8n](https://github.com/browserless/n8n-nodes-browserless-api), [Dify](https://github.com/browserless/dify-plugin).
- Framework examples: [LangChain](https://github.com/browserless/browserless-langchain), [LlamaIndex](https://github.com/browserless/browserless-llamaindex), [Agno](https://github.com/browserless/browserless-agno), [Mastra](https://github.com/browserless/mastra-cookbook).
- [All repositories](https://github.com/browserless)

[YouTube](https://www.youtube.com/@browserless) · [Blog](https://www.browserless.io/blog?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=footer) · [Changelog](https://www.browserless.io/changelog?utm_source=github&utm_medium=referral&utm_campaign=cursor-mcp-plugin&utm_content=footer) · [Status](https://status.browserless.io/) · [X](https://x.com/browserless) · [LinkedIn](https://www.linkedin.com/company/browserless)

---

## License

MIT — see [LICENSE](LICENSE).

The Browserless server itself is licensed separately under SSPL-1.0.
