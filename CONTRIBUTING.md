# Contributing

Thanks for your interest in the QA Platform MCP Server.

## How this repository works

This repo is a **published distribution** of a server that is developed and maintained in a private monorepo. The code here is generated/exported from upstream. That means:

- ✅ **Issues are very welcome** — bug reports, questions, and feature requests all help us prioritize upstream work.
- 🚫 **Pull requests are generally not merged here.** Because the source of truth lives upstream, a PR against this mirror cannot be merged without diverging the two trees. New PRs will be politely closed automatically with a pointer to this document.

This isn't meant to discourage you — it's just how the mirror is kept consistent.

## Reporting a bug

Open a [bug report](https://github.com/quarka-org/qa-platform-mcp/issues/new/choose) and include:

- Node.js version (`node --version`) and OS
- MCP client (Claude Code / Claude Desktop / other) and version
- The `QA_PLATFORM_ENDPOINT` **form** you used (e.g. `?rest_route=` vs pretty permalinks) — **never paste credentials**
- What you expected vs. what happened, with any error output

## Requesting a feature

Open a [feature request](https://github.com/quarka-org/qa-platform-mcp/issues/new/choose) describing the use case. Requests are triaged into the upstream backlog.

## Suggesting a code change

If you have a specific fix in mind, the most effective path is to **describe it in an issue** (with the relevant file/line and rationale). We can then apply it upstream and it will flow back into the next published release.

## Security issues

Please do **not** open a public issue for security problems. See [SECURITY.md](SECURITY.md).

## Code of Conduct

By participating you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).
