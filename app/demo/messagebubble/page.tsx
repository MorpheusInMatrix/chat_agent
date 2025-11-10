import { MessageBubble } from "@/components/chat/message-bubble";

export default function MessageBubbleTestPage() {
  return (
    <main className="min-h-screen p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">MessageBubble 测试</h1>

      <div className="space-y-8">
        {/* 用户消息 */}
        <MessageBubble
          role="user"
          content="你好，请帮我写一段 Python 代码"
          align="left"
        />

        {/* AI 回复 - 带代码 */}
        <MessageBubble
          role="assistant"
          content={`当然可以！这是一个示例：

\`\`\`python
def hello():
    print('Hello World')
\`\`\`

这段代码会输出 Hello World。`}
          align="right"
        />

        {/* AI 回复 - 纯文本 */}
        <MessageBubble
          role="assistant"
          content="这是一条普通的文本消息，没有代码。"
        />
      </div>
    </main>
  );
}
