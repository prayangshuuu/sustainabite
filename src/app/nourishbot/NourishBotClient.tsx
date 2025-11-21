"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/retroui/Button";
import { runNourishBotChat, type NourishBotMessage } from "@/app/actions/nourishbot-actions";
import { Loader2, Send, Sparkles, Bot, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

const quickPrompts = [
    "Help me use my leftovers",
    "Plan a budget-friendly dinner",
    "Balance my nutrition this week",
    "Ideas for sharing surplus food",
];

interface NourishBotClientProps {
    userName: string;
}

export default function NourishBotClient({ userName }: NourishBotClientProps) {
    const [messages, setMessages] = useState<NourishBotMessage[]>([
        {
            role: "assistant",
            content: `Hi ${userName.split(" ")[0]}, I'm NourishBot. Tell me what ingredients, goals, or constraints you're working with and I'll help you cut waste, boost nutrition, and save money.`,
        },
    ]);
    const [input, setInput] = useState("");
    const [sessionSummary, setSessionSummary] = useState<string | undefined>(undefined);
    const [isPending, startTransition] = useTransition();
    const chatEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = (text?: string) => {
        const content = (text ?? input).trim();
        if (!content) return;

        const updatedMessages: NourishBotMessage[] = [
            ...messages,
            { role: "user", content },
        ];

        setMessages(updatedMessages);
        if (!text) {
            setInput("");
        }

        startTransition(async () => {
            try {
                const payloadMessages = updatedMessages.slice(-12);
                const response = await runNourishBotChat({
                    messages: payloadMessages,
                    sessionSummary,
                });

                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: response.reply },
                ]);
                if (response.summary) {
                    setSessionSummary(response.summary);
                }
            } catch (error: any) {
                const fallbackMessage =
                    error?.message ||
                    "NourishBot is having trouble right now. Please try again.";
                setMessages((prev) => [
                    ...prev,
                    {
                        role: "assistant",
                        content: fallbackMessage,
                    },
                ]);
                toast.error("NourishBot Error", { description: fallbackMessage });
            }
        });
    };

    return (
        <div className="space-y-6">
            <div className="border-2 border-border rounded-none shadow-2xl bg-gradient-to-b from-background/90 via-background to-muted/40 flex flex-col h-[75vh]">
                <div className="px-6 py-4 border-b-2 border-border flex items-center justify-between bg-card/70 backdrop-blur">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 flex items-center justify-center bg-primary text-primary-foreground border-2 border-border shadow-sm">
                            <Bot className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="font-head font-bold text-2xl text-foreground tracking-tight">
                                NourishBot
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Friendly AI to cut waste, balance meals & save money.
                            </p>
                        </div>
                    </div>
                    <div className="hidden md:flex text-xs uppercase tracking-widest text-muted-foreground gap-6">
                        <span>Food Waste</span>
                        <span>Nutrition</span>
                        <span>Budget</span>
                        <span>Leftovers</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gradient-to-b from-transparent via-background to-background/40">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div className="max-w-[85%] sm:max-w-[70%] space-y-1">
                                <div
                                    className={`text-[11px] font-bold tracking-wide uppercase ${
                                        msg.role === "user"
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                    }`}
                                >
                                    {msg.role === "user" ? (
                                        <span className="flex items-center gap-1">
                                            <UserIcon className="w-3 h-3" /> You
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1">
                                            <Bot className="w-3 h-3" /> NourishBot
                                        </span>
                                    )}
                                </div>
                                <div
                                    className={`rounded-2xl px-4 py-3 border ${
                                        msg.role === "user"
                                            ? "bg-primary text-primary-foreground border-primary/50 shadow-lg shadow-primary/30"
                                            : "bg-card/90 text-foreground border-border"
                                    }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                <div className="border-t-2 border-border bg-card/80 backdrop-blur px-4 py-3 space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {quickPrompts.map((prompt) => (
                            <Button
                                key={prompt}
                                type="button"
                                variant="outline"
                                size="sm"
                                className="rounded-full border-border text-xs tracking-tight"
                                onClick={() => sendMessage(prompt)}
                                disabled={isPending}
                            >
                                <Sparkles className="w-3 h-3 mr-1" /> {prompt}
                            </Button>
                        ))}
                    </div>
                    <div className="flex gap-3 items-end flex-wrap">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            rows={2}
                            className="flex-1 border border-border rounded-none bg-background text-foreground font-medium px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Tell NourishBot what you're working with..."
                        />
                        <Button
                            onClick={() => sendMessage()}
                            disabled={isPending || !input.trim()}
                            className="rounded-none border-2 border-border font-bold flex items-center gap-2 px-6 py-4 bg-primary text-primary-foreground"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Thinking
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" /> Send
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

