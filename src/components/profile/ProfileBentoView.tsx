"use client";

import React, { useState } from "react";
import {
    Briefcase,
    Code2,
    Edit3,
    ExternalLink,
    FolderGit2,
    Globe,
    Link2,
    LogIn,
    MapPin,
    Plus,
    Sparkles,
    Trash2,
    UserPlus,
} from "lucide-react";
import { RoleBadge } from "@/components/shared/RoleBadge";
import {
    addUserWorkPost,
    AuthenticatedProfile,
    ProfileWorkItem,
    removeUserWorkPost,
} from "@/services/authService";

interface ProfileBentoViewProps {
    profile: AuthenticatedProfile | null;
    onEditProfile: () => void;
    onOpenAuth: (mode: "login" | "signup") => void;
    onProfileUpdated?: (updated: AuthenticatedProfile) => void;
}

function normalizeUrl(rawValue: string, fallbackPrefix?: string): string | null {
    const cleaned = rawValue.trim();
    if (!cleaned) return null;
    if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
        return cleaned;
    }
    const withoutLeadingSlash = cleaned.replace(/^\/+/, "");
    if (fallbackPrefix) {
        return `${fallbackPrefix}${withoutLeadingSlash}`;
    }
    return `https://${withoutLeadingSlash}`;
}

export function ProfileBentoView({
    profile,
    onEditProfile,
    onOpenAuth,
    onProfileUpdated,
}: ProfileBentoViewProps) {
    const [isAddingWork, setIsAddingWork] = useState(false);
    const [workTitle, setWorkTitle] = useState("");
    const [workSummary, setWorkSummary] = useState("");
    const [workStack, setWorkStack] = useState("");
    const [workLink, setWorkLink] = useState("");
    const [workStatus, setWorkStatus] = useState("Shipped");
    const [submittingWork, setSubmittingWork] = useState(false);
    const [workError, setWorkError] = useState<string | null>(null);

    if (!profile) {
        return (
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0A0C10]">
                <header className="h-12 px-6 border-b border-[#222736] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500">Destoke</span>
                        <span className="text-slate-600">/</span>
                        <span className="font-medium text-slate-100">Profile</span>
                    </div>
                </header>

                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="max-w-md w-full rounded-xl bg-[#11141C] border border-[#222736] p-6 text-center space-y-3">
                        <h2 className="text-sm font-semibold text-slate-100">
                            Sign in to view your Destoke profile
                        </h2>
                        <p className="text-xs text-slate-400">
                            Connect with Google or Email to set up your profile, links, and
                            work posts.
                        </p>
                        <div className="pt-1 flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => onOpenAuth("login")}
                                className="px-3.5 py-2 rounded-lg bg-[#171B26] hover:bg-[#1E2433] border border-[#222736] text-slate-200 text-xs font-medium flex items-center gap-1.5"
                            >
                                <LogIn className="w-3.5 h-3.5" />
                                <span>Log In</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => onOpenAuth("signup")}
                                className="px-3.5 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5"
                            >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Sign Up with Google</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    const initials = profile.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const connectionItems = [
        {
            key: "github",
            label: "GitHub",
            raw: profile.connections?.github || "",
            href: normalizeUrl(
                profile.connections?.github || "",
                "https://github.com/"
            ),
            icon: Code2,
        },
        {
            key: "facebook",
            label: "Facebook",
            raw: profile.connections?.facebook || "",
            href: normalizeUrl(
                profile.connections?.facebook || "",
                "https://facebook.com/"
            ),
            icon: Globe,
        },
        {
            key: "linkedin",
            label: "LinkedIn",
            raw: profile.connections?.linkedin || "",
            href: normalizeUrl(
                profile.connections?.linkedin || "",
                "https://linkedin.com/in/"
            ),
            icon: Briefcase,
        },
        {
            key: "website",
            label: "Website",
            raw: profile.connections?.website || "",
            href: normalizeUrl(profile.connections?.website || ""),
            icon: Link2,
        },
    ].filter((item) => Boolean(item.href));

    const workItems: ProfileWorkItem[] = profile.projects || [];

    const handleCreateWork = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!workTitle.trim() || !workSummary.trim()) {
            setWorkError("Please enter both a work title and short summary.");
            return;
        }

        setSubmittingWork(true);
        setWorkError(null);

        try {
            const stack = workStack
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

            const nextProjects = await addUserWorkPost(profile.uid, workItems, {
                title: workTitle,
                summary: workSummary,
                stack,
                link: workLink,
                status: workStatus,
            });

            onProfileUpdated?.({
                ...profile,
                projects: nextProjects,
            });

            setWorkTitle("");
            setWorkSummary("");
            setWorkStack("");
            setWorkLink("");
            setWorkStatus("Shipped");
            setIsAddingWork(false);
        } catch (err) {
            const msg =
                err instanceof Error ? err.message : "Failed to publish work post.";
            setWorkError(msg);
        } finally {
            setSubmittingWork(false);
        }
    };

    const handleDeleteWork = async (workId: string) => {
        const nextProjects = await removeUserWorkPost(
            profile.uid,
            workItems,
            workId
        );
        onProfileUpdated?.({
            ...profile,
            projects: nextProjects,
        });
    };

    return (
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0A0C10]">
            <header className="h-12 px-6 border-b border-[#222736] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Destoke</span>
                    <span className="text-slate-600">/</span>
                    <span className="font-medium text-slate-100">Profile & Portfolio</span>
                </div>

                <div className="flex items-center gap-2">
                    {profile.isOpenToWork && (
                        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25 hidden sm:inline">
                            ● Open to Collaborate
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsAddingWork((v) => !v)}
                        className="px-3 py-1 rounded-md bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Post Work</span>
                    </button>
                    <button
                        type="button"
                        onClick={onEditProfile}
                        className="px-3 py-1 rounded-md bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Profile</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-5xl mx-auto space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 rounded-xl bg-[#11141C] border border-[#222736] p-5 flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-12 h-12 rounded-xl bg-[#171B26] border border-[#222736] flex items-center justify-center font-mono text-sm font-bold text-slate-100 shrink-0">
                                        {initials || "ME"}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-base font-semibold text-slate-100 truncate">
                                                {profile.name}
                                            </h1>
                                            <RoleBadge role={profile.role} />
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                                            {profile.headline || "Add a headline in Edit Profile"}
                                        </p>
                                    </div>
                                </div>

                                {profile.location && (
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-[#0A0C10] border border-[#222736] px-2.5 py-1 rounded-md shrink-0">
                                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                                        <span>{profile.location}</span>
                                    </div>
                                )}
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed mt-4">
                                {profile.bio ||
                                    "No bio added yet. Click Edit Profile to describe what you build or collaborate on."}
                            </p>

                            <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#222736]">
                                <div>
                                    <div className="text-[10px] font-mono uppercase text-slate-500">
                                        Email
                                    </div>
                                    <div className="text-xs font-medium text-slate-100 mt-0.5 truncate">
                                        {profile.email}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono uppercase text-slate-500">
                                        Posted Work
                                    </div>
                                    <div className="text-xs font-semibold text-slate-100 mt-0.5">
                                        {workItems.length} Items
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono uppercase text-slate-500">
                                        Connections
                                    </div>
                                    <div className="text-xs font-semibold text-[#10B981] mt-0.5">
                                        {connectionItems.length} Linked
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl bg-[#11141C] border border-[#222736] p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                                        Tech Stack & Tools
                                    </span>
                                    <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
                                </div>

                                {profile.skills.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5">
                                        {profile.skills.map((skill) => (
                                            <span
                                                key={skill}
                                                className="px-2.5 py-1 rounded-md bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-200"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        No skills listed yet. Add your stack via Edit Profile.
                                    </p>
                                )}
                            </div>

                            <div className="pt-3 border-t border-[#222736]">
                                <div className="flex items-center justify-between mb-2.5">
                                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        <Link2 className="w-3.5 h-3.5 text-[#6366F1]" />
                                        <span>Connections</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={onEditProfile}
                                        className="text-[11px] text-indigo-300 hover:underline"
                                    >
                                        Manage
                                    </button>
                                </div>

                                {connectionItems.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {connectionItems.map((item) => {
                                            const IconComponent = item.icon;
                                            return (
                                                <a
                                                    key={item.key}
                                                    href={item.href || "#"}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0A0C10] hover:bg-[#171B26] border border-[#222736] text-xs text-slate-200 transition-colors"
                                                >
                                                    <span className="flex items-center gap-2 min-w-0">
                                                        <IconComponent className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="font-medium shrink-0">
                                                            {item.label}
                                                        </span>
                                                        <span className="text-[11px] font-mono text-slate-500 truncate">
                                                            {item.raw}
                                                        </span>
                                                    </span>
                                                    <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
                                                </a>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        No GitHub, Facebook, or social links added yet.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Member Work Posts Section */}
                    <section className="rounded-xl bg-[#11141C] border border-[#222736] p-5 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <FolderGit2 className="w-4 h-4 text-[#6366F1]" />
                                <h2 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                                    Work & Projects
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsAddingWork((v) => !v)}
                                className="px-3 py-1.5 rounded-lg bg-[#171B26] hover:bg-[#1F2534] border border-[#222736] text-xs font-medium text-indigo-300 flex items-center gap-1.5"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{isAddingWork ? "Close Form" : "Add Work Post"}</span>
                            </button>
                        </div>

                        {isAddingWork && (
                            <form
                                onSubmit={handleCreateWork}
                                className="rounded-xl bg-[#0A0C10] border border-[#222736] p-4 space-y-3"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="sm:col-span-2">
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Project / Work Title
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={workTitle}
                                            onChange={(e) => setWorkTitle(e.target.value)}
                                            placeholder="e.g. Real-time Tournament Bot"
                                            className="w-full px-3 py-2 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Status
                                        </label>
                                        <input
                                            type="text"
                                            value={workStatus}
                                            onChange={(e) => setWorkStatus(e.target.value)}
                                            placeholder="Shipped / In Progress"
                                            className="w-full px-3 py-2 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                        What did you build or deliver?
                                    </label>
                                    <textarea
                                        rows={2}
                                        required
                                        value={workSummary}
                                        onChange={(e) => setWorkSummary(e.target.value)}
                                        placeholder="Describe what you built, your role, and key features..."
                                        className="w-full px-3 py-2 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1] resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Stack (comma separated)
                                        </label>
                                        <input
                                            type="text"
                                            value={workStack}
                                            onChange={(e) => setWorkStack(e.target.value)}
                                            placeholder="Next.js, Firebase, Tailwind"
                                            className="w-full px-3 py-2 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Repo / Live Link (optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={workLink}
                                            onChange={(e) => setWorkLink(e.target.value)}
                                            placeholder="https://github.com/..."
                                            className="w-full px-3 py-2 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        />
                                    </div>
                                </div>

                                {workError && (
                                    <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                                        {workError}
                                    </div>
                                )}

                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddingWork(false)}
                                        className="px-3 py-1.5 rounded-lg bg-[#171B26] text-slate-300 text-xs font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submittingWork}
                                        className="px-4 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white text-xs font-medium"
                                    >
                                        {submittingWork ? "Posting..." : "Publish Work"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {workItems.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                {workItems.map((work) => {
                                    const cleanHref = work.link ? normalizeUrl(work.link) : null;
                                    return (
                                        <article
                                            key={work.id}
                                            className="rounded-xl bg-[#0A0C10] border border-[#222736] p-4 flex flex-col justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="text-sm font-semibold text-slate-100">
                                                        {work.title}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#171B26] text-indigo-300 border border-[#222736]">
                                                            {work.status}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleDeleteWork(work.id)}
                                                            title="Remove work post"
                                                            className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-[#171B26]"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>

                                                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                                                    {work.summary}
                                                </p>
                                            </div>

                                            <div className="space-y-2.5 pt-2 border-t border-[#222736]">
                                                {work.stack.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {work.stack.map((tech) => (
                                                            <span
                                                                key={tech}
                                                                className="px-2 py-0.5 rounded bg-[#11141C] border border-[#222736] text-[10px] font-mono text-slate-400"
                                                            >
                                                                {tech}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                                                    <span>{work.createdAtLabel}</span>
                                                    {cleanHref && (
                                                        <a
                                                            href={cleanHref}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-indigo-300 hover:underline flex items-center gap-1"
                                                        >
                                                            <span>View Link</span>
                                                            <ExternalLink className="w-3 h-3" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-xl bg-[#0A0C10] border border-[#222736] p-6 text-center text-xs text-slate-400">
                                No work posted on this profile yet. Click &ldquo;Add Work Post&rdquo; to
                                share what you have built.
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}