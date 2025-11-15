import type { Message } from "../common";

export interface RestApiConfig {
  endpoint: string;
  headers?: Record<string, string>;
}

export interface RestApiResponse {
  content?: string;
  message?: {
    content?: string;
  };
}

/**
 * 发送 REST API 请求
 */
export async function sendRestMessage(
  config: RestApiConfig,
  messages: Message[]
): Promise<string> {
  if (!config.endpoint) {
    throw new Error("REST endpoint 未配置");
  }

  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...config.headers,
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: RestApiResponse = await response.json();
  const content = data.content || data.message?.content || data.message || "";

  if (!content) {
    throw new Error("API 响应格式不正确");
  }

  if (typeof content !== "string") {
    throw new Error("API 响应格式不正确");
  }

  return content;
}
