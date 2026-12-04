"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    Hash,
    Mic,
    MicOff,
    MonitorOff,
    MonitorUp,
    Send,
    Volume2,
} from "lucide-react";
import {
    ServerChannel,
    ServerChatMessage,
    ServerMember,
} from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { ServerMembersPanel } from "@/components/workspace/ServerMembersPanel";

const CHANNELS: ServerChannel[] = [
    { id: "general", name: "general", type: "text" },
    { id: "ui-specs", name: "ui-specs", type: "text" },
    { id: "backend-api", name: "backend-api", type: "text" },
    { id: "critique-room", name: "Design Critique", type: "voice", isLive: true },
];

const INITIAL_MESSAGES: Record<string, ServerChatMessage[]> = {
    general: [
        {
            id: "g1",
            author: "Alex Morgan",
            role: "CLIENT",
            timestamp: "12:15",
            content: "Welcome to the workspace. Drop quick updates or blockers here.",
        },
        {
            id: "g2",
            author: "Maya Chen",
            role: "DESIGNER",
            timestamp: "12:22",
            content: "Added the dark card layout tokens and spacing rules for the build.",
        },
    ],
    "ui-specs": [
        {
            id: "u1",
            author: "Maya Chen",
            role: "DESIGNER",
            timestamp: "12:40",
            content: "Surface tokens set to #0A0C10, #11141C, and #222736 borders.",
        },
    ],
    "backend-api": [
        {
            id: "b1",
            author: "Arif Rahman",
            role: "DEV",
            timestamp: "12:55",
            content: "Modular state & message types structured for clean API wiring later.",
        },
    ],
    "critique-room": [
        {
            id: "m1",
            author: "Maya Chen",
            role: "DESIGNER",
            timestamp: "13:02",
            content: "Updated the dashboard card grid and spacing tokens for the handoff.",
        },
    ],
};

const INITIAL_MEMBERS: ServerMember[] = [
    {
        id: "mem-1",
        name: "Arif Rahman",
        role: "DEV",
        headline: "Full-Stack Developer",
        status: "online",
    },
    {
        id: "mem-2",
        name: "Maya Chen",
        role: "DESIGNER",
        headline: "Product Designer",
        status: "voice",
    },
    {
        id: "mem-3",
        name: "Alex Morgan",
        role: "CLIENT",
        headline: "Founder at Launchlab",
        status: "online",
    },
    {
        id: "mem-4",
        name: "Tariq Hasan",
        role: "DEV",
        headline: "Flutter & Firebase Dev",
        status: "idle",
    },
];

interface ProjectServerViewProps {
    serverName: string;
    onOpenProfile?: (member?: ServerMember) => void;
}

export function ProjectServerView({
    serverName,
    onOpenProfile,
}: ProjectServerViewProps) {
    const [activeChannelId, setActiveChannelId] = useState("general");
    const [isSharing, setIsSharing] = useState(false);
    const [shareError, setShareError] = useState<string | null>(null);
    const [isMuted, setIsMuted] = useState(false);

    const [messagesByChannel, setMessagesByChannel] = useState<
        Record<string, ServerChatMessage[]>
    >(INITIAL_MESSAGES);
    const [draft, setDraft] = useState("");
    const [members, setMembers] = useState<ServerMember[]>(INITIAL_MEMBERS);
    const [actionNotice, setActionNotice] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const activeChannel =
        CHANNELS.find((c) => c.id === activeChannelId) || CHANNELS[0];
    const isStageVisible = activeChannel.type === "voice" || isSharing;
    const currentMessages = messagesByChannel[activeChannelId] || [];

    const stopScreenShare = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsSharing(false);
    };

    const startScreenShare = async () => {
        setShareError(null);
        if (!navigator.mediaDevices?.getDisplayMedia) {
            setShareError("Screen sharing is not supported in this browser context.");
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { frameRate: { ideal: 60, max: 60 } },
                audio: false,
            });

            const [videoTrack] = stream.getVideoTracks();
            if (videoTrack) {
                videoTrack.onended = () => {
                    stopScreenShare();
                };
            }

            streamRef.current = stream;
            setIsSharing(true);
        } catch {
            setShareError("Screen share was cancelled or blocked by permission.");
        }
    };

    useEffect(() => {
        if (isSharing && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [isSharing]);

    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const handleToggleShare = () => {
        if (isSharing) {
            stopScreenShare();
        } else {
            void startScreenShare();
        }
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim()) return;

        const now = new Date();
        const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
        ).padStart(2, "0")}`;

        const newMsg: ServerChatMessage = {
            id: `msg-${Date.now()}`,
            author: "Arif Rahman",
            role: "DEV",
            timestamp,
            content: draft.trim(),
        };

        setMessagesByChannel((prev) => ({
            ...prev,
            [activeChannelId]: [...(prev[activeChannelId] || []), newMsg],
        }));
        setDraft("");
    };

    const handleToggleMuteMember = (memberId: string) => {
        setMembers((prev) =>
            prev.map((m) => {
                if (m.id !== memberId) return m;
                const nextMuted = !m.isMuted;
                setActionNotice(
                    `${m.name} ${nextMuted ? "muted" : "unmuted"} in ${serverName}.`
                );
                return { ...m, isMuted: nextMuted };
            })
        );
    };

    const handleKickMember = (memberId: string) => {
        const target = members.find((m) => m.id === memberId);
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
        if (target) {
            setActionNotice(`${target.name} removed from ${serverName}.`);
        }
    };

    const handleReportMember = (memberId: string) => {
        setMembers((prev) =>
            prev.map((m) => {
                if (m.id !== memberId) return m;
                setActionNotice(`Report logged for ${m.name}.`);
                return { ...m, isReported: true };
            })
        );
    };

    return (
        <div className="flex-1 flex min-w-0 overflow-hidden">
            {/* Left Channel Sidebar */}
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
                        <div className="text-[10px] font-mono text-[#10B981]">
                            DEV • {isMuted ? "Muted" : "Connected"}
                        </div>
                    </div>
                    <button
                        onClick={() => setIsMuted((m) => !m)}
                        title={isMuted ? "Unmute" : "Mute"}
                        className={`p-1.5 rounded-md border ${isMuted
                                ? "bg-red-500/15 border-red-500/30 text-red-400"
                                : "bg-[#11141C] border-[#222736] text-slate-300"
                            }`}
                    >
                        {isMuted ? (
                            <MicOff className="w-3.5 h-3.5" />
                        ) : (
                            <Mic className="w-3.5 h-3.5" />
                        )}
                    </button>
                </div>
            </aside>

            {/* Center Main Column: Channel Messages (#general) OR Live/Screen Stage */}
            <section className="flex-1 flex flex-col min-w-0 bg-[#0A0C10]">
                <header className="h-12 px-4 border-b border-[#222736] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 text-xs min-w-0">
                        <span className="text-slate-500 capitalize">{serverName}</span>
                        <span className="text-slate-600">/</span>
                        <span className="font-medium text-slate-100 truncate">
                            {activeChannel.name}
                        </span>
                    </div>

                    <button
                        onClick={handleToggleShare}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0 ${isSharing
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

                {actionNotice && (
                    <div className="px-4 py-1.5 bg-[#11141C] border-b border-[#222736] flex items-center justify-between text-[11px] text-indigo-300">
                        <span>{actionNotice}</span>
                        <button
                            onClick={() => setActionNotice(null)}
                            className="text-slate-500 hover:text-slate-200 font-mono"
                        >
                            dismiss
                        </button>
                    </div>
                )}

                {isStageVisible ? (
                    <div className="flex-1 p-4 overflow-y-auto flex flex-col">
                        <div className="flex-1 rounded-xl bg-[#11141C] border border-[#222736] p-4 flex flex-col justify-between">
                            {isSharing ? (
                                <div className="flex-1 flex flex-col">
                                    <div className="flex items-center justify-between border-b border-[#222736] pb-2.5 mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-slate-100">
                                                Arif Rahman
                                            </span>
                                            <RoleBadge role="DEV" />
                                            <span className="text-xs text-[#10B981]">
                                                • Live Stream
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-mono text-slate-400">
                                            60fps • Active
                                        </span>
                                    </div>

                                    <div className="flex-1 rounded-lg bg-[#0A0C10] border border-[#222736] overflow-hidden flex items-center justify-center min-h-[240px]">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="m-auto text-center max-w-sm">
                                    <p className="text-sm font-medium text-slate-200">
                                        {activeChannel.name} Stage
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Click &ldquo;Share Screen&rdquo; above to stream a window, tab, or display.
                                    </p>
                                    {shareError && (
                                        <p className="text-xs text-amber-400 mt-2">{shareError}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {currentMessages.length > 0 ? (
                            currentMessages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className="rounded-xl bg-[#11141C] border border-[#222736] p-3.5"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="w-7 h-7 rounded-md bg-[#171B26] border border-[#222736] flex items-center justify-center text-[10px] font-mono font-semibold text-slate-200 shrink-0">
                                                {msg.author.slice(0, 2).toUpperCase()}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-100 truncate">
                                                {msg.author}
                                            </span>
                                            <RoleBadge role={msg.role} />
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-500">
                                            {msg.timestamp}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-300 mt-2 pl-9 leading-relaxed">
                                        {msg.content}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-xl bg-[#11141C] border border-[#222736] p-8 text-center text-xs text-slate-500">
                                No messages in #{activeChannel.name} yet. Start the conversation below.
                            </div>
                        )}
                    </div>
                )}

                <form
                    onSubmit={handleSend}
                    className="p-3 border-t border-[#222736] bg-[#0D1017] shrink-0"
                >
                    <div className="flex items-center gap-2 rounded-lg bg-[#11141C] border border-[#222736] focus-within:border-[#6366F1] px-3 py-2">
                        <input
                            type="text"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder={`Message #${activeChannel.name}...`}
                            className="flex-1 min-w-0 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="px-3 py-1 rounded bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
                        >
                            <span>Send</span>
                            <Send className="w-3 h-3" />
                        </button>
                    </div>
                </form>
            </section>

            {/* Right Members Sidebar */}
            <ServerMembersPanel
                members={members}
                onToggleMute={handleToggleMuteMember}
                onKickMember={handleKickMember}
                onReportMember={handleReportMember}
                onOpenProfile={(member) => onOpenProfile?.(member)}
            />
        </div>
    );
}