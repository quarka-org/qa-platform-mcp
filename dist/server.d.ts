/**
 * QA Platform MCP Server - Main server implementation
 */
import { ServerConfig } from './types.js';
export declare class QAPlatformMCPServer {
    private server;
    private config;
    private guideCache?;
    constructor(config: ServerConfig);
    /**
     * Setup MCP request handlers
     */
    private setupHandlers;
    /**
     * Get tool definitions for MCP
     */
    private getToolDefinitions;
    /**
     * Handle qa_get_guide tool call
     */
    private handleGetGuide;
    /**
     * Handle qa_execute_query tool call
     */
    private handleExecuteQuery;
    /**
     * Start the MCP server
     */
    start(): Promise<void>;
}
//# sourceMappingURL=server.d.ts.map