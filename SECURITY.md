# Security Policy

## Reporting a vulnerability

If you discover a security vulnerability in the QA Platform MCP Server, **please do not open a public issue or pull request.**

Instead, report it privately using GitHub's [private vulnerability reporting](https://github.com/quarka-org/qa-platform-mcp/security/advisories/new) for this repository. If that is unavailable, contact the maintainers through the organization's published contact channel.

Please include:

- A description of the issue and its potential impact
- Steps to reproduce, if possible
- The version / commit you tested

We will acknowledge your report as soon as we can and keep you updated on remediation.

## Scope and handling of credentials

This server is a **client** for a QA Platform site. It:

- Reads `QA_PLATFORM_ENDPOINT`, `QA_PLATFORM_USERNAME`, and `QA_PLATFORM_PASSWORD` from environment variables.
- Sends those credentials **only** to the endpoint you configure, over **HTTPS** (plain-HTTP endpoints are rejected).
- Does not transmit credentials or query results to any third party.

### Guidance for users

- Use a WordPress **Application Password**, never your account login password. Application Passwords are revocable per-credential.
- Treat your MCP client config (e.g. `~/.claude.json`, `claude_desktop_config.json`) as sensitive — it stores the password in plaintext.
- Rotate/revoke the Application Password if a machine that held it is lost or shared.
