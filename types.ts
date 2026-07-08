/**
 * Type definitions for QA Platform MCP Server
 *
 * These types mirror the *current* QA Platform REST responses
 * (/guide, /query). The server (PHP) is the source of truth; the MCP layer
 * stays thin and passes responses through to the AI client without
 * reinterpreting QAL grammar. See docs/qal/mcp/00-overview.md.
 */

// ============================================================================
// Configuration Types
// ============================================================================

export interface ServerConfig {
  endpoint: string;        // APIエンドポイントURL
  username: string;        // Basic認証ユーザー名
  password: string;        // Basic認証パスワード
  apiVersion?: string;     // デフォルトAPIバージョン（未指定なら latest を付与）
  cacheTTL?: number;       // guideキャッシュのTTL（ミリ秒）
  logLevel?: LogLevel;     // ログレベル
}

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug'
}

// ============================================================================
// Guide API Types
//
// Shape mirrors QAHM_Qal_Guide::get_guide_response() (src/core/class-qahm-qal-guide.php)
// and docs/qal/11-guide-specification.md §5. The MCP layer does not interpret
// `features` — it passes the guide through and lets the AI client decide which
// capabilities to use (Dynamic First / Trust the API).
// ============================================================================

export interface GuideResponse {
  version: string;
  api_update: string;
  timestamp: string;
  plugin_version: string;
  // Flat {feature_name: bool} capability map. True means the executor actually
  // processes the feature. The AI client reads this to decide what to send.
  features: Record<string, boolean>;
  // Rich {enabled, since} form of the same capabilities. `since` is the
  // `update` date on which the feature became available within this version.
  features_detail: Record<string, FeatureDetail>;
  sites: Site[];
  documentation: Documentation;
}

export interface FeatureDetail {
  enabled: boolean;
  since?: string;
}

export interface Site {
  tracking_id: string;          // per-site id, or 'all' for the cross-tenant aggregate entry
  domain: string;
  name: string;
  default: boolean;
  data_available_from: string;
  timezone: string;
  goals: Goal[];
  // Present only when the version advertises datalayer_observed_events.
  // Map of QAL-safe event display_name => { material, columns }.
  observed_events?: Record<string, ObservedEvent>;
}

export interface Goal {
  id: number | string;
  name: string;
  type: string;                 // e.g. 'gtype_page' | 'gtype_click' | 'gtype_event'
  // Structured per goal type (not a flat string). Keys vary by `type`:
  //   gtype_page  => { url, match }
  //   gtype_click => { page, selector }
  //   gtype_event => { type, selector }
  condition: Record<string, any>;
}

export interface ObservedEvent {
  material: string;             // e.g. 'events.purchase'
  columns: Record<string, ObservedEventColumn>;
}

export interface ObservedEventColumn {
  type: string;                 // observed values: 'num' | 'string' (kept open as string)
  desc?: string;
}

export interface Documentation {
  source: string;
  format: string;
  sections: DocumentationSection[];
}

export interface DocumentationSection {
  category: string;
  file: string;
  title: string;
  content: string;
}

// ============================================================================
// Query API Types
//
// Response shape mirrors qal_build_response() (class-qahm-qal-executor.php).
// The server always returns {data, meta}; there is no {count}-only form
// (count_only validates but is a runtime no-op), so the MCP types model
// {data, meta} only.
// ============================================================================

export interface QueryResponse {
  data: Array<Record<string, any>>;
  meta: {
    total_count: number;
    returned_count: number;
    limit: number;
  };
}

// QAL query. `make` and `result` are passed through opaquely: the MCP layer
// does not re-validate QAL grammar (the server's validation manifest is the
// source of truth). We only model the keys MCP itself reads or that are
// universally required.
export interface QALQuery {
  tracking_id: string;
  materials: Array<{ name: string }>;
  time: {
    start: string;
    end: string;
    tz: string;
  };
  // Opaque view definitions. Each view may carry from/keep/filter/join/calc/
  // sort/add per the QAL spec (see guide documentation.sections[]
  // qal-validation.yaml for grammar, materials.yaml for materials).
  make: Record<string, any>;
  // Opaque result selector. `use` is required; `limit` is common (default
  // 1000, max 50000). Other keys (include_count/sample/return) exist server-side
  // but are gated by features and not advertised by MCP.
  result: Record<string, any>;
}

// ============================================================================
// MCP Tool Types
// ============================================================================

export interface GetGuideParams {
  version?: string;
}

export interface ExecuteQueryParams {
  tracking_id: string;
  qal: Omit<QALQuery, 'tracking_id'>;  // tracking_idを除いたQALクエリ
  version?: string;
}

// ============================================================================
// Error Types
// ============================================================================

export class QAPlatformError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any,
    // Server error envelopes carry a `location` (e.g. 'result.use') that helps
    // the AI client self-correct. Surfaced when present.
    public location?: string
  ) {
    super(message);
    this.name = 'QAPlatformError';
  }
}

// ============================================================================
// Cache Types
// ============================================================================

export interface CachedGuide {
  data: GuideResponse;
  timestamp: number;
  ttl: number;
}
