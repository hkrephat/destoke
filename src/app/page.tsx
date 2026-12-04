"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { PostItem } from "@/types/destoke";
import { ServerRail } from "@/components/layout/ServerRail";
import { FeedCard } from "@/components/feed/FeedCard";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { ApplyModal } from "@/components/feed/ApplyModal";
import { ProjectServerView } from "@/components/workspace/ProjectServerView";
import { ProfileBentoView } from "@/components/profile/ProfileBentoView";

const INITIAL_POSTS: PostItem[] = [
  {
    id: "1",
    type: "job",
    author: "Alex Morgan",
    headline: "Founder at Launchlab",
    role: "CLIENT",
    timeAgo: "2h ago",
    title: "Build an MVP that makes local shopping effortless",
    description:
      "Looking for a Flutter developer to bring a local marketplace to life. Core flows include authentication, product discovery, and a simple checkout. Figma designs are ready.",
    budget: "$800 • Fixed",
    timeline: "2-3 weeks",
    stack: ["Flutter", "Firebase", "Figma"],
  },
  {
    id: "2",
    type: "showcase",
    author: "Maya Chen",
    headline: "Product Designer",
    role: "DESIGNER",
    timeAgo: "4h ago",
    title: "A little less noise. A lot more clarity.",
    description:
      "Meet Orbit — a dark-first finance dashboard system built with 8px grid tokens and clean data visualization.",
    projectTag: "Orbit / Fintech",
    stack: ["Figma", "Design System"],
    isAvailable: true,
  },
];

export default function DestokeHome() {
  const [activeNav, setActiveNav] = useState("feed");
  const [filter, setFilter] = useState<"all" | "job" | "showcase">("all");
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [appliedPostIds, setAppliedPostIds] = useState<string[]>([]);

  const isFeedMode = activeNav === "feed" || activeNav === "jobs";
  const isProfileMode = activeNav === "profile";

  const handleAddPost = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleApplicationSubmit = ({ postId }: { postId: string }) => {
    setAppliedPostIds((prev) => (prev.includes(postId) ? prev : [...prev, postId]));
  };

  const visiblePosts = posts.filter((p) => {
    const matchesNav = activeNav !== "jobs" || p.type === "job";
    const matchesTab = filter === "all" || p.type === filter;
    const matchesQuery =
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.stack.some((s) => s.toLowerCase().includes(query.toLowerCase()));
    return matchesNav && matchesTab && matchesQuery;
  });

  return (
    <div className="h-screen w-full bg-[#0A0C10] text-slate-100 flex overflow-hidden">
      <ServerRail activeNav={activeNav} onSelectNav={setActiveNav} />

      {isFeedMode && (
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-12 px-6 border-b border-[#222736] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Destoke</span>
              <span className="text-slate-600">/</span>
              <span className="font-medium text-slate-100 capitalize">{activeNav}</span>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3 py-1.5 rounded-md bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Post</span>
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-1 bg-[#11141C] border border-[#222736] p-1 rounded-lg w-fit">
                  {[
                    { id: "all", label: "All Posts" },
                    { id: "job", label: "Hiring" },
                    { id: "showcase", label: "Showcase" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setFilter(tab.id as "all" | "job" | "showcase")}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${filter === tab.id
                        ? "bg-[#171B26] text-slate-100"
                        : "text-slate-400 hover:text-slate-200"
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#11141C] border border-[#222736] focus-within:border-[#6366F1] w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search stack or title..."
                    className="bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none w-full"
                  />
                </div>
              </div>

              <div className="space-y-4">
                {visiblePosts.length > 0 ? (
                  visiblePosts.map((post) => (
                    <FeedCard
                      key={post.id}
                      post={post}
                      onApply={setSelectedPost}
                      hasApplied={appliedPostIds.includes(post.id)}
                    />
                  ))
                ) : (
                  <div className="rounded-xl bg-[#11141C] border border-[#222736] p-8 text-center text-xs text-slate-400">
                    No posts match your current filter or search.
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {isProfileMode && <ProfileBentoView />}

      {!isFeedMode && !isProfileMode && (
        <ProjectServerView serverName={activeNav.replace("-", " ")} />
      )}

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreatePost={handleAddPost}
      />

      <ApplyModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onSubmitApplication={handleApplicationSubmit}
      />
    </div>
  );
}