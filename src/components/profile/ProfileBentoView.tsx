"use client";

import React from "react";
import { ArrowUpRight, CheckCircle2, FolderGit2, MapPin, Sparkles } from "lucide-react";
import { RoleBadge } from "@/components/shared/RoleBadge";

const SKILLS = [
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Flutter",
    "Node.js",
    "Firebase",
    "Git / GitHub",
];

const FEATURED_PROJECTS = [
    {
        name: "Destoke",
        role: "Creator & Full-Stack",
        summary: "Hybrid LinkedIn + Discord workspace for devs, designers, and clients.",
        stack: "Next.js • TypeScript • Tailwind",
        status: "In Progress",
    },
    {
        name: "TourneyTap",
        role: "Bot & Platform Builder",
        summary: "Tournament registration workflow with automated Discord server setup.",
        stack: "Node.js • discord.js",
        status: "Prototype",
    },
    {
        name: "Orakii",
        role: "Mobile App Developer",
        summary: "Marketplace app with buyer/seller flows and Firebase backend.",
        stack: "Flutter • Dart • Firebase",
        status: "Active",
    },
];

export function ProfileBentoView() {
    return (
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0A0C10]">
            {/* Top Bar */}
            <header className="h-12 px-6 border-b border-[#222736] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Destoke</span>
                    <span className="text-slate-600">/</span>
                    <span className="font-medium text-slate-100">Profile & Portfolio</span>
                </div>

                <span className="text-[11px] font-mono text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-2 py-0.5 rounded">
                    ● Open to Collaborate
                </span>
            </header>

            {/* Bento Grid Body */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Identity Card */}
                    <section className="md:col-span-8 rounded-xl bg-[#11141C] border border-[#222736] p-5 flex flex-col justify-between">
                        <div>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3.5">
                                    <div className="w-12 h-12 rounded-lg bg-[#171B26] border border-[#222736] flex items-center justify-center text-sm font-mono font-semibold text-slate-100">
                                        AR
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-base font-semibold text-slate-100">
                                                Arif Rahman
                                            </h1>
                                            <RoleBadge role="DEV" />
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Full-Stack Developer & AI-Assisted Builder
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 bg-[#171B26] border border-[#222736] px-2 py-1 rounded">
                                    <MapPin className="w-3 h-3 text-slate-500" />
                                    Bangladesh
                                </span>
                            </div>

                            <p className="text-xs text-slate-300 mt-4 leading-relaxed">
                                Building clean web platforms, Discord automation tools, and Flutter
                                applications with modular architecture and sharp dark-mode interfaces.
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#222736]">
                            <div>
                                <div className="text-[10px] font-mono uppercase text-slate-500">
                                    PROJECTS
                                </div>
                                <div className="text-sm font-mono font-semibold text-slate-100 mt-0.5">
                                    3 Active
                                </div>
                            </div>
                            <div>
                                <div className="text-[10px] font-mono uppercase text-slate-500">
                                    PRIMARY FOCUS
                                </div>
                                <div className="text-sm font-mono font-semibold text-slate-100 mt-0.5">
                                    Web & Apps
                                </div>
                            </div>
                            <div>
                                <div className="text-[10px] font-mono uppercase text-slate-500">
                                    WORKFLOW
                                </div>
                                <div className="text-sm font-mono font-semibold text-[#10B981] mt-0.5">
                                    Modular
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Tech Stack Card */}
                    <section className="md:col-span-4 rounded-xl bg-[#11141C] border border-[#222736] p-5 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                                    TECH STACK & TOOLS
                                </span>
                                <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {SKILLS.map((skill) => (
                                    <span
                                        key={skill}
                                        className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#171B26] border border-[#222736] text-slate-300"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#222736] flex items-center gap-1.5 text-[11px] text-slate-400">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>GitHub & workspace synced</span>
                        </div>
                    </section>

                    {/* Featured Projects Bento Row */}
                    <section className="md:col-span-12 rounded-xl bg-[#11141C] border border-[#222736] p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <FolderGit2 className="w-4 h-4 text-[#6366F1]" />
                                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                                    FEATURED PROJECTS
                                </h2>
                            </div>
                            <span className="text-[11px] font-mono text-slate-500">
                                {FEATURED_PROJECTS.length} Pinned
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                            {FEATURED_PROJECTS.map((proj) => (
                                <div
                                    key={proj.name}
                                    className="rounded-lg bg-[#0A0C10] border border-[#222736] p-4 flex flex-col justify-between"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-semibold text-slate-100">
                                                {proj.name}
                                            </span>
                                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#171B26] border border-[#222736] text-slate-300">
                                                {proj.status}
                                            </span>
                                        </div>
                                        <p className="text-[11px] font-mono text-indigo-300 mt-0.5">
                                            {proj.role}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            {proj.summary}
                                        </p>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-[#222736] flex items-center justify-between text-[11px] font-mono text-slate-500">
                                        <span className="truncate">{proj.stack}</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}