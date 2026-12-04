"use client";

import React, { useState } from "react";
import { Search, Send, SquarePen, X, ArrowLeft } from "lucide-react";
import { RoleBadge } from "@/components/shared/RoleBadge";
import type { ChatThreadItem, UserRole } from "@/types/destoke";

interface InboxDrawerPanelProps {
    threads: ChatThreadItem[];
    activeThreadId: string | null;
    onSelectThread: (id: string) => void;
    onSendMessage: (threadId: string, text: string) => Promise<void> | void;
    onStartNewChat: (payload: {
        recipientName: string;
        recipientRole: UserRole;
        topic: string;
        text: string;
    }) => Promise<string | null> | string | null;
    onClose: () => void;
    isSending?: boolean;
}

export function InboxDrawerPanel({
    threads,
    activeThreadId,
    onSelectThread,
    onSendMessage,
    onStartNewChat,
    onClose,
    isSending = false,
}: InboxDrawerPanelProps) {
    const [tab, setTab] = useState<"all" | "unread">("all");
    const [searchText, setSearchText] = useState("");
    const [openChatId, setOpenChatId] = useState<string | null>(null);
    const [isComposing, setIsComposing] = useState(false);

    const [draft, setDraft] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [recipientRole, setRecipientRole] = useState<UserRole>("DEV");
    const [topic, setTopic] = useState("");
    const [composeText, setComposeText] = useState("");

    const filteredThreads = threads.filter((t) => {
        const matchesTab = tab === "all" || Boolean(t.unread);
        const q = searchText.trim().toLowerCase();
        const lastText = t.messages[t.messages.length - 1]?.text.toLowerCase() || "";
        const matchesSearch =
            !q ||
            t.name.toLowerCase().includes(q) ||
            t.topic.toLowerCase().includes(q) ||
            lastText.includes(q);
        return matchesTab && matchesSearch;
    });

    const activeThread =
        threads.find((t) => t.id === (openChatId || activeThreadId)) || null;

    const handleOpenSingleChat = (id: string) => {
        setIsComposing(false);
        onSelectThread(id);
        setOpenChatId(id);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim() || !activeThread || isSending) return;
        const messageToSend = draft.trim();
        setDraft("");
        await onSendMessage(activeThread.id, messageToSend);
    };

    const handleCreateNewChat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!recipientName.trim() || !composeText.trim() || isSending) return;

        const createdId = await onStartNewChat({
            recipientName: recipientName.trim(),
            recipientRole,
            topic: topic.trim() || `Direct chat with ${recipientName.trim()}`,
            text: composeText.trim(),
        });

        setRecipientName("");
        setTopic("");
        setComposeText("");
        setIsComposing(false);

        if (createdId) {
            setOpenChatId(createdId);
        }
    };

    return (
        <div className="fixed bottom-16 right-4 z-40 w-[330px] sm:w-[350px] max-h-[calc(100vh-110px)] rounded-xl bg-[#11141C] border border-[#222736] shadow-2xl flex flex-col overflow-hidden">
            {isComposing ? (
                <>
                    <div className="h-12 px-3.5 border-b border-[#222736] flex items-center justify-between bg-[#0D1017]">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsComposing(false)}
                                className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                                title="Back to Chats"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                            <span className="text-xs font-semibold text-slate-100">
                                New Direct Message
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <form onSubmit={handleCreateNewChat} className="p-3.5 space-y-2.5 overflow-y-auto">
                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Recipient Name
                            </label>
                            <input
                                type="text"
                                required
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                placeholder="e.g. Nadia Karim"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                    Role
                                </label>
                                <select
                                    value={recipientRole}
                                    onChange={(e) => setRecipientRole(e.target.value as UserRole)}
                                    className="w-full px-2 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                >
                                    <option value="DEV">DEV</option>
                                    <option value="DESIGNER">DESIGNER</option>
                                    <option value="CLIENT">CLIENT</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Project / Sprint"
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Message
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={composeText}
                                onChange={(e) => setComposeText(e.target.value)}
                                placeholder="Write your message..."
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1] resize-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSending}
                            className="w-full py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                        >
                            <span>{isSending ? "Sending..." : "Start Live Chat"}</span>
                            <Send className="w-3 h-3" />
                        </button>
                    </form>
                </>
            ) : openChatId && activeThread ? (
                <>
                    <div className="h-12 px-3.5 border-b border-[#222736] flex items-center justify-between bg-[#0D1017]">
                        <div className="flex items-center gap-2 min-w-0">
                            <button
                                type="button"
                                onClick={() => setOpenChatId(null)}
                                className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                                title="Back to Chats"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-100 truncate">
                                        {activeThread.name}
                                    </span>
                                    <RoleBadge role={activeThread.role} />
                                </div>
                                <div className="text-[10px] font-mono text-slate-500 truncate">
                                    {activeThread.topic}
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#0A0C10]/60">
                        {activeThread.messages.length > 0 ? (
                            activeThread.messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`rounded-lg border p-2.5 text-xs ${msg.isSelf
                                            ? "bg-[#6366F1]/15 border-[#6366F1]/35 ml-6"
                                            : "bg-[#11141C] border-[#222736] mr-6"
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-[11px] font-semibold text-slate-200">
                                            {msg.sender}
                                        </span>
                                        <span className="text-[10px] font-mono text-slate-500">
                                            {msg.time}
                                        </span>
                                    </div>
                                    <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                                        {msg.text}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="py-8 text-center text-xs text-slate-500">
                                No messages in this thread yet.
                            </div>
                        )}
                    </div>

                    <form
                        onSubmit={handleSend}
                        className="p-2.5 border-t border-[#222736] bg-[#11141C]"
                    >
                        <div className="flex items-center gap-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] focus-within:border-[#6366F1] px-2.5 py-1.5">
                            <input
                                type="text"
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                placeholder={`Message ${activeThread.name}...`}
                                className="flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                            />
                            <button
                                type="submit"
                                disabled={isSending}
                                className="p-1.5 rounded bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white"
                            >
                                <Send className="w-3 h-3" />
                            </button>
                        </div>
                    </form>
                </>
            ) : (
                <>
                    <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-100">Chats</h2>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setIsComposing(true)}
                                title="New direct message"
                                className="p-1.5 rounded-full text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                            >
                                <SquarePen className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                title="Close"
                                className="p-1.5 rounded-full text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="px-4 pb-2.5">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#171B26] border border-[#222736] focus-within:border-[#6366F1]">
                            <Search className="w-3.5 h-3.5 text-slate-500" />
                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search Destoke Chats"
                                className="bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none w-full"
                            />
                        </div>
                    </div>

                    <div className="px-4 pb-2 flex items-center gap-1.5">
                        {[
                            { id: "all", label: "All" },
                            { id: "unread", label: "Unread" },
                        ].map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setTab(item.id as "all" | "unread")}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${tab === item.id
                                        ? "bg-[#6366F1]/20 text-indigo-300"
                                        : "text-slate-400 hover:bg-[#171B26] hover:text-slate-200"
                                    }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
                        {filteredThreads.length > 0 ? (
                            filteredThreads.map((thread) => {
                                const lastMsg = thread.messages[thread.messages.length - 1];
                                return (
                                    <button
                                        key={thread.id}
                                        type="button"
                                        onClick={() => handleOpenSingleChat(thread.id)}
                                        className="w-full flex items-center gap-3 p-2.5 rounded-xl text-left hover:bg-[#171B26] transition-colors"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-[#171B26] border border-[#222736] flex items-center justify-center text-xs font-mono font-semibold text-slate-200 shrink-0">
                                            {thread.name.slice(0, 2).toUpperCase()}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <span className="text-xs font-semibold text-slate-100 truncate">
                                                        {thread.name}
                                                    </span>
                                                    <RoleBadge role={thread.role} />
                                                </div>
                                                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                                    {lastMsg?.time || ""}
                                                </span>
                                            </div>

                                            <p className="text-xs text-slate-400 truncate mt-0.5">
                                                {lastMsg?.text || thread.topic}
                                            </p>
                                        </div>

                                        {thread.unread && (
                                            <span className="w-2 h-2 rounded-full bg-[#6366F1] shrink-0" />
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="py-8 text-center text-xs text-slate-500">
                                No conversations found.
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}