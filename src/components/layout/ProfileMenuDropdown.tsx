"use client";

import React, { useEffect, useRef, useState } from "react";
import {
    Edit3,
    FolderPlus,
    LogIn,
    LogOut,
    MessageSquare,
    RefreshCw,
    User,
} from "lucide-react";
import { AuthenticatedProfile } from "@/services/authService";
import { RoleBadge } from "@/components/shared/RoleBadge";

interface ProfileMenuDropdownProps {
    profile: AuthenticatedProfile | null;
    unreadCount?: number;
    onOpenProfile: () => void;
    onEditProfile: () => void;
    onQuickPostWork: () => void;
    onToggleInbox: () => void;
    onOpenAuth: (mode: "login" | "signup") => void;
    onLogout: () => Promise<void> | void;
}

export function ProfileMenuDropdown({
    profile,
    unreadCount = 0,
    onOpenProfile,
    onEditProfile,
    onQuickPostWork,
    onToggleInbox,
    onOpenAuth,
    onLogout,
}: ProfileMenuDropdownProps) {
    const [open, setOpen] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setImgFailed(false);
    }, [profile?.avatarUrl]);

    useEffect(() => {
        if (!open) return;
        const handleOutside = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleEsc);
        return () => {
            window.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleEsc);
        };
    }, [open]);

    const initials = (profile?.name || "ME")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const showAvatar = Boolean(profile?.avatarUrl?.trim()) && !imgFailed;

    return (
        <div ref={containerRef} className="relative shrink-0">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                title={profile ? `${profile.name} Menu` : "Account Menu"}
                className={`w-8 h-8 rounded-full border flex items-center justify-center overflow-hidden transition-colors cursor-pointer ${open
                        ? "border-[#6366F1] ring-2 ring-[#6366F1]/40 bg-[#171B26] text-white"
                        : "border-[#222736] hover:border-[#343C52] bg-[#11141C] text-slate-200"
                    }`}
            >
                {showAvatar && profile ? (
                    <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                    />
                ) : profile ? (
                    <span className="text-[11px] font-mono font-semibold">
                        {initials}
                    </span>
                ) : (
                    <User className="w-3.5 h-3.5" />
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-[#0D1017] border border-[#262C3D] shadow-2xl p-1.5 text-xs text-slate-200 z-50">
                    {profile ? (
                        <>
                            <div className="px-2.5 py-2 mb-1 border-b border-[#222736]">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-slate-100 truncate">
                                        {profile.name}
                                    </span>
                                    <RoleBadge role={profile.role} />
                                </div>
                                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                    {profile.email}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    onOpenProfile();
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-slate-200 transition-colors cursor-pointer"
                            >
                                <User className="w-3.5 h-3.5 text-slate-400" />
                                <span>Profile</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    onEditProfile();
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-slate-200 transition-colors cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                                <span>Edit Profile</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    onQuickPostWork();
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-slate-200 transition-colors cursor-pointer"
                            >
                                <FolderPlus className="w-3.5 h-3.5 text-slate-400" />
                                <span>Post Work</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    onToggleInbox();
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center justify-between text-slate-200 transition-colors cursor-pointer"
                            >
                                <span className="flex items-center gap-2.5">
                                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Chats & Inbox</span>
                                </span>
                                {unreadCount > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-[#6366F1] text-[10px] font-mono text-white">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            <div className="my-1 h-px bg-[#222736]" />

                            <button
                                type="button"
                                onClick={() => {
                                    onOpenAuth("login");
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-slate-300 transition-colors cursor-pointer"
                            >
                                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                                <span>Switch Account</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    void onLogout();
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#DA373C] text-[#F23F43] hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                <span>Log Out</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    onOpenAuth("login");
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-slate-200 transition-colors cursor-pointer"
                            >
                                <LogIn className="w-3.5 h-3.5 text-slate-400" />
                                <span>Log In</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    onOpenAuth("signup");
                                    setOpen(false);
                                }}
                                className="w-full px-2.5 py-2 rounded-lg hover:bg-[#171B26] flex items-center gap-2.5 text-indigo-300 transition-colors cursor-pointer"
                            >
                                <User className="w-3.5 h-3.5" />
                                <span>Sign Up</span>
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}