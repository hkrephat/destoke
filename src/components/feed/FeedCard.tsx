import { ArrowRight, ArrowUpRight, CheckCircle2, MessageSquare } from "lucide-react";
import { PostItem } from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";

interface FeedCardProps {
    post: PostItem;
    onApply?: (post: PostItem) => void;
    hasApplied?: boolean;
}

export function FeedCard({ post, onApply, hasApplied }: FeedCardProps) {
    const isJob = post.type === "job";

    return (
        <article className="rounded-xl bg-[#11141C] border border-[#222736] hover:border-[#2E354A] p-5 transition-colors">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#171B26] border border-[#222736] flex items-center justify-center text-xs font-mono font-semibold text-slate-200">
                        {post.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-100">{post.author}</span>
                            <RoleBadge role={post.role} />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {post.headline} • {post.timeAgo}
                        </p>
                    </div>
                </div>

                {post.isAvailable && (
                    <span className="text-[11px] font-mono text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/20 px-2 py-0.5 rounded">
                        ● Open to work
                    </span>
                )}
            </div>

            {/* Content */}
            <h2 className="text-base font-semibold text-slate-100 mt-4">{post.title}</h2>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{post.description}</p>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-[#222736]">
                <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        {isJob ? "BUDGET" : "ROLE"}
                    </div>
                    <div className="text-xs font-mono text-slate-200 mt-1">
                        {isJob ? post.budget : post.headline}
                    </div>
                </div>

                <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        {isJob ? "TIMELINE" : "PROJECT"}
                    </div>
                    <div className="text-xs font-mono text-slate-200 mt-1">
                        {isJob ? post.timeline : post.projectTag}
                    </div>
                </div>

                <div className="col-span-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        STACK
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                        {post.stack.map((tech) => (
                            <span
                                key={tech}
                                className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#171B26] border border-[#222736] text-slate-300"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#222736]/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>{isJob ? "Verified client" : "Portfolio verified"}</span>
                </div>

                <div className="flex items-center gap-2">
                    {!isJob && (
                        <button className="px-3 py-1.5 rounded-md text-xs text-slate-300 hover:text-white hover:bg-[#171B26] flex items-center gap-1 transition-colors">
                            <span>View portfolio</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <button
                        onClick={() => onApply?.(post)}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${hasApplied
                                ? "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30"
                                : "bg-[#6366F1] hover:bg-[#5558E6] text-white"
                            }`}
                    >
                        {hasApplied ? (
                            <span>Sent ✓</span>
                        ) : isJob ? (
                            <>
                                <span>Apply</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </>
                        ) : (
                            <>
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Hire / Message</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}