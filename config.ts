/**
 * Configuration management for QA Platform MCP Server
 */

import { ServerConfig, LogLevel } from './types.js';

/**
 * Load configuration from environment variables
 */
export function loadConfig(): ServerConfig {
  const endpoint = process.env.QA_PLATFORM_ENDPOINT;
  const username = process.env.QA_PLATFORM_USERNAME;
  const password = process.env.QA_PLATFORM_PASSWORD;

  // 必須環境変数のバリデーション
  if (!endpoint || !username || !password) {
    throw new Error(
      'Required environment variables are missing. ' +
      'Please set QA_PLATFORM_ENDPOINT, QA_PLATFORM_USERNAME, and QA_PLATFORM_PASSWORD.'
    );
  }

  // HTTPSの検証
  if (!endpoint.startsWith('https://')) {
    throw new Error(
      'QA_PLATFORM_ENDPOINT must use HTTPS. ' +
      `Got: ${endpoint}`
    );
  }

  // オプション環境変数
  const apiVersion = process.env.QA_PLATFORM_API_VERSION;
  const cacheTTL = process.env.QA_PLATFORM_CACHE_TTL
    ? parseInt(process.env.QA_PLATFORM_CACHE_TTL, 10)
    : 300000; // デフォルト5分

  const logLevel = (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO;

  return {
    endpoint,
    username,
    password,
    apiVersion,
    cacheTTL,
    logLevel
  };
}

/**
 * Build Basic Authentication header value
 */
export function buildBasicAuth(username: string, password: string): string {
  const credentials = `${username}:${password}`;
  const encoded = Buffer.from(credentials).toString('base64');
  return `Basic ${encoded}`;
}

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
export function buildGuideUrl(endpoint: string, version?: string): string {
  const resolved = version || 'latest';
  const separator = endpoint.includes('?') ? '&' : '?';
  return `${endpoint}/qa-platform/guide/${separator}version=${encodeURIComponent(resolved)}`;
}

/**
 * Build URL for query endpoint. Defaults to `latest` like buildGuideUrl.
 */
export function buildQueryUrl(endpoint: string, version?: string): string {
  const resolved = version || 'latest';
  const separator = endpoint.includes('?') ? '&' : '?';
  return `${endpoint}/qa-platform/query/${separator}version=${encodeURIComponent(resolved)}`;
}
