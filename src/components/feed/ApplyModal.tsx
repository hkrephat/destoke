"use client";

import React, { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { PostItem, UserRole } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

interface ApplyModalProps {
    post: PostItem | null;
    onClose: () => void;
    onSubmitApplication: (payload: {
        postId: string;
        senderName: string;
        senderRole: UserRole;
        note: string;
        portfolioUrl: string;
    }) => void;
}

export function ApplyModal({
    post,
    onClose,
    onSubmitApplication,
}: ApplyModalProps) {
    const [senderName, setSenderName] = useState("Arif Rahman");
    const [senderRole, setSenderRole] = useState<UserRole>("DEV");
    const [portfolioUrl, setPortfolioUrl] = useState("https://github.com/hkrephat");
    const [note, setNote] = useState("");
    const [submitted, setSubmitted] = useState(false);

    if (!post) return null;

    const isJob = post.type === "job";

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!note.trim()) return;

        onSubmitApplication({
            postId: post.id,
            senderName: senderName.trim() || "Member",
            senderRole,
            note: note.trim(),
            portfolioUrl: portfolioUrl.trim(),
        });

        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setNote("");
            onClose();
        }, 1100);
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-[#11141C] border border-[#222736] text-slate-100 overflow-hidden">
                {/* Header */}
                <div className="h-12 px-5 border-b border-[#222736] flex items-center justify-between">
                    <span className="text-sm font-semibold">
                        {isJob ? "Apply to Brief" : "Message / Collaborate"}
                    </span>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Target Post Summary */}
                <div className="px-5 py-3.5 bg-[#0A0C10]/70 border-b border-[#222736]">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-200">
                            {post.author}
                        </span>
                        <RoleBadge role={post.role} />
                        {post.budget && (
                            <span className="ml-auto text-[11px] font-mono text-[#10B981]">
                                {post.budget}
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{post.title}</p>
                </div>

                {submitted ? (
                    <div className="p-8 text-center">
                        <CheckCircle2 className="w-7 h-7 text-[#10B981] mx-auto mb-2" />
                        <p className="text-sm font-medium text-slate-100">
                            {isJob ? "Application sent" : "Message sent"}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            {post.author} will see your response in Destoke.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    value={senderName}
                                    onChange={(e) => setSenderName(e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                    Your Role
                                </label>
                                <select
                                    value={senderRole}
                                    onChange={(e) => setSenderRole(e.target.value as UserRole)}
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                >
                                    <option value="DEV">DEV</option>
                                    <option value="DESIGNER">DESIGNER</option>
                                    <option value="CLIENT">CLIENT</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                GitHub / Portfolio / Link
                            </label>
                            <input
                                type="text"
                                value={portfolioUrl}
                                onChange={(e) => setPortfolioUrl(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                                {isJob ? "Short Pitch & Availability" : "Message"}
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder={
                                    isJob
                                        ? "Share relevant experience, estimated turnaround, and questions..."
                                        : "Ask about the project, design system, or collaboration..."
                                }
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-[#6366F1] resize-none"
                            />
                        </div>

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
                                {isJob ? "Send Application" : "Send Message"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}