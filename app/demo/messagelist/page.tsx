"use client";

import { useState } from "react";
import { MessageList } from "@/components/chat/message-list";
import { ChatInput } from "@/components/chat/chat-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function MessageListTestPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "你好！我是 AI 助手。有什么可以帮助你的吗？",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };
    setMessages([...messages, userMessage]);
    setInput("");
    setIsLoading(true);

    // 模拟 AI 回复
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `你说的是："${input}"\n\n这是一个模拟回复。`,
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 2000);
  };

  const addCodeExample = () => {
    const codeMessage: Message = {
      id: Date.now().toString(),
      role: "assistant",
      content: `这是一个代码示例：

\`\`\`javascript
function hello() {
  console.log("Hello World");
}
\`\`\`

代码很简单！`,
    };
    setMessages([...messages, codeMessage]);
  };

  return (
    <main className="flex flex-col h-screen max-w-4xl mx-auto">
      <div className="p-4 border-b">
        <h1 className="text-2xl font-bold">MessageList 测试</h1>
        <div className="flex gap-2 mt-2">
          <Button onClick={addCodeExample} variant="outline" size="sm">
            添加代码示例
          </Button>
          <Button onClick={() => setMessages([])} variant="outline" size="sm">
            清空消息
          </Button>
        </div>
      </div>

      {/* 消息列表 */}
      <MessageList messages={messages} isLoading={isLoading} />

      {/* 输入框 */}
      <div className="p-4">
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={handleSend}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}
