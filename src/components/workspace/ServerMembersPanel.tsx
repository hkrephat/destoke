"use client";

import React, { useState } from "react";
import {
    Flag,
    UserCheck,
    UserMinus,
    Volume2,
    VolumeX,
    ExternalLink,
} from "lucide-react";
import { ServerMember } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

interface ServerMembersPanelProps {
    members: ServerMember[];
    onToggleMute: (memberId: string) => void;
    onKickMember: (memberId: string) => void;
    onReportMember: (memberId: string) => void;
    onOpenProfile: (member: ServerMember) => void;
}

const STATUS_META: Record<
    ServerMember["status"],
    { label: string; dotClass: string }
> = {
    online: { label: "Online", dotClass: "bg-[#10B981]" },
    voice: { label: "In Room", dotClass: "bg-[#6366F1]" },
    idle: { label: "Away", dotClass: "bg-amber-400" },
};

export function ServerMembersPanel({
    members,
    onToggleMute,
    onKickMember,
    onReportMember,
    onOpenProfile,
}: ServerMembersPanelProps) {
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
        members[0]?.id ?? null
    );

    const selectedMember =
        members.find((m) => m.id === selectedMemberId) || null;

    return (
        <aside className="w-64 shrink-0 bg-[#11141C] border-l border-[#222736] flex flex-col overflow-hidden">
            <div className="h-12 px-4 border-b border-[#222736] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">Members</span>
                <span className="text-[10px] font-mono text-slate-500">
                    {members.length} active
                </span>
            </div>

            {/* Selected Member Quick Action Card */}
            {selectedMember && (
                <div className="p-3 border-b border-[#222736] bg-[#0D1017] space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-slate-100 truncate">
                                    {selectedMember.name}
                                </span>
                                <RoleBadge role={selectedMember.role} />
                            </div>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {selectedMember.headline}
                            </p>
                        </div>

                        <button
                            onClick={() => onOpenProfile(selectedMember)}
                            title="Open full profile"
                            className="p-1.5 rounded-md bg-[#171B26] hover:bg-[#1F2534] border border-[#222736] text-indigo-300 shrink-0"
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            onClick={() => onToggleMute(selectedMember.id)}
                            className={`flex-1 py-1 px-2 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1 transition-colors ${selectedMember.isMuted
                                    ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                                    : "bg-[#171B26] border-[#222736] text-slate-300 hover:text-white"
                                }`}
                        >
                            {selectedMember.isMuted ? (
                                <>
                                    <VolumeX className="w-3 h-3" />
                                    <span>Unmute</span>
                                </>
                            ) : (
                                <>
                                    <Volume2 className="w-3 h-3" />
                                    <span>Mute</span>
                                </>
                            )}
                        </button>

                        <button
                            onClick={() => onReportMember(selectedMember.id)}
                            className={`py-1 px-2 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1 transition-colors ${selectedMember.isReported
                                    ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                                    : "bg-[#171B26] border-[#222736] text-slate-300 hover:text-amber-300"
                                }`}
                            title="Report member"
                        >
                            <Flag className="w-3 h-3" />
                            <span>{selectedMember.isReported ? "Reported" : "Report"}</span>
                        </button>

                        <button
                            onClick={() => {
                                onKickMember(selectedMember.id);
                                setSelectedMemberId(null);
                            }}
                            className="py-1 px-2 rounded-md border border-red-500/25 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                            title="Kick from server"
                        >
                            <UserMinus className="w-3 h-3" />
                            <span>Kick</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Member List */}
            <div className="flex-1 overflow-y-auto p-2.5 pr-12 space-y-1">
                {members.map((member) => {
                    const isSelected = selectedMember?.id === member.id;
                    const statusInfo = STATUS_META[member.status];

                    return (
                        <div
                            key={member.id}
                            onClick={() => setSelectedMemberId(member.id)}
                            className={`group rounded-lg p-2 border cursor-pointer transition-colors ${isSelected
                                    ? "bg-[#171B26] border-[#6366F1]/40"
                                    : "border-transparent hover:bg-[#171B26]/60"
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="relative w-7 h-7 rounded-md bg-[#0A0C10] border border-[#222736] flex items-center justify-center text-[10px] font-mono font-semibold text-slate-200 shrink-0">
                                        {member.name.slice(0, 2).toUpperCase()}
                                        <span
                                            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#11141C] ${statusInfo.dotClass}`}
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-xs font-medium text-slate-100 truncate">
                                                {member.name}
                                            </span>
                                            <RoleBadge role={member.role} />
                                        </div>
                                        <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5">
                                            <span>{statusInfo.label}</span>
                                            {member.isMuted && (
                                                <span className="text-amber-400">• Muted</span>
                                            )}
                                            {member.isReported && (
                                                <span className="text-red-400">• Flagged</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenProfile(member);
                                    }}
                                    title={`View ${member.name}'s profile`}
                                    className="p-1 rounded text-slate-500 hover:text-indigo-300 hover:bg-[#0A0C10] transition-colors shrink-0"
                                >
                                    <UserCheck className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </aside>
    );
}