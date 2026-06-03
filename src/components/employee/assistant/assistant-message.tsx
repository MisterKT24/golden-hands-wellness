import { Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestion?: { title: string; body: string; actionLabel: string | null; actionHref: string | null } | null;
};

export function AssistantMessage({ message, userName }: { message: ChatMessage; userName: string }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      {isUser ? (
        <Avatar name={userName} size={32} />
      ) : (
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-lavender to-brand-gold grid place-items-center shrink-0">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={1.5} />
        </div>
      )}
      <div className={cn("max-w-[80%] space-y-2")}>
        <div
          className={cn(
            "rounded-3xl px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-brand-ink text-white rounded-tr-md"
              : "bg-surface-sunken text-brand-ink rounded-tl-md",
          )}
        >
          {message.text}
        </div>
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex gap-3">
      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-lavender to-brand-gold grid place-items-center shrink-0">
        <Sparkles className="h-4 w-4 text-white" strokeWidth={1.5} />
      </div>
      <div className="bg-surface-sunken rounded-3xl rounded-tl-md px-4 py-3 flex items-center gap-1">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-brand-ink-soft/50 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
