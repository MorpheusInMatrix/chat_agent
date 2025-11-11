import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function DemoIndexPage() {
  const components = [
    { name: "MessageBubble", path: "/demo/messagebubble" },
    { name: "ChatInput", path: "/demo/chatinput" },
    { name: "LoadingIndicator", path: "/demo/loadingindicator" },
    { name: "MessageList", path: "/demo/messagelist" },
    { name: "ChatContainer", path: "/demo/chatcontainer" },
    // 后面会添加更多...
  ];

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">组件测试页面</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {components.map((component) => (
          <Link key={component.name} href={component.path}>
            <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <h2 className="text-xl font-semibold">{component.name}</h2>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
