import type { Message } from "../common";

// 硬编码的 REST API endpoint
const REST_ENDPOINT =
  "https://lswldp9n6h.execute-api.us-east-1.amazonaws.com/default/Nov7";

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
  // 将消息数组转换为字符串格式（Lambda 函数期望 input 字段）
  // 获取最后一条用户消息作为输入
  const lastUserMessage = messages.filter((msg) => msg.role === "user").pop();
  const input = lastUserMessage?.content || "";

  const response = await fetch(REST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  // Lambda 函数返回的是 JSON 字符串，需要先解析
  const responseText = await response.text();
  let content: string;

  try {
    // 尝试解析 JSON 字符串
    content = JSON.parse(responseText);
  } catch {
    // 如果不是 JSON，直接使用文本
    content = responseText;
  }

  if (!content || typeof content !== "string") {
    throw new Error("API 响应格式不正确");
  }

  return content;
}
