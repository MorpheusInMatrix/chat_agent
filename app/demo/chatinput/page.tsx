"use client";

import { useState } from "react";
import { ChatInput } from "@/components/chat/chat-input";
import { Card } from "@/components/ui/card";

export default function ChatInputTestPage() {
  const [value1, setValue1] = useState("");
  const [value2, setValue2] = useState("");
  const [messages, setMessages] = useState<string[]>([]);

  const handleSend = () => {
    if (value1.trim()) {
      setMessages([...messages, value1]);
      setValue1("");
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">ChatInput 测试</h1>

      <div className="space-y-8">
        {/* 正常状态 */}
        <section>
          <h2 className="text-xl font-semibold mb-4">正常状态（可以发送）</h2>
          <Card className="p-6">
            <ChatInput
              value={value1}
              onChange={setValue1}
              onSend={handleSend}
            />
          </Card>

          {/* 显示发送的消息 */}
          {messages.length > 0 && (
            <div className="mt-4 p-4 bg-muted rounded">
              <p className="font-semibold mb-2">已发送的消息：</p>
              {messages.map((msg, i) => (
                <p key={i} className="text-sm">
                  • {msg}
                </p>
              ))}
            </div>
          )}
        </section>

        {/* 加载状态 */}
        <section>
          <h2 className="text-xl font-semibold mb-4">加载状态（禁用）</h2>
          <Card className="p-6">
            <ChatInput
              value={value2}
              onChange={setValue2}
              onSend={() => {}}
              isLoading={true}
            />
          </Card>
        </section>

        {/* 自定义 placeholder */}
        <section>
          <h2 className="text-xl font-semibold mb-4">自定义提示文字</h2>
          <Card className="p-6">
            <ChatInput
              value=""
              onChange={() => {}}
              onSend={() => {}}
              placeholder="问我任何问题..."
            />
          </Card>
        </section>
      </div>
    </main>
  );
}
