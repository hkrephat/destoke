"use client";

import { useState } from "react";
import { MessageSquare, Plus, Search } from "lucide-react";
import { ChatThreadItem, PostItem, UserRole } from "@/types/destoke";
import { ServerRail } from "@/components/layout/ServerRail";
import { FeedCard } from "@/components/feed/FeedCard";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { ApplyModal } from "@/components/feed/ApplyModal";
import { ProjectServerView } from "@/components/workspace/ProjectServerView";
import { ProfileBentoView } from "@/components/profile/ProfileBentoView";
import { InboxDrawerPanel } from "@/components/inbox/InboxDrawerPanel";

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

const INITIAL_THREADS: ChatThreadItem[] = [
  {
    id: "t-1",
    name: "Maya Chen",
    role: "DESIGNER",
    topic: "Orbit Dashboard Handoff",
    unread: true,
    messages: [
      {
        id: "msg-1",
        sender: "Maya Chen",
        role: "DESIGNER",
        time: "12:45",
        text: "Hey Arif, the dark UI spacing tokens for Orbit are ready.",
      },
    ],
  },
  {
    id: "t-2",
    name: "Alex Morgan",
    role: "CLIENT",
    topic: "Local Marketplace MVP",
    messages: [
      {
        id: "msg-2",
        sender: "Alex Morgan",
        role: "CLIENT",
        time: "11:20",
        text: "Core buyer/seller flow is mapped out. Ready when you are.",
      },
    ],
  },
];

function getNowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

export default function DestokeHome() {
  const [activeNav, setActiveNav] = useState("feed");
  const [isChatListOpen, setIsChatListOpen] = useState(false);

  const [filter, setFilter] = useState<"all" | "job" | "showcase">("all");
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [appliedPostIds, setAppliedPostIds] = useState<string[]>([]);

  const [threads, setThreads] = useState<ChatThreadItem[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    INITIAL_THREADS[0]?.id ?? null
  );

  const isFeedMode = activeNav === "feed" || activeNav === "jobs";
  const isProfileMode = activeNav === "profile";

  const handleAddPost = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleApplicationSubmit = (payload: {
    postId: string;
    senderName: string;
    senderRole: UserRole;
    note: string;
    portfolioUrl: string;
  }) => {
    setAppliedPostIds((prev) =>
      prev.includes(payload.postId) ? prev : [...prev, payload.postId]
    );

    const targetPost = posts.find((p) => p.id === payload.postId);
    if (!targetPost) return;

    const text = payload.portfolioUrl
      ? `${payload.note}\nLink: ${payload.portfolioUrl}`
      : payload.note;

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: payload.senderName,
      role: payload.senderRole,
      time: getNowTime(),
      text,
      isSelf: true,
    };

    setThreads((prev) => {
      const existing = prev.find((t) => t.name === targetPost.author);
      if (existing) {
        setActiveThreadId(existing.id);
        return prev.map((t) =>
          t.id === existing.id ? { ...t, messages: [...t.messages, newMsg] } : t
        );
      }
      const newId = `thread-${Date.now()}`;
      setActiveThreadId(newId);
      return [
        {
          id: newId,
          name: targetPost.author,
          role: targetPost.role,
          topic: targetPost.title,
          messages: [newMsg],
        },
        ...prev,
      ];
    });
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
            ...t,
            messages: [
              ...t.messages,
              {
                id: `reply-${Date.now()}`,
                sender: "Arif Rahman",
                role: "DEV",
                time: getNowTime(),
                text,
                isSelf: true,
              },
            ],
          }
          : t
      )
    );
  };

  const visiblePosts = posts.filter((p) => {
    const matchesNav = activeNav !== "jobs" || p.type === "job";
    const matchesTab = filter === "all" || p.type === filter;
    const matchesQuery =
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.stack.some((s) => s.toLowerCase().includes(query.toLowerCase()));
    return matchesNav && matchesTab && matchesQuery;
  });

  const unreadCount = threads.filter((t) => t.unread).length;

  return (
    <div className="h-screen w-full bg-[#0A0C10] text-slate-100 flex overflow-hidden">
      <ServerRail activeNav={activeNav} onSelectNav={setActiveNav} />

      {isFeedMode && (
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-12 px-6 border-b border-[#222736] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Destoke</span>
              <span className="text-slate-600">/</span>
              <span className="font-medium text-slate-100 capitalize">
                {activeNav}
              </span>
            </div>

            <button
              type="button"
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
                      type="button"
                      onClick={() =>
                        setFilter(tab.id as "all" | "job" | "showcase")
                      }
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
        <ProjectServerView
          serverName={activeNav.replace("-", " ")}
          onOpenProfile={() => setActiveNav("profile")}
        />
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

      {isChatListOpen && (
        <InboxDrawerPanel
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onSendMessage={handleSendMessage}
          onClose={() => setIsChatListOpen(false)}
        />
      )}

      <button
        type="button"
        onClick={() => {
          setThreads((prev) => prev.map((t) => ({ ...t, unread: false })));
          setIsChatListOpen((prev) => !prev);
        }}
        title="Chats & Inbox"
        className="fixed bottom-4 right-4 z-40 w-10 h-10 rounded-lg bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-200 flex items-center justify-center shadow-lg transition-colors"
      >
        <MessageSquare className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#6366F1] text-[10px] font-mono text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}