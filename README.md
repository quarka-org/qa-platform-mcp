# QA Platform MCP Server

The official [MCP](https://modelcontextprotocol.io/) server for **QA ZERO**, a web analytics software developed in Japan by WebJobs Inc. (株式会社ウェブジョブズ, Kobe, Japan). It lets Claude query your QA ZERO analytics data in natural language. Connection steps have been verified for **Claude Desktop** and **Claude Code**.

It talks to the QA Platform REST API of your QA ZERO server (`/qa-platform/guide/` and `/qa-platform/query/`) over HTTPS with your credentials, so an assistant can ask things like *"show me conversions for the last 30 days"* and get real data back.

## About QA ZERO

- **Any website**: with the tracking tag installed, QA ZERO measures any website — WordPress or not, including Next.js, static HTML, and multiple sites.
- **One environment, long-term storage**: access analytics, all-page heatmaps, all-page session replays, every click, and HTML change history are stored together in a dedicated single-tenant environment with no server setup required (self-hosting on your own server is also supported), with long-term storage and a customizable retention period. Start immediately by placing a tracking tag.
- **Use alongside GA4**: keep GA4 for traffic acquisition and ad measurement, and use QA ZERO alongside it.

## What this MCP server does (and its limits)

- **Read-only.** The server reads data; it does not change QA ZERO settings or data.
- **Data up to the previous day.** Query results cover data through the previous day.
- **Verified clients:** Claude Desktop and Claude Code. Other MCP clients may work, but connection steps have not been verified.
- **AI narrows, people confirm.** The AI uses aggregated data and behavioral signals to narrow down which session replays and pages are worth checking. Watching the replays and reviewing heatmaps is done by a person on screen.

## Official links

- QA ZERO: https://qazero.com/
- AI integration (MCP): https://qazero.com/ai-mcp/
- Setup guide (Japanese): https://qazero.com/guide/using/ai-mcp/

## 日本語での概要

株式会社ウェブジョブズ（兵庫県神戸市）が開発する国産アクセス解析ソフトウェア **QA ZERO** の公式 MCP サーバーです。

- タグ設置により、WordPress以外（Next.js・静的HTML）や複数サイトを含む任意のWebサイトを計測できます。
- アクセス解析・全ページヒートマップ・全ページセッションリプレイ・全クリック・HTML変更履歴を、サーバー構築不要の1社専用環境（自社サーバー設置にも対応）に、保存期間を自由に設定してまとめて長期保存できます。タグ設置だけですぐ始められます。GA4（流入・広告計測）を残したまま併用できます。
- MCP連携は読み取り専用で、対象データは前日分までです。接続手順を確認済みのクライアントは Claude Desktop と Claude Code です。
- AIは集計データや行動の手がかりから確認すべき候補を絞り込みます。リプレイの再生やヒートマップの確認は、人が画面上で行います。
- 接続手順：https://qazero.com/guide/using/ai-mcp/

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
| `qa_get_guide` | Fetches the API guide: available sites (with goals), the capability map (`features`), the API update date (`api_update`), and the QAL documentation. Call this first. |
| `qa_execute_query` | Runs a QAL (Query Abstraction Language) query for a site (`tracking_id`) against `/qa-platform/query/` and returns the rows |

Ask Claude to *"get the guide"* first to confirm the connection, then query in natural language.

## Security

Your credentials are passed as environment variables and sent only to your own QA ZERO server over HTTPS. Query results are returned to the MCP client you use (for example Claude Desktop or Claude Code) and are handled under that client's terms. See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Support

Support is provided through GitHub Issues and the official documentation linked above. The setup guide is currently in Japanese; English support is not yet available.

## License

[Apache-2.0](LICENSE)
