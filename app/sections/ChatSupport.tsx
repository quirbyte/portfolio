"use client";

import { useEffect, useRef, useState } from "react";
import { BotMessageSquare, Send, Sparkles, X } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
};

const STARTER_PROMPTS = [
  "What's your tech stack?",
  "Tell me about your projects",
  "Are you open to opportunities?",
];

const API_BASE_URL = process.env.NEXT_PUBLIC_CHAT_API_URL;

export default function ChatSupport() {
  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hey! Ask me about my background, projects, or stack.",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, chatOpen]);

  async function sendMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `${Date.now()}-user`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      if (!API_BASE_URL) {
        throw new Error("Missing NEXT_PUBLIC_CHAT_API_URL");
      }

      const res = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to fetch response");
      }

      const assistantMsg: Message = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        text: data.reply ?? "No response received.",
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-error`,
          role: "assistant",
          text: "Couldn't get a response right now. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {chatOpen && (
        <section
          aria-label="Portfolio AI Chat"
          className="flex h-115 w-[calc(100vw-2.5rem)] max-w-90 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-slate-900 shadow-2xl dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#406BE0]/15 text-[#406BE0] dark:bg-blue-400/15 dark:text-blue-300">
                <Sparkles size={15} />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">Ask About Me</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Soumyadip&apos;s Personal Assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#406BE0] text-white dark:bg-blue-400 dark:text-zinc-950"
                      : msg.isError
                      ? "border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                      : "bg-slate-100 text-slate-800 dark:bg-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-100 px-3.5 py-2 text-xs text-slate-500 dark:bg-zinc-900 dark:text-zinc-400">
                  Thinking...
                </div>
              </div>
            )}

            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 transition hover:border-[#406BE0] hover:text-[#406BE0] dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-300 dark:hover:text-blue-300"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200/80 p-2.5 dark:border-white/10"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              disabled={isLoading}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#406BE0] focus:outline-none disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-blue-300"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#406BE0] text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-blue-400 dark:text-zinc-950"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        aria-expanded={chatOpen}
        aria-label={chatOpen ? "Close chat assistant" : "Open chat assistant"}
        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#406BE0] text-white shadow-lg transition hover:scale-105 active:scale-95 dark:bg-blue-300 dark:text-black"
      >
        {chatOpen ? <X size={20} /> : <BotMessageSquare size={20} />}
      </button>
    </div>
  );
}