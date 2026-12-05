"use client";

import { useEffect, useRef, useState } from "react";
import { LogIn, LogOut, MessageSquare, Plus, Search, UserPlus } from "lucide-react";
import { ChatThreadItem, PostItem, ServerMember, UserRole } from "@/types/destoke";
import { ServerRail } from "@/components/layout/ServerRail";
import { FeedCard } from "@/components/feed/FeedCard";
import { CreatePostModal } from "@/components/feed/CreatePostModal";
import { ApplyModal } from "@/components/feed/ApplyModal";
import { ProjectServerView } from "@/components/workspace/ProjectServerView";
import { ProfileBentoView } from "@/components/profile/ProfileBentoView";
import { InboxDrawerPanel } from "@/components/inbox/InboxDrawerPanel";
import { AuthModal } from "@/components/auth/AuthModal";
import { ProfileSetupModal } from "@/components/auth/ProfileSetupModal";
import {
  AuthenticatedProfile,
  logoutUser,
  subscribeToAuthProfile,
} from "@/services/authService";
import {
  markThreadRead,
  sendRealtimeDirectMessage,
  sendRealtimeMessage,
  subscribeToThreads,
} from "@/services/realtimeChatService";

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
  const [isChatListOpen, setIsChatListOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<AuthenticatedProfile | null>(
    null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup">(
    "login"
  );
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const pendingAuthActionRef = useRef<(() => Promise<void> | void) | null>(
    null
  );

  const [filter, setFilter] = useState<"all" | "job" | "showcase">("all");
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [appliedPostIds, setAppliedPostIds] = useState<string[]>([]);

  const [threads, setThreads] = useState<ChatThreadItem[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  useEffect(() => {
    const unsubAuth = subscribeToAuthProfile((profile) => {
      setCurrentUser(profile);
      if (profile?.needsProfileSetup) {
        setSetupModalOpen(true);
      }
      if (profile && pendingAuthActionRef.current) {
        const action = pendingAuthActionRef.current;
        pendingAuthActionRef.current = null;
        void action();
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToThreads((liveThreads) => {
      setThreads(liveThreads);
      setActiveThreadId((prev) => prev || liveThreads[0]?.id || null);
    });
    return () => unsubscribe();
  }, []);

  const isFeedMode = activeNav === "feed" || activeNav === "jobs";
  const isProfileMode = activeNav === "profile";

  const requireAuth = (
    action: () => Promise<void> | void,
    mode: "login" | "signup" = "login"
  ) => {
    if (currentUser) {
      void action();
      return;
    }
    pendingAuthActionRef.current = action;
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const openAuth = (mode: "login" | "signup") => {
    pendingAuthActionRef.current = null;
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    await logoutUser();
  };

  const handleAddPost = (newPost: PostItem) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleApplicationSubmit = async (payload: {
    postId: string;
    senderName: string;
    senderRole: UserRole;
    note: string;
    portfolioUrl: string;
  }) => {
    const runApply = async () => {
      setAppliedPostIds((prev) =>
        prev.includes(payload.postId) ? prev : [...prev, payload.postId]
      );

      const targetPost = posts.find((p) => p.id === payload.postId);
      if (!targetPost) return;

      const text = payload.portfolioUrl
        ? `${payload.note}\nLink: ${payload.portfolioUrl}`
        : payload.note;

      setIsSendingMsg(true);
      try {
        const threadId = await sendRealtimeDirectMessage({
          recipientName: targetPost.author,
          recipientRole: targetPost.role,
          topic: targetPost.title,
          senderName: currentUser?.name || payload.senderName,
          senderRole: currentUser?.role || payload.senderRole,
          text,
        });
        setActiveThreadId(threadId);
      } finally {
        setIsSendingMsg(false);
      }
    };

    requireAuth(runApply, "login");
  };

  const handleSendMessage = async (threadId: string, text: string) => {
    requireAuth(async () => {
      if (!currentUser) return;
      setIsSendingMsg(true);
      try {
        await sendRealtimeMessage({
          threadId,
          sender: currentUser.name,
          role: currentUser.role,
          text,
          isSelf: true,
        });
      } finally {
        setIsSendingMsg(false);
      }
    }, "login");
  };

  const handleStartNewChat = async (payload: {
    recipientName: string;
    recipientRole: UserRole;
    topic: string;
    text: string;
  }): Promise<string | null> => {
    if (!currentUser) {
      requireAuth(async () => {
        setIsSendingMsg(true);
        try {
          const threadId = await sendRealtimeDirectMessage({
            recipientName: payload.recipientName,
            recipientRole: payload.recipientRole,
            topic: payload.topic,
            senderName: payload.recipientName,
            senderRole: "DEV",
            text: payload.text,
          });
          setActiveThreadId(threadId);
        } finally {
          setIsSendingMsg(false);
        }
      }, "login");
      return null;
    }

    setIsSendingMsg(true);
    try {
      const threadId = await sendRealtimeDirectMessage({
        recipientName: payload.recipientName,
        recipientRole: payload.recipientRole,
        topic: payload.topic,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: payload.text,
      });
      setActiveThreadId(threadId);
      return threadId;
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleDirectMessageMember = (member: ServerMember) => {
    const existing = threads.find(
      (t) => t.name.toLowerCase() === member.name.toLowerCase()
    );
    if (existing) {
      setActiveThreadId(existing.id);
    }
    setIsChatListOpen(true);
  };

  const handleSelectThread = async (threadId: string) => {
    setActiveThreadId(threadId);
    await markThreadRead(threadId);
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
    <div className="min-h-dvh w-full bg-[#0A0C10] text-slate-100 flex overflow-x-hidden">
      <ServerRail activeNav={activeNav} onSelectNav={setActiveNav} />

      {isFeedMode && (
        <main className="flex-1 flex flex-col min-w-0">
          <header className="h-12 px-4 sm:px-6 border-b border-[#222736] flex items-center justify-between gap-2 shrink-0 relative z-10">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <span className="text-slate-500 truncate">Destoke</span>
              <span className="text-slate-600">/</span>
              <span className="font-medium text-slate-100 capitalize truncate">
                {activeNav}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveNav("profile")}
                    className="text-xs text-slate-300 hover:text-white hidden sm:inline cursor-pointer"
                  >
                    {currentUser.name}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-2.5 py-1.5 rounded-md bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors touch-manipulation cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onPointerDown={() => openAuth("login")}
                    onClick={() => openAuth("login")}
                    className="px-2.5 py-1.5 rounded-md bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors touch-manipulation cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Log In</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={() => openAuth("signup")}
                    onClick={() => openAuth("signup")}
                    className="px-2.5 py-1.5 rounded-md bg-[#171B26] hover:bg-[#1F2534] border border-[#222736] text-indigo-300 text-xs font-medium flex items-center gap-1.5 transition-colors touch-manipulation cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Sign Up</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onPointerDown={() => setIsModalOpen(true)}
                onClick={() => setIsModalOpen(true)}
                className="px-3 py-1.5 rounded-md bg-[#6366F1] hover:bg-[#5558E6] text-white text-xs font-medium flex items-center gap-1.5 transition-colors touch-manipulation cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Post</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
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
                      onPointerDown={() =>
                        setFilter(tab.id as "all" | "job" | "showcase")
                      }
                      onClick={() =>
                        setFilter(tab.id as "all" | "job" | "showcase")
                      }
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors touch-manipulation cursor-pointer ${filter === tab.id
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

      {isProfileMode && (
        <ProfileBentoView
          profile={currentUser}
          onEditProfile={() => setSetupModalOpen(true)}
          onOpenAuth={openAuth}
          onProfileUpdated={setCurrentUser}
        />
      )}

      {!isFeedMode && !isProfileMode && (
        <ProjectServerView
          serverName={activeNav.replace("-", " ")}
          currentUserName={currentUser?.name}
          currentUserRole={currentUser?.role}
          onOpenProfile={() => setActiveNav("profile")}
          onDirectMessageMember={handleDirectMessageMember}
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

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => {
          pendingAuthActionRef.current = null;
          setAuthModalOpen(false);
        }}
        onSuccess={(profile) => {
          setCurrentUser(profile);
          setAuthModalOpen(false);
          if (profile.needsProfileSetup) {
            setSetupModalOpen(true);
          }
        }}
      />

      <ProfileSetupModal
        isOpen={setupModalOpen}
        profile={currentUser}
        onClose={() => setSetupModalOpen(false)}
        onSaved={(updated) => {
          setCurrentUser(updated);
          setActiveNav("profile");
        }}
      />

      {isChatListOpen && (
        <InboxDrawerPanel
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={handleSelectThread}
          onSendMessage={handleSendMessage}
          onStartNewChat={handleStartNewChat}
          onClose={() => setIsChatListOpen(false)}
          isSending={isSendingMsg}
        />
      )}

      <button
        type="button"
        onPointerDown={() => setIsChatListOpen((prev) => !prev)}
        onClick={() => setIsChatListOpen((prev) => !prev)}
        title="Chats & Inbox"
        className="fixed bottom-4 right-4 z-30 w-10 h-10 rounded-lg bg-[#11141C] hover:bg-[#171B26] border border-[#222736] text-slate-200 flex items-center justify-center shadow-lg transition-colors touch-manipulation cursor-pointer"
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