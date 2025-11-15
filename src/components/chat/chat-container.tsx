"use client";

import { useState, useEffect, useRef } from "react";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";
import { Button } from "@/components/ui/button";
import type { Message, ApiType, WsConnectionStatus } from "@/components/common";
import { sendRestMessage, WebSocketClient } from "@/components/api";

type ChatContainerProps = {
  title?: string;
  description?: string;
  initialMessages?: Message[];
  defaultApiType?: ApiType;
};

export function ChatContainer({
  title = "AI Chat",
  description = "Developer Assistant",
  initialMessages = [],
  defaultApiType = "rest",
}: ChatContainerProps) {
  const [messages, setMessages] = useState<Message[]>(
    initialMessages.length > 0
      ? initialMessages
      : [
          {
            role: "assistant",
            content: "你好！我是 AI 助手。有什么可以帮助你的吗？",
          },
        ]
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [apiType, setApiType] = useState<ApiType>(defaultApiType);
  const [wsConnectionStatus, setWsConnectionStatus] =
    useState<WsConnectionStatus>("disconnected");
  const wsClientRef = useRef<WebSocketClient | null>(null);

  // 切换 API 类型
  const toggleApiType = () => {
    const nextType: ApiType = apiType === "rest" ? "websocket" : "rest";
    setApiType(nextType);

    // 如果切换到非 WebSocket 模式，断开连接
    if (nextType !== "websocket") {
      wsClientRef.current?.disconnect();
      wsClientRef.current = null;
      setWsConnectionStatus("disconnected");
    }
  };

  // 初始化或获取 WebSocket 客户端
  const getOrCreateWebSocketClient = (): WebSocketClient => {
    if (!wsClientRef.current) {
      wsClientRef.current = new WebSocketClient({
        onStatusChange: (status) => {
          setWsConnectionStatus(status);
          // 当连接断开时，设置 loading 为 false
          if (status === "disconnected") {
            setIsLoading(false);
          }
        },
        onMessage: (content) => {
          // 流式更新：每次收到片段都更新最后一条消息（应该是 assistant 消息）
          // content 是累积的完整内容
          setMessages((prev) => {
            console.log("prev", prev);
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === "assistant") {
              // 创建新对象而不是修改现有对象
              const updatedMessage = {
                ...lastMessage,
                content,
              };
              newMessages[newMessages.length - 1] = updatedMessage;
              console.log("更新 assistant 消息:", updatedMessage);
            } else {
              // 如果没有 assistant 消息，创建一个（第一次收到片段时）
              const newMessage = {
                role: "assistant" as const,
                content,
              };
              newMessages.push(newMessage);
              console.log("创建新的 assistant 消息:", newMessage);
              // 第一次收到消息时，隐藏 loading indicator
              setIsLoading(false);
            }
            return newMessages;
          });
        },
        onComplete: () => {
          // 消息完成时，设置 loading 为 false
          setIsLoading(false);
        },
        onError: (error) => {
          console.error("WebSocket 错误:", error);
          setIsLoading(false);
        },
      });
    }
    return wsClientRef.current;
  };

  // 组件卸载时清理连接
  useEffect(() => {
    return () => {
      wsClientRef.current?.disconnect();
      wsClientRef.current = null;
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // 添加用户消息
    const userMessage: Message = {
      role: "user",
      content: input,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      if (apiType === "rest") {
        const content = await sendRestMessage(updatedMessages);
        const aiMessage: Message = {
          role: "assistant",
          content,
        };
        setMessages((prev) => [...prev, aiMessage]);
        setIsLoading(false);
      } else if (apiType === "websocket") {
        const wsClient = getOrCreateWebSocketClient();
        // 不在这里创建占位消息，让 onMessage 回调在第一次收到片段时创建
        // sendMessage 会自动处理连接，无需手动检查
        await wsClient.sendMessage(userMessage.content, updatedMessages);
        // WebSocket 的响应会在 onMessage 回调中流式处理
        // loading 状态会在连接关闭或错误时设置为 false
      }
    } catch (error) {
      console.error("发送消息错误:", error);
      setIsLoading(false);
      const errorMessage: Message = {
        role: "assistant",
        content: `错误: ${
          error instanceof Error ? error.message : "发送消息失败"
        }`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  // 获取 API 类型显示文本
  const getApiTypeLabel = (type: ApiType): string => {
    const labels = {
      rest: "REST",
      websocket: "WebSocket",
    };
    return labels[type];
  };

  // 获取连接状态显示文本和样式
  const getConnectionStatusDisplay = () => {
    if (apiType === "websocket") {
      const statusLabels = {
        disconnected: "未连接",
        connecting: "连接中...",
        connected: "已连接",
      };
      const statusColors = {
        disconnected: "text-muted-foreground",
        connecting: "text-yellow-500",
        connected: "text-green-500",
      };
      return {
        text: statusLabels[wsConnectionStatus],
        className: statusColors[wsConnectionStatus],
      };
    } else {
      // REST 模式
      return {
        text: "就绪",
        className: "text-green-500",
      };
    }
  };

  const connectionStatus = getConnectionStatusDisplay();
  console.log("messages", messages);

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b pb-4 pt-6 px-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-muted-foreground text-sm">{description}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleApiType}
              className="min-w-[120px]"
            >
              API: {getApiTypeLabel(apiType)}
            </Button>
            <span className={`text-xs ${connectionStatus.className}`}>
              {connectionStatus.text}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <MessageList messages={messages} isLoading={isLoading} />

      {/* Input */}
      <div className="pb-4">
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={handleSend}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
