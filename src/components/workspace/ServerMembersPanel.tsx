"use client";

import React, { useEffect, useState } from "react";
import {
    AtSign,
    Copy,
    Flag,
    MessageSquare,
    MoreHorizontal,
    User,
    UserMinus,
    Volume2,
    VolumeX,
    Check,
} from "lucide-react";
import { ServerMember } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

interface ServerMembersPanelProps {
    members: ServerMember[];
    onToggleMute: (memberId: string) => void;
    onKickMember: (memberId: string) => void;
    onReportMember: (memberId: string) => void;
    onOpenProfile: (member: ServerMember) => void;
    onMentionMember?: (member: ServerMember) => void;
    onDirectMessageMember?: (member: ServerMember) => void;
}

const STATUS_DOT: Record<ServerMember["status"], string> = {
    online: "bg-[#23A55A]",
    voice: "bg-[#6366F1]",
    idle: "bg-[#F0B232]",
};

export function ServerMembersPanel({
    members,
    onToggleMute,
    onKickMember,
    onReportMember,
    onOpenProfile,
    onMentionMember,
    onDirectMessageMember,
}: ServerMembersPanelProps) {
    const [menuState, setMenuState] = useState<{
        member: ServerMember;
        x: number;
        y: number;
    } | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        if (!menuState) return;
        const handleClose = () => setMenuState(null);
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMenuState(null);
        };
        window.addEventListener("click", handleClose);
        window.addEventListener("keydown", handleKey);
        return () => {
            window.removeEventListener("click", handleClose);
            window.removeEventListener("keydown", handleKey);
        };
    }, [menuState]);

    const openMenuForMember = (
        e: React.MouseEvent,
        member: ServerMember
    ) => {
        e.preventDefault();
        e.stopPropagation();

        const menuWidth = 204;
        const menuHeight = 290;
        const x = Math.max(12, Math.min(e.clientX - menuWidth, window.innerWidth - menuWidth - 12));
        const y = Math.max(12, Math.min(e.clientY, window.innerHeight - menuHeight - 12));

        setMenuState({ member, x, y });
    };

    const onlineMembers = members.filter((m) => m.status !== "idle");
    const awayMembers = members.filter((m) => m.status === "idle");

    const handleCopyUserId = async (memberId: string) => {
        try {
            await navigator.clipboard.writeText(memberId);
            setCopiedId(memberId);
            setTimeout(() => setCopiedId(null), 1500);
        } catch {
            // ignore clipboard errors
        }
    };

    const renderMemberRow = (member: ServerMember) => {
        const isMenuOpen = menuState?.member.id === member.id;
        return (
            <div
                key={member.id}
                onClick={(e) => openMenuForMember(e, member)}
                onContextMenu={(e) => openMenuForMember(e, member)}
                className={`group flex items-center justify-between gap-2 px-2 py-1.5 rounded-md cursor-pointer select-none transition-colors ${isMenuOpen
                        ? "bg-[#1E2330] text-white"
                        : "text-slate-300 hover:bg-[#171B26] hover:text-slate-100"
                    }`}
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-8 h-8 rounded-full bg-[#171B26] border border-[#262C3D] flex items-center justify-center text-[11px] font-mono font-semibold text-slate-200 shrink-0">
                        {member.name.slice(0, 2).toUpperCase()}
                        <span
                            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#11141C] ${STATUS_DOT[member.status]
                                }`}
                        />
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-medium truncate">
                                {member.name}
                            </span>
                            <RoleBadge role={member.role} />
                        </div>
                        <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                            <span className="truncate">{member.headline}</span>
                            {member.isMuted && (
                                <span className="text-amber-400 font-mono text-[10px] shrink-0">
                                    • Muted
                                </span>
                            )}
                            {member.isReported && (
                                <span className="text-red-400 font-mono text-[10px] shrink-0">
                                    • Flagged
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={(e) => openMenuForMember(e, member)}
                    title="Member options"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-white hover:bg-[#0A0C10] transition-opacity shrink-0"
                >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
            </div>
        );
    };

    return (
        <aside className="w-60 shrink-0 bg-[#11141C] border-l border-[#222736] flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-2.5 py-3 pr-10 space-y-4">
                {members.length === 0 ? (
                    <div className="py-10 px-3 text-center text-xs text-slate-500">
                        No active members yet.
                    </div>
                ) : (
                    <>
                        {onlineMembers.length > 0 && (
                            <div>
                                <div className="px-2 mb-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                                    Online — {onlineMembers.length}
                                </div>
                                <div className="space-y-0.5">
                                    {onlineMembers.map(renderMemberRow)}
                                </div>
                            </div>
                        )}

                        {awayMembers.length > 0 && (
                            <div>
                                <div className="px-2 mb-1.5 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                                    Away — {awayMembers.length}
                                </div>
                                <div className="space-y-0.5">
                                    {awayMembers.map(renderMemberRow)}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Discord-style Floating Member Context Menu */}
            {menuState && (
                <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ top: menuState.y, left: menuState.x }}
                    className="fixed z-50 w-52 rounded-lg bg-[#0D1017] border border-[#262C3D] shadow-2xl p-1.5 text-xs text-slate-200"
                >
                    <div className="px-2 py-1.5 mb-1 border-b border-[#222736] flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-100 truncate">
                            {menuState.member.name}
                        </span>
                        <RoleBadge role={menuState.member.role} />
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            onOpenProfile(menuState.member);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#5865F2] hover:text-white flex items-center justify-between transition-colors"
                    >
                        <span>Profile</span>
                        <User className="w-3.5 h-3.5 opacity-80" />
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onMentionMember?.(menuState.member);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#5865F2] hover:text-white flex items-center justify-between transition-colors"
                    >
                        <span>Mention</span>
                        <AtSign className="w-3.5 h-3.5 opacity-80" />
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onDirectMessageMember?.(menuState.member);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#5865F2] hover:text-white flex items-center justify-between transition-colors"
                    >
                        <span>Message</span>
                        <MessageSquare className="w-3.5 h-3.5 opacity-80" />
                    </button>

                    <div className="my-1 h-px bg-[#222736]" />

                    <button
                        type="button"
                        onClick={() => {
                            onToggleMute(menuState.member.id);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#171B26] text-slate-200 flex items-center justify-between transition-colors"
                    >
                        <span>{menuState.member.isMuted ? "Unmute" : "Mute"}</span>
                        {menuState.member.isMuted ? (
                            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                            <VolumeX className="w-3.5 h-3.5 opacity-80" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onReportMember(menuState.member.id);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#171B26] text-amber-300 flex items-center justify-between transition-colors"
                    >
                        <span>{menuState.member.isReported ? "Reported" : "Report"}</span>
                        <Flag className="w-3.5 h-3.5" />
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            onKickMember(menuState.member.id);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#DA373C] text-[#F23F43] hover:text-white flex items-center justify-between transition-colors"
                    >
                        <span>Kick</span>
                        <UserMinus className="w-3.5 h-3.5" />
                    </button>

                    <div className="my-1 h-px bg-[#222736]" />

                    <button
                        type="button"
                        onClick={() => {
                            void handleCopyUserId(menuState.member.id);
                            setMenuState(null);
                        }}
                        className="w-full px-2.5 py-1.5 rounded hover:bg-[#5865F2] hover:text-white flex items-center justify-between text-slate-300 transition-colors"
                    >
                        <span>
                            {copiedId === menuState.member.id ? "Copied ID" : "Copy User ID"}
                        </span>
                        {copiedId === menuState.member.id ? (
                            <Check className="w-3.5 h-3.5" />
                        ) : (
                            <Copy className="w-3.5 h-3.5 opacity-80" />
                        )}
                    </button>
                </div>
            )}
        </aside>
    );
}