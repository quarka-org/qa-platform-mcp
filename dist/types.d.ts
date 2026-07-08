/**
 * Type definitions for QA Platform MCP Server
 *
 * These types mirror the *current* QA Platform REST responses
 * (/guide, /query). The server (PHP) is the source of truth; the MCP layer
 * stays thin and passes responses through to the AI client without
 * reinterpreting QAL grammar. See docs/qal/mcp/00-overview.md.
 */
export interface ServerConfig {
    endpoint: string;
    username: string;
    password: string;
    apiVersion?: string;
    cacheTTL?: number;
    logLevel?: LogLevel;
}
export declare enum LogLevel {
    ERROR = "error",
    WARN = "warn",
    INFO = "info",
    DEBUG = "debug"
}
export interface GuideResponse {
    version: string;
    api_update: string;
    timestamp: string;
    plugin_version: string;
    features: Record<string, boolean>;
    features_detail: Record<string, FeatureDetail>;
    sites: Site[];
    documentation: Documentation;
}
export interface FeatureDetail {
    enabled: boolean;
    since?: string;
}
export interface Site {
    tracking_id: string;
    domain: string;
    name: string;
    default: boolean;
    data_available_from: string;
    timezone: string;
    goals: Goal[];
    observed_events?: Record<string, ObservedEvent>;
}
export interface Goal {
    id: number | string;
    name: string;
    type: string;
    condition: Record<string, any>;
}
export interface ObservedEvent {
    material: string;
    columns: Record<string, ObservedEventColumn>;
}
export interface ObservedEventColumn {
    type: string;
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
export interface QueryResponse {
    data: Array<Record<string, any>>;
    meta: {
        total_count: number;
        returned_count: number;
        limit: number;
    };
}
export interface QALQuery {
    tracking_id: string;
    materials: Array<{
        name: string;
    }>;
    time: {
        start: string;
        end: string;
        tz: string;
    };
    make: Record<string, any>;
    result: Record<string, any>;
}
export interface GetGuideParams {
    version?: string;
}
export interface ExecuteQueryParams {
    tracking_id: string;
    qal: Omit<QALQuery, 'tracking_id'>;
    version?: string;
}
export declare class QAPlatformError extends Error {
    code: string;
    statusCode?: number | undefined;
    details?: any | undefined;
    location?: string | undefined;
    constructor(message: string, code: string, statusCode?: number | undefined, details?: any | undefined, location?: string | undefined);
}
export interface CachedGuide {
    data: GuideResponse;
    timestamp: number;
    ttl: number;
}
//# sourceMappingURL=types.d.ts.map