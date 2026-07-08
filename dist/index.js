#!/usr/bin/env node
/**
 * QA Platform MCP Server - Entry Point
 */
import { QAPlatformMCPServer } from './server.js';
import { loadConfig } from './config.js';
async function main() {
    try {
        // 設定を読み込む
        const config = loadConfig();
        // サーバーを起動
        const server = new QAPlatformMCPServer(config);
        await server.start();
        // サーバーが停止するまで待機
        // (MCPサーバーはstdio経由で通信するため、プロセスは終了しない)
    }
    catch (error) {
        console.error('Failed to start QA Platform MCP Server:', error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map