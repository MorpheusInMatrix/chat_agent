import { LoadingIndicator } from "@/components/chat/loading-indicator";
import { MessageBubble } from "@/components/chat/message-bubble";
import { Card } from "@/components/ui/card";

export default function LoadingIndicatorTestPage() {
  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">LoadingIndicator 测试</h1>

      <div className="space-y-8">
        {/* 单独显示 */}
        <section>
          <h2 className="text-xl font-semibold mb-4">加载动画</h2>
          <Card className="p-6">
            <LoadingIndicator />
          </Card>
        </section>

        {/* 在对话中的效果 */}
        <section>
          <h2 className="text-xl font-semibold mb-4">在对话中的效果</h2>
          <Card className="p-6">
            <div className="space-y-6">
              <MessageBubble role="user" content="请帮我写一段代码" />
              <LoadingIndicator />
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
