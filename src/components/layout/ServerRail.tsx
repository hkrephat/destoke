"use client";

import React from "react";
import {
    Code2,
    FolderKanban,
    Hash,
    Home,
    Plus,
    User,
    Zap,
} from "lucide-react";

interface ServerRailProps {
    activeNav: string;
    onSelectNav: (nav: string) => void;
    userName?: string;
    userAvatarUrl?: string;
}

const NAV_ITEMS = [
    { id: "feed", label: "Home Feed", icon: Home },
    { id: "jobs", label: "Work & Gigs", icon: FolderKanban },
    { id: "buildspace", label: "Buildspace", icon: Code2 },
    { id: "design-guild", label: "Design Guild", icon: Hash },
    { id: "founder-hub", label: "Founder Hub", icon: Zap },
];

export function ServerRail({
    activeNav,
    onSelectNav,
    userName,
    userAvatarUrl,
}: ServerRailProps) {
    const isProfileActive = activeNav === "profile";
    const initials = (userName || "ME")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <nav className="w-14 shrink-0 bg-[#0D1017] border-r border-[#222736] flex flex-col items-center justify-between py-3 select-none">
            <div className="flex flex-col items-center gap-2">
                {NAV_ITEMS.map((item) => {
                    const IconComponent = item.icon;
                    const active = activeNav === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelectNav(item.id)}
                            title={item.label}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${active
                                    ? "bg-[#6366F1] text-white shadow-sm"
                                    : "bg-[#11141C] text-slate-400 hover:bg-[#171B26] hover:text-slate-100 border border-[#222736]"
                                }`}
                        >
                            <IconComponent className="w-4 h-4" />
                        </button>
                    );
                })}

                <button
                    type="button"
                    onClick={() => onSelectNav("buildspace")}
                    title="Open Server"
                    className="w-10 h-10 rounded-xl bg-[#11141C] hover:bg-[#171B26] border border-dashed border-[#2A3145] text-slate-400 hover:text-indigo-300 flex items-center justify-center transition-colors cursor-pointer mt-1"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Bottom Profile Icon */}
            <button
                type="button"
                onClick={() => onSelectNav("profile")}
                title={userName ? `${userName} — Profile` : "Profile"}
                className={`w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden transition-colors cursor-pointer ${isProfileActive
                        ? "ring-2 ring-[#6366F1] bg-[#171B26] text-white"
                        : "bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-300"
                    }`}
            >
                {userAvatarUrl ? (
                    <img
                        src={userAvatarUrl}
                        alt={userName || "Profile"}
                        className="w-full h-full object-cover"
                    />
                ) : userName ? (
                    <span className="text-[11px] font-mono font-semibold">
                        {initials}
                    </span>
                ) : (
                    <User className="w-4 h-4" />
                )}
            </button>
        </nav>
    );
}