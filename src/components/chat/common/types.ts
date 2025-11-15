export type Message = {
  role: "user" | "assistant";
  content: string;
};

export type ApiType = "rest" | "websocket";
export type WsConnectionStatus = "disconnected" | "connecting" | "connected";
