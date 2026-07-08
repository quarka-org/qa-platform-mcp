# QA Platform MCP Server

An [MCP](https://modelcontextprotocol.io/) server that lets Claude (Claude Code, Claude Desktop, and other MCP clients) query your **QA Platform** analytics data in natural language.

It talks to the QA Platform REST API (`/guide` and `/query`) over HTTPS with your credentials, so an assistant can ask things like *"show me conversions for the last 30 days"* and get real data back.

> **Note on maintenance:** This repository is a published distribution of a server that is developed inside a private monorepo. Development happens upstream; this repo is the place to **get the code and report issues**. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request — PRs are generally not merged here.

---

## Requirements

- **Node.js 18 or newer**
- A QA Platform site with the REST API enabled
- A QA Platform account and a **WordPress Application Password** (not your login password)

## Install

Clone the repository and install runtime dependencies:

```bash
git clone https://github.com/quarka-org/qa-platform-mcp.git
cd qa-platform-mcp
npm install --omit=dev
```

The built server lives in `dist/` (committed), so no build step is required to run it. To rebuild from TypeScript: `npm install && npm run build`.

## Configuration

The server reads three required environment variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `QA_PLATFORM_ENDPOINT` | REST base URL. Use the `?rest_route=` form on sites without pretty permalinks. Must be HTTPS. | `https://your-site.com/index.php?rest_route=` |
| `QA_PLATFORM_USERNAME` | Your QA Platform (WordPress) username | `analyst` |
| `QA_PLATFORM_PASSWORD` | A WordPress **Application Password** | `xxxx xxxx xxxx xxxx xxxx xxxx` |

Optional:

| Variable | Default | Description |
|----------|---------|-------------|
| `QA_PLATFORM_API_VERSION` | `latest` | Pin a specific API version (e.g. `2026-05-11`). Omit to always use the latest. |
| `QA_PLATFORM_CACHE_TTL` | `300000` | Guide cache TTL in ms |
| `LOG_LEVEL` | `INFO` | `DEBUG` / `INFO` / `WARN` / `ERROR` |

### Getting an Application Password
In WordPress admin: **Users → Profile → Application Passwords → Add New**. Copy the generated `xxxx xxxx …` value. You can revoke it any time from the same screen.

## Use with Claude Code

```bash
claude mcp add qa-platform --scope user \
  -e QA_PLATFORM_ENDPOINT="https://your-site.com/index.php?rest_route=" \
  -e QA_PLATFORM_USERNAME="your-username" \
  -e QA_PLATFORM_PASSWORD="xxxx xxxx xxxx xxxx xxxx xxxx" \
  -- node /absolute/path/to/qa-platform-mcp/dist/index.js
```

On Windows, use the absolute path to `node.exe` and to `dist\index.js`.

## Use with Claude Desktop

Edit `claude_desktop_config.json` (Settings → Developer → Edit Config) and add:

```json
{
  "mcpServers": {
    "qa-platform": {
      "command": "node",
      "args": ["/absolute/path/to/qa-platform-mcp/dist/index.js"],
      "env": {
        "QA_PLATFORM_ENDPOINT": "https://your-site.com/index.php?rest_route=",
        "QA_PLATFORM_USERNAME": "your-username",
        "QA_PLATFORM_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}
```

Restart Claude Desktop. On Windows, double every backslash in paths (`C:\\path\\to\\dist\\index.js`).

## Tools exposed

| Tool | What it does |
|------|--------------|
| `get_guide` | Fetches the API guide (available data materials, features, and API version/update metadata) |
| `execute_query` | Runs a QAL query against `/query` and returns the results |

Ask Claude to *"get the guide"* first to confirm the connection, then query in natural language.

## Security

Your credentials are passed as environment variables and sent to your own QA Platform site over HTTPS only. Nothing is sent anywhere else. See [SECURITY.md](SECURITY.md) to report a vulnerability.

## License

[Apache-2.0](LICENSE)
