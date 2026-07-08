/**
 * Configuration management for QA Platform MCP Server
 */
import { ServerConfig } from './types.js';
/**
 * Load configuration from environment variables
 */
export declare function loadConfig(): ServerConfig;
/**
 * Build Basic Authentication header value
 */
export declare function buildBasicAuth(username: string, password: string): string;
/**
 * Build URL for guide endpoint.
 *
 * MCP is a "latest-first" guide: when no version is supplied (neither per-call
 * nor via QA_PLATFORM_API_VERSION) we explicitly request `latest` rather than
 * leaning on the server-side default (which is `oldest` for QA ZERO). Capability
 * differences across versions are absorbed at runtime via the guide's features
 * map. The env QA_PLATFORM_API_VERSION remains the escape hatch for pinning an
 * older version. (T104, 2026-06-12 丸山さん決定)
 */
export declare function buildGuideUrl(endpoint: string, version?: string): string;
/**
 * Build URL for query endpoint. Defaults to `latest` like buildGuideUrl.
 */
export declare function buildQueryUrl(endpoint: string, version?: string): string;
//# sourceMappingURL=config.d.ts.map