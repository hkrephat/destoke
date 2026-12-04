"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { PostItem, UserRole } from "@/types/destoke";

interface CreatePostModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreatePost: (post: PostItem) => void;
}

export function CreatePostModal({
    isOpen,
    onClose,
    onCreatePost,
}: CreatePostModalProps) {
    const [postType, setPostType] = useState<"job" | "showcase">("job");
    const [author, setAuthor] = useState("Arif Rahman");
    const [headline, setHeadline] = useState("Full-Stack Developer");
    const [role, setRole] = useState<UserRole>("DEV");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [budget, setBudget] = useState("$500 • Fixed");
    const [timeline, setTimeline] = useState("1-2 weeks");
    const [projectTag, setProjectTag] = useState("Destoke / MVP");
    const [stackInput, setStackInput] = useState("Next.js, TypeScript, Tailwind");
    const [isAvailable, setIsAvailable] = useState(true);

    if (!isOpen) return null;

    const handleTypeSwitch = (type: "job" | "showcase") => {
        setPostType(type);
        if (type === "job") {
            setRole("CLIENT");
            setHeadline("Project Founder");
        } else {
            setRole("DEV");
            setHeadline("Software Developer");
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;

        const stack = stackInput
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);

        const newPost: PostItem = {
            id: `post-${Date.now()}`,
            type: postType,
            author: author.trim() || "Anonymous",
            headline: headline.trim() || "Member",
            role,
            timeAgo: "Just now",
            title: title.trim(),
            description: description.trim(),
            budget: postType === "job" ? budget.trim() : undefined,
            timeline: postType === "job" ? timeline.trim() : undefined,
            projectTag: postType === "showcase" ? projectTag.trim() : undefined,
            stack: stack.length > 0 ? stack : ["General"],
            isAvailable: postType === "showcase" ? isAvailable : undefined,
        };

        onCreatePost(newPost);
        setTitle("");
        setDescription("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-xl bg-[#11141C] border border-[#222736] text-slate-100 overflow-hidden">
                {/* Modal Header */}
                <div className="h-12 px-5 border-b border-[#222736] flex items-center justify-between">
                    <span className="text-sm font-semibold">Create New Post</span>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {/* Post Type Switcher */}
                    <div className="grid grid-cols-2 gap-2 bg-[#0A0C10] p-1 rounded-lg border border-[#222736]">
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch("job")}
                            className={`py-1.5 rounded-md text-xs font-medium transition-colors ${postType === "job"
                                    ? "bg-[#171B26] text-slate-100 border border-[#222736]"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            Hiring / Job Brief (Client)
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTypeSwitch("showcase")}
                            className={`py-1.5 rounded-md text-xs font-medium transition-colors ${postType === "showcase"
                                    ? "bg-[#171B26] text-slate-100 border border-[#222736]"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            Work / Showcase (Dev & Design)
                        </button>
                    </div>

                    {/* Author & Role Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                Headline
                            </label>
                            <input
                                type="text"
                                value={headline}
                                onChange={(e) => setHeadline(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                Role Badge
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}
                                className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            >
                                <option value="CLIENT">CLIENT</option>
                                <option value="DEV">DEV</option>
                                <option value="DESIGNER">DESIGNER</option>
                            </select>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                            Title
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={
                                postType === "job"
                                    ? "e.g. Need a Flutter + Firebase developer for MVP"
                                    : "e.g. Built a low-latency chat & screen share UI"
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-[#6366F1]"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                            Details
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Scope, requirements, deliverables, or technical notes..."
                            className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-[#6366F1] resize-none"
                        />
                    </div>

                    {/* Conditional Metadata Fields */}
                    {postType === "job" ? (
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                    Budget
                                </label>
                                <input
                                    type="text"
                                    value={budget}
                                    onChange={(e) => setBudget(e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                    Timeline
                                </label>
                                <input
                                    type="text"
                                    value={timeline}
                                    onChange={(e) => setTimeline(e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                            <div>
                                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                    Project / Domain Tag
                                </label>
                                <input
                                    type="text"
                                    value={projectTag}
                                    onChange={(e) => setProjectTag(e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-300 pt-4 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={isAvailable}
                                    onChange={(e) => setIsAvailable(e.target.checked)}
                                    className="rounded border-[#222736] bg-[#0A0C10] text-[#6366F1]"
                                />
                                <span>Open to work / collaboration</span>
                            </label>
                        </div>
                    )}

                    {/* Stack Tags */}
                    <div>
                        <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                            Tech / Tools (comma separated)
                        </label>
                        <input
                            type="text"
                            value={stackInput}
                            onChange={(e) => setStackInput(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#222736]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-3.5 py-1.5 rounded-lg bg-[#171B26] hover:bg-[#1E2332] border border-[#222736] text-xs text-slate-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-1.5 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium transition-colors"
                        >
                            Publish Post
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}