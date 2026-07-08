/**
 * Get Guide Tool - Fetch QA Platform API guide and documentation
 */

import fetch from 'node-fetch';
import { ServerConfig, GetGuideParams, GuideResponse, QAPlatformError } from '../types.js';
import { buildBasicAuth, buildGuideUrl } from '../config.js';

/**
 * Fetch guide information from QA Platform API
 */
export async function getGuide(
  config: ServerConfig,
  params: GetGuideParams
): Promise<GuideResponse> {
  const url = buildGuideUrl(config.endpoint, params.version || config.apiVersion);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': buildBasicAuth(config.username, config.password),
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      // エラーレスポンスを解析
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: await response.text() };
      }

      // WP REST serializes WP_Error as { code, message, data: { status, error: {...} } }.
      // The server's error envelope (code/message/status/location?/details?) lives in
      // data.error. Surface location/details so the AI client can self-correct.
      const envelope = errorData?.data?.error ?? {};

      throw new QAPlatformError(
        envelope.message || errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        envelope.code || errorData.code || 'HTTP_ERROR',
        response.status,
        envelope.details ?? errorData.data,
        envelope.location
      );
    }

    const data = await response.json() as GuideResponse;
    return data;

  } catch (error) {
    // QAPlatformErrorはそのまま再スロー
    if (error instanceof QAPlatformError) {
      throw error;
    }

    // ネットワークエラーなど
    throw new QAPlatformError(
      `Failed to fetch guide: ${(error as Error).message}`,
      'NETWORK_ERROR',
      undefined,
      { originalError: (error as Error).message }
    );
  }
}
