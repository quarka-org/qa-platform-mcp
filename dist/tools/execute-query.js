/**
 * Execute Query Tool - Execute QAL queries against QA Platform API
 */
import fetch from 'node-fetch';
import { QAPlatformError } from '../types.js';
import { buildBasicAuth, buildQueryUrl } from '../config.js';
/**
 * Execute a QAL query
 */
export async function executeQuery(config, params) {
    const url = buildQueryUrl(config.endpoint, params.version || config.apiVersion);
    // QALクエリを適切な形式にラップ
    // tracking_idをqalオブジェクトに含める
    const requestBody = {
        qal: {
            tracking_id: params.tracking_id,
            ...params.qal
        }
    };
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': buildBasicAuth(config.username, config.password),
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        if (!response.ok) {
            // エラーレスポンスを解析
            let errorData;
            try {
                errorData = await response.json();
            }
            catch {
                errorData = { message: await response.text() };
            }
            // WP REST serializes WP_Error as { code, message, data: { status, error: {...} } }.
            // The server's error envelope (code/message/status/location?/details?) lives in
            // data.error. Surface location/details so the AI client can self-correct.
            const envelope = errorData?.data?.error ?? {};
            throw new QAPlatformError(envelope.message || errorData.message || `HTTP ${response.status}: ${response.statusText}`, envelope.code || errorData.code || 'HTTP_ERROR', response.status, envelope.details ?? errorData.data, envelope.location);
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        // QAPlatformErrorはそのまま再スロー
        if (error instanceof QAPlatformError) {
            throw error;
        }
        // ネットワークエラーなど
        throw new QAPlatformError(`Failed to execute query: ${error.message}`, 'NETWORK_ERROR', undefined, { originalError: error.message });
    }
}
//# sourceMappingURL=execute-query.js.map