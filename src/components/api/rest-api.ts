import type { Message } from "../common";

// 硬编码的 REST API endpoint
const REST_ENDPOINT = "/api/chat";

export interface RestApiResponse {
  content?: string;
  message?: {
    content?: string;
  };
}

/**
 * 发送 REST API 请求
 */
export async function sendRestMessage(messages: Message[]): Promise<string> {
  const response = await fetch(REST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data: RestApiResponse = await response.json();
  const content =
    data.content ||
    data.message?.content ||
    (typeof data.message === "string" ? data.message : "") ||
    "";

  if (!content) {
    throw new Error("API 响应格式不正确");
  }

  return content;
}
