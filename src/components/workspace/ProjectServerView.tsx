"use client";

import React, { useState } from "react";
import {
    Hash,
    Mic,
    MicOff,
    MonitorOff,
    MonitorUp,
    Send,
    Volume2,
} from "lucide-react";
import { ServerChannel, ServerChatMessage } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

const CHANNELS: ServerChannel[] = [
    { id: "general", name: "general", type: "text" },
    { id: "ui-specs", name: "ui-specs", type: "text" },
    { id: "backend-api", name: "backend-api", type: "text" },
    { id: "critique-room", name: "Design Critique", type: "voice", isLive: true },
];

const INITIAL_MESSAGES: ServerChatMessage[] = [
    {
        id: "m1",
        author: "Maya Chen",
        role: "DESIGNER",
        timestamp: "13:02",
        content: "Updated the dashboard card grid and spacing tokens for the handoff.",
    },
    {
        id: "m2",
        author: "Alex Morgan",
        role: "CLIENT",
        timestamp: "13:04",
        content: "Looks clean. Ready for the developer pass once the screen share wraps up.",
    },
];

export function ProjectServerView({ serverName }: { serverName: string }) {
    const [activeChannelId, setActiveChannelId] = useState("critique-room");
    const [isSharing, setIsSharing] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [messages, setMessages] = useState<ServerChatMessage[]>(INITIAL_MESSAGES);
    const [draft, setDraft] = useState("");

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim()) return;

        const now = new Date();
        const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
        ).padStart(2, "0")}`;

        setMessages((prev) => [
            ...prev,
            {
                id: `msg-${Date.now()}`,
                author: "Arif Rahman",
                role: "DEV",
                timestamp,
                content: draft.trim(),
            },
        ]);
        setDraft("");
    };

    return (
        <div className="flex-1 flex min-w-0 overflow-hidden">
            {/* Channel Sidebar */}
            <aside className="w-56 shrink-0 bg-[#11141C] border-r border-[#222736] flex flex-col justify-between">
                <div>
                    <div className="h-12 px-4 border-b border-[#222736] flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-100 truncate capitalize">
                            {serverName}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#171B26] text-slate-400">
                            ACTIVE
                        </span>
                    </div>

                    <div className="p-2.5 space-y-1">
                        <div className="px-2 mb-1 text-[10px] font-mono uppercase text-slate-500">
                            Channels & Rooms
                        </div>
                        {CHANNELS.map((ch) => {
                            const active = ch.id === activeChannelId;
                            return (
                                <button
                                    key={ch.id}
                                    onClick={() => setActiveChannelId(ch.id)}
                                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors ${active
                                            ? "bg-[#6366F1]/15 text-indigo-200 font-medium"
                                            : "text-slate-400 hover:bg-[#171B26] hover:text-slate-200"
                                        }`}
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        {ch.type === "text" ? (
                                            <Hash className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                        ) : (
                                            <Volume2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                                        )}
                                        <span className="truncate">{ch.name}</span>
                                    </span>
                                    {ch.isLive && (
                                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25">
                                            LIVE
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-3 border-t border-[#222736] bg-[#0D1017] flex items-center justify-between">
                    <div>
                        <div className="text-xs font-medium text-slate-200">Arif Rahman</div>
                        <div className="text-[10px] font-mono text-[#10B981]">DEV • Connected</div>
                    </div>
                    <button
                        onClick={() => setIsMuted((m) => !m)}
                        title={isMuted ? "Unmute" : "Mute"}
                        className={`p-1.5 rounded-md border ${isMuted
                                ? "bg-red-500/15 border-red-500/30 text-red-400"
                                : "bg-[#11141C] border-[#222736] text-slate-300"
                            }`}
                    >
                        {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    </button>
                </div>
            </aside>

            {/* Screen Share Stage */}
            <section className="flex-1 flex flex-col min-w-0 bg-[#0A0C10]">
                <header className="h-12 px-4 border-b border-[#222736] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 capitalize">{serverName}</span>
                        <span className="text-slate-600">/</span>
                        <span className="font-medium text-slate-100">Design Critique</span>
                    </div>

                    <button
                        onClick={() => setIsSharing((s) => !s)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${isSharing
                                ? "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30"
                                : "bg-[#6366F1] hover:bg-[#5558E6] text-white"
                            }`}
                    >
                        {isSharing ? (
                            <>
                                <MonitorOff className="w-3.5 h-3.5" />
                                <span>Stop Share</span>
                            </>
                        ) : (
                            <>
                                <MonitorUp className="w-3.5 h-3.5" />
                                <span>Share Screen</span>
                            </>
                        )}
                    </button>
                </header>

                <div className="flex-1 p-4 overflow-y-auto flex flex-col">
                    <div className="flex-1 rounded-xl bg-[#11141C] border border-[#222736] p-5 flex flex-col justify-between">
                        {isSharing ? (
                            <>
                                <div className="flex items-center justify-between border-b border-[#222736] pb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-slate-100">Maya Chen</span>
                                        <RoleBadge role="DESIGNER" />
                                        <span className="text-xs text-slate-500">— Live UI Walkthrough</span>
                                    </div>
                                    <span className="text-[11px] font-mono text-slate-400">1080p • 60fps</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-5">
                                    <div className="rounded-lg bg-[#0A0C10] border border-[#222736] p-3.5">
                                        <div className="text-[10px] font-mono text-slate-500">SPRINT SCOPE</div>
                                        <div className="text-sm font-mono font-semibold text-slate-100 mt-1">
                                            MVP Core Flow
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-[#0A0C10] border border-[#222736] p-3.5">
                                        <div className="text-[10px] font-mono text-slate-500">DESIGN TOKENS</div>
                                        <div className="text-sm font-mono font-semibold text-[#10B981] mt-1">
                                            Synced (8px Grid)
                                        </div>
                                    </div>
                                    <div className="rounded-lg bg-[#0A0C10] border border-[#222736] p-3.5">
                                        <div className="text-[10px] font-mono text-slate-500">ACTIVE TEAM</div>
                                        <div className="text-sm font-mono font-semibold text-slate-100 mt-1">
                                            Dev • Designer • Client
                                        </div>
                                    </div>
                                </div>

                                <div className="text-[11px] font-mono text-slate-500">
                                    Channel selected: {activeChannelId}
                                </div>
                            </>
                        ) : (
                            <div className="m-auto text-center">
                                <p className="text-sm font-medium text-slate-200">No active screen share</p>
                                <p className="text-xs text-slate-500 mt-1">
                                    Click "Share Screen" above to start a presentation preview.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Right Room Chat */}
            <aside className="w-72 shrink-0 bg-[#11141C] border-l border-[#222736] flex flex-col">
                <div className="h-12 px-4 border-b border-[#222736] flex items-center text-xs font-semibold text-slate-100">
                    Room Chat
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
                    {messages.map((msg) => (
                        <div key={msg.id}>
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs font-semibold text-slate-200 truncate">
                                        {msg.author}
                                    </span>
                                    <RoleBadge role={msg.role} />
                                </div>
                                <span className="text-[10px] font-mono text-slate-500">{msg.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{msg.content}</p>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSend} className="p-3 border-t border-[#222736] bg-[#0D1017]">
                    <div className="flex items-center gap-1.5 rounded-lg bg-[#11141C] border border-[#222736] focus-within:border-[#6366F1] px-2.5 py-1.5">
                        <input
                            type="text"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder="Message team..."
                            className="flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="p-1.5 rounded bg-[#6366F1] hover:bg-[#5558E6] text-white"
                        >
                            <Send className="w-3 h-3" />
                        </button>
                    </div>
                </form>
            </aside>
        </div>
    );
}