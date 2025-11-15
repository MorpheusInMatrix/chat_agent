import type { Message, WsConnectionStatus } from "../common";

// 硬编码的 WebSocket URL
const WEBSOCKET_URL =
  "wss://c05264f9p5.execute-api.us-east-1.amazonaws.com/default/";

export type WebSocketCallbacks = {
  onStatusChange?: (status: WsConnectionStatus) => void;
  onMessage?: (content: string) => void; // 流式回调，每次收到片段都会调用，content 是累积的完整内容
  onComplete?: () => void; // 消息完成时的回调
  onError?: (error: Error) => void;
};

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private callbacks: WebSocketCallbacks;
  private currentMessageBuffer: string = "";

  constructor(callbacks: WebSocketCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * 连接 WebSocket（返回 Promise，等待连接建立）
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      // 如果已经连接，直接返回
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      // 如果正在连接中，等待连接完成
      if (this.ws?.readyState === WebSocket.CONNECTING) {
        const checkConnection = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            clearInterval(checkConnection);
            resolve();
          } else if (this.ws?.readyState === WebSocket.CLOSED) {
            clearInterval(checkConnection);
            reject(new Error("WebSocket 连接失败"));
          }
        }, 100);
        return;
      }

      this.callbacks.onStatusChange?.("connecting");

      try {
        this.ws = new WebSocket(WEBSOCKET_URL);

        // 设置长期的事件处理器
        this.ws.onmessage = (event) => {
          try {
            // 尝试解析 JSON，如果失败则作为纯文本处理
            let data: any;
            try {
              data = JSON.parse(event.data);
              // 如果是 JSON 格式，检查是否有 content 字段
              if (data.type === "response" && data.content) {
                this.currentMessageBuffer += data.content;
                // 每次收到片段都调用 onMessage，传递累积的完整内容
                this.callbacks.onMessage?.(this.currentMessageBuffer);
                // 如果消息完成，调用 onComplete 并清空缓冲区
                if (data.done || data.finished) {
                  this.callbacks.onComplete?.();
                  this.currentMessageBuffer = "";
                }
              } else if (data.content) {
                // 直接有 content 字段
                this.currentMessageBuffer += data.content;
                this.callbacks.onMessage?.(this.currentMessageBuffer);
              }
            } catch {
              // 不是 JSON，作为纯文本片段处理
              const text = event.data;
              this.currentMessageBuffer += text;
              // 每次收到片段都调用 onMessage，传递累积的完整内容
              this.callbacks.onMessage?.(this.currentMessageBuffer);
            }
          } catch (error) {
            console.error("处理 WebSocket 消息错误:", error);
            this.callbacks.onError?.(
              error instanceof Error ? error : new Error("处理消息失败")
            );
          }
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket 错误:", error);
          this.callbacks.onStatusChange?.("disconnected");
          this.callbacks.onError?.(
            error instanceof Error ? error : new Error("WebSocket 连接错误")
          );
          // 如果是连接阶段的错误，reject Promise
          if (this.ws?.readyState !== WebSocket.OPEN) {
            reject(new Error("WebSocket 连接失败"));
          }
        };

        this.ws.onclose = () => {
          this.callbacks.onStatusChange?.("disconnected");
          console.log("WebSocket 连接已关闭");
          // 连接关闭时，如果有未完成的消息，确保最后一次更新
          if (this.currentMessageBuffer) {
            this.callbacks.onMessage?.(this.currentMessageBuffer);
            this.currentMessageBuffer = "";
          }
          // 连接关闭时，调用 onComplete 表示消息传输完成
          this.callbacks.onComplete?.();
        };

        // 连接成功时 resolve Promise
        this.ws.onopen = () => {
          this.callbacks.onStatusChange?.("connected");
          console.log("WebSocket 连接已建立");
          resolve();
        };

        // 超时处理
        setTimeout(() => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            reject(new Error("WebSocket 连接超时"));
          }
        }, 10000);
      } catch (error) {
        console.error("创建 WebSocket 连接失败:", error);
        this.callbacks.onStatusChange?.("disconnected");
        this.callbacks.onError?.(
          error instanceof Error ? error : new Error("创建连接失败")
        );
        reject(error);
      }
    });
  }

  /**
   * 断开 WebSocket 连接
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.callbacks.onStatusChange?.("disconnected");
  }

  /**
   * 发送消息（如果未连接会自动连接）
   */
  async sendMessage(content: string, messages: Message[]): Promise<void> {
    // 如果未连接，先建立连接
    if (!this.isConnected()) {
      await this.connect();
    }

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket 未连接");
    }

    // 清空之前的消息缓冲区
    this.currentMessageBuffer = "";

    try {
      this.ws.send(
        JSON.stringify({
          action: "stream_api",
          type: "message",
          content,
          messages,
        })
      );
    } catch (error) {
      console.error("发送 WebSocket 消息错误:", error);
      throw error;
    }
  }

  /**
   * 检查是否已连接
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}
