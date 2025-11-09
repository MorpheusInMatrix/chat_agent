import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot } from "lucide-react";

export function LoadingIndicator() {
  return (
    <div className="flex gap-3 items-start">
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarFallback>
          <Bot className="w-4 h-4" />
        </AvatarFallback>
      </Avatar>

      <Card className="flex-1 p-4 max-w-[80%] bg-muted">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full animate-color-flow-1" />
          <div className="w-2 h-2 rounded-full animate-color-flow-2" />
          <div className="w-2 h-2 rounded-full animate-color-flow-3" />
          <div className="w-2 h-2 rounded-full animate-color-flow-4" />
          <div className="w-2 h-2 rounded-full animate-color-flow-5" />
          <div className="w-2 h-2 rounded-full animate-color-flow-6" />
        </div>
      </Card>
    </div>
  );
}
