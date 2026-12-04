"use client";

import React, { useState } from "react";
import { Inbox as InboxIcon, Send } from "lucide-react";
import { UserRole } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

export interface InboxMessage {
    id: string;
    sender: string;
    role: UserRole;
    time: string;
    text: string;
    isSelf?: boolean;
}

export interface InboxThread {
    id: string;
    participantName: string;
    participantHeadline: string;
    participantRole: UserRole;
    subject: string;
    unread?: boolean;
    messages: InboxMessage[];
}

interface InboxViewProps {
    threads: InboxThread[];
    activeThreadId: string | null;
    onSelectThread: (id: string) => void;
    onSendReply: (threadId: string, text: string) => void;
}

export function InboxView({
    threads,
    activeThreadId,
    onSelectThread,
    onSendReply,
}: InboxViewProps) {
    const [draft, setDraft] = useState("");

    const activeThread =
        threads.find((t) => t.id === activeThreadId) || threads[0] || null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim() || !activeThread) return;
        onSendReply(activeThread.id, draft.trim());
        setDraft("");
    };

    return (
        <main className="flex-1 flex min-w-0 overflow-hidden bg-[#0A0C10]">
            {/* Left Thread List */}
            <section className="w-80 shrink-0 bg-[#11141C] border-r border-[#222736] flex flex-col">
                <div className="h-12 px-4 border-b border-[#222736] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <InboxIcon className="w-4 h-4 text-[#6366F1]" />
                        <span className="text-xs font-semibold text-slate-100">Inbox</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">
                        {threads.length} threads
                    </span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#222736]/60">
                    {threads.length > 0 ? (
                        threads.map((thread) => {
                            const selected = activeThread?.id === thread.id;
                            const lastMsg = thread.messages[thread.messages.length - 1];

                            return (
                                <button
                                    key={thread.id}
                                    onClick={() => onSelectThread(thread.id)}
                                    className={`w-full text-left p-3.5 transition-colors ${selected ? "bg-[#171B26]" : "hover:bg-[#171B26]/50"
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-xs font-semibold text-slate-100 truncate">
                                                {thread.participantName}
                                            </span>
                                            <RoleBadge role={thread.participantRole} />
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                            {lastMsg?.time || ""}
                                        </span>
                                    </div>

                                    <p className="text-[11px] font-medium text-indigo-300 truncate mt-1">
                                        {thread.subject}
                                    </p>
                                    <p className="text-xs text-slate-400 truncate mt-0.5">
                                        {lastMsg?.text || "No messages yet"}
                                    </p>
                                </button>
                            );
                        })
                    ) : (
                        <div className="p-6 text-center text-xs text-slate-500">
                            No messages yet.
                        </div>
                    )}
                </div>
            </section>

            {/* Right Active Conversation */}
            <section className="flex-1 flex flex-col min-w-0">
                {activeThread ? (
                    <>
                        <header className="h-12 px-5 border-b border-[#222736] flex items-center justify-between shrink-0 bg-[#0A0C10]">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-100 truncate">
                                        {activeThread.participantName}
                                    </span>
                                    <RoleBadge role={activeThread.participantRole} />
                                    <span className="text-xs text-slate-500 truncate hidden sm:inline">
                                        • {activeThread.subject}
                                    </span>
                                </div>
                            </div>
                            <span className="text-[11px] font-mono text-slate-500 hidden md:inline">
                                {activeThread.participantHeadline}
                            </span>
                        </header>

                        <div className="flex-1 overflow-y-auto p-5 space-y-4">
                            {activeThread.messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`rounded-xl border p-3.5 max-w-2xl ${msg.isSelf
                                            ? "ml-auto bg-[#6366F1]/10 border-[#6366F1]/30"
                                            : "bg-[#11141C] border-[#222736]"
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-3 mb-1">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-semibold text-slate-200">
                                                {msg.sender}
                                            </span>
                                            <RoleBadge role={msg.role} />
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-500">
                                            {msg.time}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                                        {msg.text}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="p-3.5 border-t border-[#222736] bg-[#0D1017] shrink-0"
                        >
                            <div className="max-w-3xl mx-auto flex items-center gap-2 rounded-lg bg-[#11141C] border border-[#222736] focus-within:border-[#6366F1] px-3 py-2">
                                <input
                                    type="text"
                                    value={draft}
                                    onChange={(e) => setDraft(e.target.value)}
                                    placeholder={`Reply to ${activeThread.participantName}...`}
                                    className="flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    className="px-3 py-1 rounded bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                                >
                                    <span>Send</span>
                                    <Send className="w-3 h-3" />
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="m-auto text-xs text-slate-500">
                        Select a conversation to start messaging.
                    </div>
                )}
            </section>
        </main>
    );
}