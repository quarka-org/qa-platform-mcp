/**
 * QA Platform MCP Server - Main server implementation
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { QAPlatformError } from './types.js';
import { getGuide } from './tools/get-guide.js';
import { executeQuery } from './tools/execute-query.js';
export class QAPlatformMCPServer {
    server;
    config;
    guideCache;
    constructor(config) {
        this.config = config;
        // MCPサーバーの初期化
        this.server = new Server({
            name: 'qa-platform-mcp',
            version: '1.0.0'
        }, {
            capabilities: {
                tools: {}
            }
        });
        this.setupHandlers();
    }
    /**
     * Setup MCP request handlers
     */
    setupHandlers() {
        // List available tools
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: this.getToolDefinitions()
            };
        });
        // Call tool
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'qa_get_guide':
                        return await this.handleGetGuide(args);
                    case 'qa_execute_query':
                        return await this.handleExecuteQuery(args);
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
            }
            catch (error) {
                if (error instanceof QAPlatformError) {
                    return {
                        content: [
                            {
                                type: 'text',
                                text: JSON.stringify({
                                    error: error.message,
                                    code: error.code,
                                    statusCode: error.statusCode,
                                    location: error.location,
                                    details: error.details
                                }, null, 2)
                            }
                        ],
                        isError: true
                    };
                }
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                error: error.message
                            }, null, 2)
                        }
                    ],
                    isError: true
                };
            }
        });
    }
    /**
     * Get tool definitions for MCP
     */
    getToolDefinitions() {
        return [
            {
                name: 'qa_get_guide',
                description: 'Get the QA Platform API guide: available sites (with goals and, where the version supports it, observed dataLayer events), the capability map (features), the API update date (api_update), and the QAL documentation (documentation.sections[] — the machine-readable specs materials.yaml and qal-validation.yaml, plus an optional AI Instructions README when present). Call this FIRST. The features map tells you which QAL capabilities (filter, join, calc, sort, view_chaining, etc.) the server actually processes — only use a capability whose feature flag is true.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        version: {
                            type: 'string',
                            description: 'API version (e.g., "2026-05-11"). If omitted, the latest stable version is used.'
                        }
                    }
                }
            },
            {
                name: 'qa_execute_query',
                description: 'Execute a QAL (Query Abstraction Language) query against QA Platform and return rows. Before calling this, you MUST call qa_get_guide and read its features map to confirm which capabilities are available, and follow the QAL specs in the guide (documentation.sections[]: qal-validation.yaml for the query grammar/rules and materials.yaml for the materials catalogue) for the exact structure of make/result. Key invariant: every view\'s `from` is ALWAYS a single-element array (exactly one material; multiple entries are not allowed). The make and result objects are passed through to the server as-is; the server\'s validation is authoritative, so build them per the guide rather than guessing.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        tracking_id: {
                            type: 'string',
                            description: 'Tracking site ID (from qa_get_guide sites[].tracking_id; use "all" for the cross-tenant aggregate).'
                        },
                        qal: {
                            type: 'object',
                            description: 'QAL query object. Must include: materials, time, make, result. See the guide\'s qal-validation.yaml for the full grammar.',
                            properties: {
                                materials: {
                                    type: 'array',
                                    description: 'Materials to load (e.g., [{ "name": "allpv" }]). See the guide\'s materials.yaml catalogue.',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            name: { type: 'string' }
                                        },
                                        required: ['name']
                                    }
                                },
                                time: {
                                    type: 'object',
                                    description: 'Time window for the query. start/end are datetimes (not date-only); a date without a time is interpreted as 00:00:00, so use an explicit end-of-day time to include the last day.',
                                    properties: {
                                        start: { type: 'string', description: 'Start datetime, ISO 8601 (e.g., "2026-05-01T00:00:00").' },
                                        end: { type: 'string', description: 'End datetime, ISO 8601 (e.g., "2026-05-31T23:59:59"). Date-only ("2026-05-31") resolves to 00:00:00 and drops that final day.' },
                                        tz: { type: 'string', description: 'IANA timezone (e.g., "Asia/Tokyo").' }
                                    },
                                    required: ['start', 'end', 'tz']
                                },
                                make: {
                                    type: 'object',
                                    description: 'View definitions, keyed by view name. Each view selects a single material via `from` (always a one-element array) and may add keep/filter/join/calc/sort/add per the guide\'s qal-validation.yaml and the features map. Passed through to the server as-is.'
                                },
                                result: {
                                    type: 'object',
                                    description: 'Which view to return and how. Requires `use` (a view name defined in make). `limit` caps returned rows (default 1000, max 50000).',
                                    properties: {
                                        use: { type: 'string', description: 'Name of the view (in make) to return.' },
                                        limit: { type: 'number', description: 'Max rows to return. Default 1000, max 50000.' }
                                    },
                                    required: ['use']
                                }
                            },
                            required: ['materials', 'time', 'make', 'result']
                        },
                        version: {
                            type: 'string',
                            description: 'API version (e.g., "2026-05-11"). If omitted, the latest stable version is used.'
                        }
                    },
                    required: ['tracking_id', 'qal']
                }
            }
        ];
    }
    /**
     * Handle qa_get_guide tool call
     */
    async handleGetGuide(params) {
        // キャッシュをチェック
        const now = Date.now();
        if (this.guideCache &&
            this.guideCache.timestamp + this.guideCache.ttl > now) {
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(this.guideCache.data, null, 2)
                    }
                ]
            };
        }
        // APIから取得
        const guide = await getGuide(this.config, params);
        // キャッシュを更新
        this.guideCache = {
            data: guide,
            timestamp: now,
            ttl: this.config.cacheTTL || 300000
        };
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(guide, null, 2)
                }
            ]
        };
    }
    /**
     * Handle qa_execute_query tool call
     */
    async handleExecuteQuery(params) {
        const result = await executeQuery(this.config, params);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
    /**
     * Start the MCP server
     */
    async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        // ログ出力（stderrに出力してstdioと干渉しないように）
        console.error('QA Platform MCP Server started');
    }
}
//# sourceMappingURL=server.js.map