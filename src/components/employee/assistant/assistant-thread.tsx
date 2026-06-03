"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiPost } from "@/lib/api-client";
import { AssistantMessage, TypingBubble, type ChatMessage } from "./assistant-message";

type SuggestResponse = {
  suggestion: { title: string; body: string; actionLabel: string | null; actionHref: string | null } | null;
  reply: string;
};

const STARTERS = [
  "I feel stressed today",
  "I'm exhausted",
  "Should I book a massage?",
  "Help me reset for 2 minutes",
];

export function AssistantThread({ userName }: { userName: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hi ${userName.split(" ")[0]}. I'm your wellness assistant. Tell me how you're feeling, or tap a suggestion below.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);
  const nextId = (prefix: string) => `${prefix}-${++idCounter.current}`;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    const userMsg: ChatMessage = { id: nextId("u"), role: "user", text: trimmed };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setThinking(true);
    try {
      const data = await apiPost<SuggestResponse>("/api/assistant/suggest", { message: trimmed });
      await new Promise(r => setTimeout(r, 500));
      const reply: ChatMessage = {
        id: nextId("a"),
        role: "assistant",
        text: data.reply,
        suggestion: data.suggestion,
      };
      setMessages(m => [...m, reply]);
    } catch {
      setMessages(m => [...m, {
        id: nextId("a-err"),
        role: "assistant",
        text: "I had trouble finding a suggestion just now. Try again in a moment.",
      }]);
    } finally {
      setThinking(false);
    }
  }

  return (
    <Card className="flex flex-col h-[calc(100vh-13rem)] min-h-[420px] overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map(m => (
          <div key={m.id} className="space-y-2">
            <AssistantMessage message={m} userName={userName} />
            {m.suggestion?.actionHref && m.suggestion.actionLabel && (
              <div className="ml-11">
                <Button asChild size="sm" variant="gold">
                  <Link href={m.suggestion.actionHref}>{m.suggestion.actionLabel}</Link>
                </Button>
              </div>
            )}
          </div>
        ))}
        {thinking && <TypingBubble />}
      </div>

      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex flex-wrap gap-2">
          {STARTERS.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="px-3 py-1.5 rounded-full border border-surface-border text-sm text-brand-ink-soft hover:bg-surface-sunken transition"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={e => { e.preventDefault(); send(input); }}
        className="border-t border-surface-border p-4 flex items-center gap-3"
      >
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="How are you feeling?"
          className="flex-1"
        />
        <Button type="submit" variant="gold" size="md" disabled={!input.trim() || thinking} className="px-4">
          <Send className="h-4 w-4" strokeWidth={1.5} />
        </Button>
      </form>
    </Card>
  );
}
