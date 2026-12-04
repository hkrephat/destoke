"use client";

import {
    Home,
    Briefcase,
    Code2,
    Hash,
    LayoutGrid,
    Zap,
    Plus,
    User,
} from "lucide-react";

interface ServerRailProps {
    activeNav: string;
    onSelectNav: (id: string) => void;
}

export function ServerRail({ activeNav, onSelectNav }: ServerRailProps) {
    const mainViews = [
        { id: "feed", icon: Home, label: "Workspace Feed" },
        { id: "jobs", icon: Briefcase, label: "Job Board" },
    ];

    const servers = [
        { id: "buildspace", icon: Code2, label: "Buildspace Server" },
        { id: "channels", icon: Hash, label: "Core Channels" },
        { id: "design-collective", icon: LayoutGrid, label: "Design Collective" },
        { id: "indie-hackers", icon: Zap, label: "Indie Hackers" },
    ];

    const isProfileActive = activeNav === "profile";

    return (
        <aside className="w-14 shrink-0 bg-[#0A0C10] border-r border-[#222736] flex flex-col items-center py-3 justify-between select-none">
            <div className="flex flex-col items-center gap-2 w-full">
                {mainViews.map(({ id, icon: Icon, label }) => {
                    const active = activeNav === id;
                    return (
                        <div key={id} className="relative w-full flex justify-center">
                            {active && (
                                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#6366F1]" />
                            )}
                            <button
                                title={label}
                                onClick={() => onSelectNav(id)}
                                className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${active
                                        ? "bg-[#171B26] text-slate-100 border-[#222736]"
                                        : "text-slate-400 border-transparent hover:bg-[#171B26] hover:text-slate-100"
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                            </button>
                        </div>
                    );
                })}

                <div className="w-6 h-px bg-[#222736] my-1.5" />

                {servers.map(({ id, icon: Icon, label }) => {
                    const active = activeNav === id;
                    return (
                        <div key={id} className="relative w-full flex justify-center">
                            {active && (
                                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#6366F1]" />
                            )}
                            <button
                                title={label}
                                onClick={() => onSelectNav(id)}
                                className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${active
                                        ? "bg-[#171B26] text-slate-100 border-[#222736]"
                                        : "text-slate-400 border-transparent hover:bg-[#171B26] hover:text-slate-200"
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                            </button>
                        </div>
                    );
                })}

                <button
                    title="New Server"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-[#171B26] border border-dashed border-[#222736] mt-1 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Bottom Profile Button */}
            <div className="relative w-full flex justify-center">
                {isProfileActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#6366F1]" />
                )}
                <button
                    title="Profile & Portfolio"
                    onClick={() => onSelectNav("profile")}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${isProfileActive
                            ? "bg-[#171B26] text-slate-100 border-[#222736]"
                            : "text-slate-400 border-transparent hover:bg-[#171B26] hover:text-slate-100"
                        }`}
                >
                    <User className="w-4 h-4" />
                </button>
            </div>
        </aside>
    );
}