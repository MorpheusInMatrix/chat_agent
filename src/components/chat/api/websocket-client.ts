import type { Message, WsConnectionStatus } from "../common";

export interface WebSocketConfig {
  url: string;
}

export interface WebSocketCallbacks {
  onStatusChange?: (status: WsConnectionStatus) => void;
  onMessage?: (content: string) => void;
  onError?: (error: Error) => void;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private config: WebSocketConfig;
  private callbacks: WebSocketCallbacks;
  private shouldReconnect: boolean = false;

  constructor(config: WebSocketConfig, callbacks: WebSocketCallbacks = {}) {
    this.config = config;
    this.callbacks = callbacks;
  }

  /**
   * 连接 WebSocket
   */
  connect(): void {
    if (!this.config.url) {
      console.error("WebSocket URL 未配置");
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN) {
      return; // 已经连接
    }

    this.callbacks.onStatusChange?.("connecting");

    try {
      this.ws = new WebSocket(this.config.url);
      this.shouldReconnect = true;

      this.ws.onopen = () => {
        this.callbacks.onStatusChange?.("connected");
        console.log("WebSocket 连接已建立");
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "response" && data.content) {
            this.callbacks.onMessage?.(data.content);
          }
        } catch (error) {
          console.error("解析 WebSocket 消息错误:", error);
          this.callbacks.onError?.(
            error instanceof Error ? error : new Error("解析消息失败")
          );
        }
      };

      this.ws.onerror = (error) => {
        console.error("WebSocket 错误:", error);
        this.callbacks.onStatusChange?.("disconnected");
        this.callbacks.onError?.(
          error instanceof Error ? error : new Error("WebSocket 连接错误")
        );
      };

      this.ws.onclose = () => {
        this.callbacks.onStatusChange?.("disconnected");
        console.log("WebSocket 连接已关闭");
        // 如果需要重连，延迟重连
        if (this.shouldReconnect && this.config.url) {
          this.reconnectTimeout = setTimeout(() => {
            if (this.shouldReconnect) {
              this.connect();
            }
          }, 3000);
        }
      };
    } catch (error) {
      console.error("创建 WebSocket 连接失败:", error);
      this.callbacks.onStatusChange?.("disconnected");
      this.callbacks.onError?.(
        error instanceof Error ? error : new Error("创建连接失败")
      );
    }
  }

  /**
   * 断开 WebSocket 连接
   */
  disconnect(): void {
    this.shouldReconnect = false;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.callbacks.onStatusChange?.("disconnected");
  }

  /**
   * 发送消息
   */
  sendMessage(content: string, messages: Message[]): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket 未连接");
    }

    try {
      this.ws.send(
        JSON.stringify({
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
   * 获取当前连接状态
   */
  getReadyState(): number | null {
    return this.ws?.readyState ?? null;
  }

  /**
   * 检查是否已连接
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}
