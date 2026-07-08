/**
 * Type definitions for QA Platform MCP Server
 *
 * These types mirror the *current* QA Platform REST responses
 * (/guide, /query). The server (PHP) is the source of truth; the MCP layer
 * stays thin and passes responses through to the AI client without
 * reinterpreting QAL grammar. See docs/qal/mcp/00-overview.md.
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel["ERROR"] = "error";
    LogLevel["WARN"] = "warn";
    LogLevel["INFO"] = "info";
    LogLevel["DEBUG"] = "debug";
})(LogLevel || (LogLevel = {}));
// ============================================================================
// Error Types
// ============================================================================
export class QAPlatformError extends Error {
    code;
    statusCode;
    details;
    location;
    constructor(message, code, statusCode, details, 
    // Server error envelopes carry a `location` (e.g. 'result.use') that helps
    // the AI client self-correct. Surfaced when present.
    location) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.location = location;
        this.name = 'QAPlatformError';
    }
}
//# sourceMappingURL=types.js.map