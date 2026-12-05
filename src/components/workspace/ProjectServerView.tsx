"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Hash,
    ImagePlus,
    Mic,
    MicOff,
    MonitorOff,
    MonitorUp,
    Send,
    Volume2,
    X,
} from "lucide-react";
import {
    addDoc,
    collection,
    getDocs,
    onSnapshot,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
    ServerChannel,
    ServerChatMessage,
    ServerMember,
    UserRole,
} from "@/types/destoke";
import { RoleBadge } from "@/components/shared/RoleBadge";
import { ServerMembersPanel } from "@/components/workspace/ServerMembersPanel";
import { subscribeToLiveMembers } from "@/services/authService";
import { uploadMediaToPcServer } from "@/services/localMediaService";

const CHANNELS: ServerChannel[] = [
    { id: "general", name: "general", type: "text" },
    { id: "ui-specs", name: "ui-specs", type: "text" },
    { id: "backend-api", name: "backend-api", type: "text" },
    { id: "critique-room", name: "Design Critique", type: "voice", isLive: true },
];

interface ProjectServerViewProps {
    serverName: string;
    currentUserName?: string;
    currentUserRole?: UserRole;
    onOpenProfile?: (member?: ServerMember) => void;
    onDirectMessageMember?: (member: ServerMember) => void;
}

function formatMsgTime(ts?: Timestamp | null): string {
    if (!ts) {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
        ).padStart(2, "0")}`;
    }
    const date = ts.toDate();
    return `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
    ).padStart(2, "0")}`;
}

function toMediaKind(raw: unknown): "image" | "video" | undefined {
    if (raw === "image" || raw === "video") return raw;
    return undefined;
}

export function ProjectServerView({
    serverName,
    currentUserName,
    currentUserRole = "DEV",
    onOpenProfile,
    onDirectMessageMember,
}: ProjectServerViewProps) {
    const [activeChannelId, setActiveChannelId] = useState("general");
    const [isSharing, setIsSharing] = useState(false);
    const [shareError, setShareError] = useState<string | null>(null);
    const [isMuted, setIsMuted] = useState(false);

    const [currentMessages, setCurrentMessages] = useState<ServerChatMessage[]>(
        []
    );
    const [isSending, setIsSending] = useState(false);
    const [isUploadingMedia, setIsUploadingMedia] = useState(false);
    const [attachedMedia, setAttachedMedia] = useState<{
        url: string;
        kind: "image" | "video";
        name: string;
    } | null>(null);
    const [draft, setDraft] = useState("");
    const [members, setMembers] = useState<ServerMember[]>([]);
    const [kickedIds, setKickedIds] = useState<string[]>([]);
    const [mutedIds, setMutedIds] = useState<string[]>([]);
    const [reportedIds, setReportedIds] = useState<string[]>([]);
    const [actionNotice, setActionNotice] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const unsub = subscribeToLiveMembers((liveUsers) => {
            setMembers(liveUsers);
        });
        return () => unsub();
    }, []);

    const syncChannelMessages = useCallback(async () => {
        const targetChannelKey = `${serverName
            .toLowerCase()
            .trim()}__${activeChannelId}`;

        try {
            const snap = await getDocs(collection(db, "channelMessages"));
            const sorted: ServerChatMessage[] = snap.docs
                .map((docSnap) => ({
                    id: docSnap.id,
                    data: docSnap.data() as Record<string, unknown>,
                }))
                .filter(
                    ({ data }) => String(data.channelKey || "") === targetChannelKey
                )
                .sort((a, b) => {
                    const aTs =
                        (a.data.createdAt as Timestamp | undefined)?.toMillis() ?? 0;
                    const bTs =
                        (b.data.createdAt as Timestamp | undefined)?.toMillis() ?? 0;
                    return aTs - bTs;
                })
                .map(({ id, data }) => ({
                    id,
                    author: String(data.author || "Member"),
                    role: (data.role as UserRole) || "DEV",
                    timestamp: formatMsgTime(
                        (data.createdAt as Timestamp | undefined) ?? null
                    ),
                    content: String(data.content || ""),
                    mediaUrl: typeof data.mediaUrl === "string" ? data.mediaUrl : "",
                    mediaKind: toMediaKind(data.mediaKind),
                }));

            setCurrentMessages(sorted);
        } catch {
            // keep existing messages if transient network check fails
        }
    }, [serverName, activeChannelId]);

    useEffect(() => {
        const targetChannelKey = `${serverName
            .toLowerCase()
            .trim()}__${activeChannelId}`;

        void syncChannelMessages();

        const unsubscribe = onSnapshot(
            collection(db, "channelMessages"),
            (snapshot) => {
                const liveMsgs: ServerChatMessage[] = snapshot.docs
                    .map((docSnap) => ({
                        id: docSnap.id,
                        data: docSnap.data() as Record<string, unknown>,
                    }))
                    .filter(
                        ({ data }) => String(data.channelKey || "") === targetChannelKey
                    )
                    .sort((a, b) => {
                        const aTs =
                            (a.data.createdAt as Timestamp | undefined)?.toMillis() ?? 0;
                        const bTs =
                            (b.data.createdAt as Timestamp | undefined)?.toMillis() ?? 0;
                        return aTs - bTs;
                    })
                    .map(({ id, data }) => ({
                        id,
                        author: String(data.author || "Member"),
                        role: (data.role as UserRole) || "DEV",
                        timestamp: formatMsgTime(
                            (data.createdAt as Timestamp | undefined) ?? null
                        ),
                        content: String(data.content || ""),
                        mediaUrl: typeof data.mediaUrl === "string" ? data.mediaUrl : "",
                        mediaKind: toMediaKind(data.mediaKind),
                    }));

                setCurrentMessages(liveMsgs);
            },
            (err) => {
                setActionNotice(err.message || "Failed to sync channel messages.");
            }
        );

        const interval = window.setInterval(() => {
            void syncChannelMessages();
        }, 1500);

        return () => {
            unsubscribe();
            window.clearInterval(interval);
        };
    }, [serverName, activeChannelId, syncChannelMessages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [currentMessages.length, activeChannelId]);

    const visibleMembers: ServerMember[] = members
        .filter((m) => !kickedIds.includes(m.id))
        .map((m) => ({
            ...m,
            isMuted: mutedIds.includes(m.id),
            isReported: reportedIds.includes(m.id),
        }));

    const activeChannel =
        CHANNELS.find((c) => c.id === activeChannelId) || CHANNELS[0];
    const isStageVisible = activeChannel.type === "voice" || isSharing;

    const stopScreenShare = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsSharing(false);
    };

    const startScreenShare = async () => {
        setShareError(null);
        if (!navigator.mediaDevices?.getDisplayMedia) {
            setShareError("Screen sharing is not supported in this browser context.");
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { frameRate: { ideal: 60, max: 60 } },
                audio: false,
            });

            const [videoTrack] = stream.getVideoTracks();
            if (videoTrack) {
                videoTrack.onended = () => {
                    stopScreenShare();
                };
            }

            streamRef.current = stream;
            setIsSharing(true);
        } catch {
            setShareError("Screen share was cancelled or blocked by permission.");
        }
    };

    useEffect(() => {
        if (isSharing && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [isSharing]);

    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const handleToggleShare = () => {
        if (isSharing) {
            stopScreenShare();
        } else {
            void startScreenShare();
        }
    };

    const handleChatMediaSelect = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploadingMedia(true);
        try {
            const uploaded = await uploadMediaToPcServer(file);
            setAttachedMedia({
                url: uploaded.url,
                kind: uploaded.kind,
                name: uploaded.fileName,
            });
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Failed to upload media.";
            setActionNotice(message);
        } finally {
            setIsUploadingMedia(false);
            e.target.value = "";
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = draft.trim();
        if ((!trimmed && !attachedMedia) || isSending || isUploadingMedia) return;

        const now = new Date();
        const localTime = `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
        ).padStart(2, "0")}`;
        const authorName = currentUserName || "Member";
        const mediaToSend = attachedMedia;

        const optimisticMsg: ServerChatMessage = {
            id: `local-${Date.now()}`,
            author: authorName,
            role: currentUserRole,
            timestamp: localTime,
            content: trimmed,
            mediaUrl: mediaToSend?.url,
            mediaKind: mediaToSend?.kind,
        };

        setCurrentMessages((prev) => [...prev, optimisticMsg]);
        setIsSending(true);
        setDraft("");
        setAttachedMedia(null);

        try {
            const channelKey = `${serverName
                .toLowerCase()
                .trim()}__${activeChannelId}`;
            await addDoc(collection(db, "channelMessages"), {
                serverName: serverName.trim(),
                channelId: activeChannelId,
                channelKey,
                author: authorName,
                role: currentUserRole,
                content: trimmed,
                mediaUrl: mediaToSend?.url || "",
                mediaKind: mediaToSend?.kind || "",
                createdAt: serverTimestamp(),
            });
            await syncChannelMessages();
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Could not send message.";
            setActionNotice(message);
        } finally {
            setIsSending(false);
        }
    };

    const handleToggleMuteMember = (memberId: string) => {
        const target = visibleMembers.find((m) => m.id === memberId);
        const alreadyMuted = mutedIds.includes(memberId);
        setMutedIds((prev) =>
            alreadyMuted ? prev.filter((id) => id !== memberId) : [...prev, memberId]
        );
        if (target) {
            setActionNotice(
                `${target.name} ${alreadyMuted ? "unmuted" : "muted"} in ${serverName}.`
            );
        }
    };

    const handleKickMember = (memberId: string) => {
        const target = visibleMembers.find((m) => m.id === memberId);
        setKickedIds((prev) => [...prev, memberId]);
        if (target) {
            setActionNotice(`${target.name} removed from ${serverName}.`);
        }
    };

    const handleReportMember = (memberId: string) => {
        const target = visibleMembers.find((m) => m.id === memberId);
        setReportedIds((prev) =>
            prev.includes(memberId) ? prev : [...prev, memberId]
        );
        if (target) {
            setActionNotice(`Report logged for ${target.name}.`);
        }
    };

    const handleMentionMember = (member: ServerMember) => {
        setDraft((prev) => `${prev ? `${prev} ` : ""}@${member.name} `);
        inputRef.current?.focus();
    };

    return (
        <div className="flex-1 flex min-w-0 overflow-hidden">
            <aside className="w-56 shrink-0 bg-[#11141C] border-r border-[#222736] flex flex-col justify-between">
                <div>
                    <div className="h-12 px-4 border-b border-[#222736] flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-100 truncate capitalize">
                            {serverName}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#171B26] text-slate-400">
                            ACTIVE
                        </span>
                    </div>

                    <div className="p-2.5 space-y-1">
                        <div className="px-2 mb-1 text-[10px] font-mono uppercase text-slate-500">
                            Channels & Rooms
                        </div>
                        {CHANNELS.map((ch) => {
                            const active = ch.id === activeChannelId;
                            return (
                                <button
                                    key={ch.id}
                                    type="button"
                                    onClick={() => setActiveChannelId(ch.id)}
                                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors ${active
                                        ? "bg-[#6366F1]/15 text-indigo-200 font-medium"
                                        : "text-slate-400 hover:bg-[#171B26] hover:text-slate-200"
                                        }`}
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        {ch.type === "text" ? (
                                            <Hash className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                        ) : (
                                            <Volume2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                                        )}
                                        <span className="truncate">{ch.name}</span>
                                    </span>
                                    {ch.isLive && (
                                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25">
                                            LIVE
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-3 border-t border-[#222736] bg-[#0D1017] flex items-center justify-between">
                    <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-200 truncate">
                            {currentUserName || "Workspace"}
                        </div>
                        <div className="text-[10px] font-mono text-[#10B981]">
                            {isMuted ? "Muted" : "Online"}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsMuted((m) => !m)}
                        title={isMuted ? "Unmute" : "Mute"}
                        className={`p-1.5 rounded-md border shrink-0 ${isMuted
                            ? "bg-red-500/15 border-red-500/30 text-red-400"
                            : "bg-[#11141C] border-[#222736] text-slate-300"
                            }`}
                    >
                        {isMuted ? (
                            <MicOff className="w-3.5 h-3.5" />
                        ) : (
                            <Mic className="w-3.5 h-3.5" />
                        )}
                    </button>
                </div>
            </aside>

            <section className="flex-1 flex flex-col min-w-0 bg-[#0A0C10]">
                <header className="h-12 px-4 border-b border-[#222736] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 text-xs min-w-0">
                        <span className="text-slate-500 capitalize">{serverName}</span>
                        <span className="text-slate-600">/</span>
                        <span className="font-medium text-slate-100 truncate">
                            {activeChannel.name}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleToggleShare}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0 ${isSharing
                            ? "bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30"
                            : "bg-[#6366F1] hover:bg-[#5558E6] text-white"
                            }`}
                    >
                        {isSharing ? (
                            <>
                                <MonitorOff className="w-3.5 h-3.5" />
                                <span>Stop Share</span>
                            </>
                        ) : (
                            <>
                                <MonitorUp className="w-3.5 h-3.5" />
                                <span>Share Screen</span>
                            </>
                        )}
                    </button>
                </header>

                {actionNotice && (
                    <div className="px-4 py-1.5 bg-[#11141C] border-b border-[#222736] flex items-center justify-between text-[11px] text-indigo-300">
                        <span>{actionNotice}</span>
                        <button
                            type="button"
                            onClick={() => setActionNotice(null)}
                            className="text-slate-500 hover:text-slate-200 font-mono"
                        >
                            dismiss
                        </button>
                    </div>
                )}

                {isStageVisible ? (
                    <div className="flex-1 p-4 overflow-y-auto flex flex-col">
                        <div className="flex-1 rounded-xl bg-[#11141C] border border-[#222736] p-4 flex flex-col justify-between">
                            {isSharing ? (
                                <div className="flex-1 flex flex-col">
                                    <div className="flex items-center justify-between border-b border-[#222736] pb-2.5 mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-slate-100">
                                                Live Screen Stream
                                            </span>
                                            <span className="text-xs text-[#10B981]">• Active</span>
                                        </div>
                                        <span className="text-[11px] font-mono text-slate-400">
                                            60fps
                                        </span>
                                    </div>

                                    <div className="flex-1 rounded-lg bg-[#0A0C10] border border-[#222736] overflow-hidden flex items-center justify-center min-h-[240px]">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="m-auto text-center max-w-sm">
                                    <p className="text-sm font-medium text-slate-200">
                                        {activeChannel.name} Stage
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Click &ldquo;Share Screen&rdquo; above to stream a window, tab, or display.
                                    </p>
                                    {shareError && (
                                        <p className="text-xs text-amber-400 mt-2">{shareError}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto px-5 py-4">
                        {currentMessages.length > 0 ? (
                            <div className="space-y-0.5">
                                {currentMessages.map((msg, index) => {
                                    const prevMsg = index > 0 ? currentMessages[index - 1] : null;
                                    const isGrouped =
                                        !msg.mediaUrl &&
                                        prevMsg &&
                                        !prevMsg.mediaUrl &&
                                        prevMsg.author === msg.author &&
                                        prevMsg.role === msg.role &&
                                        prevMsg.timestamp === msg.timestamp;

                                    return (
                                        <div
                                            key={msg.id}
                                            className={`group flex items-start gap-3 px-2 py-1 rounded-md hover:bg-[#11141C]/70 transition-colors ${isGrouped ? "" : "mt-3 first:mt-0"
                                                }`}
                                        >
                                            {isGrouped ? (
                                                <div className="w-8 shrink-0 text-right pr-1 opacity-0 group-hover:opacity-100 text-[10px] font-mono text-slate-500 leading-5 select-none">
                                                    {msg.timestamp}
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-[#171B26] border border-[#222736] flex items-center justify-center text-[11px] font-mono font-semibold text-slate-200 shrink-0 mt-0.5">
                                                    {msg.author.slice(0, 2).toUpperCase()}
                                                </div>
                                            )}

                                            <div className="flex-1 min-w-0">
                                                {!isGrouped && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-semibold text-slate-100 truncate">
                                                            {msg.author}
                                                        </span>
                                                        <RoleBadge role={msg.role} />
                                                        <span className="text-[10px] font-mono text-slate-500">
                                                            {msg.timestamp}
                                                        </span>
                                                    </div>
                                                )}

                                                {msg.content && (
                                                    <p className="text-[13px] text-slate-200 leading-snug break-words">
                                                        {msg.content}
                                                    </p>
                                                )}

                                                {msg.mediaUrl && msg.mediaKind === "image" && (
                                                    <img
                                                        src={msg.mediaUrl}
                                                        alt="Uploaded media"
                                                        className="mt-1.5 max-w-sm max-h-72 rounded-lg border border-[#222736] object-cover"
                                                    />
                                                )}

                                                {msg.mediaUrl && msg.mediaKind === "video" && (
                                                    <video
                                                        src={msg.mediaUrl}
                                                        controls
                                                        className="mt-1.5 max-w-md max-h-72 rounded-lg border border-[#222736]"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>
                        ) : (
                            <div className="py-12 text-center text-xs text-slate-500">
                                No messages in #{activeChannel.name} yet. Start the conversation below.
                            </div>
                        )}
                    </div>
                )}

                <form
                    onSubmit={handleSend}
                    className="p-3 border-t border-[#222736] bg-[#0D1017] shrink-0 space-y-2"
                >
                    {attachedMedia && (
                        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#11141C] border border-[#222736] text-xs text-slate-200">
                            <span className="truncate font-mono text-[11px] text-indigo-300">
                                {attachedMedia.kind.toUpperCase()}: {attachedMedia.name}
                            </span>
                            <button
                                type="button"
                                onClick={() => setAttachedMedia(null)}
                                className="p-0.5 text-slate-400 hover:text-white"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}

                    <div className="flex items-center gap-2 rounded-lg bg-[#11141C] border border-[#222736] focus-within:border-[#6366F1] px-3 py-2">
                        <label
                            title="Upload image or video"
                            className="p-1 rounded text-slate-400 hover:text-indigo-300 hover:bg-[#171B26] cursor-pointer shrink-0"
                        >
                            <ImagePlus className="w-4 h-4" />
                            <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={handleChatMediaSelect}
                                disabled={isUploadingMedia}
                                className="hidden"
                            />
                        </label>

                        <input
                            ref={inputRef}
                            type="text"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder={
                                isUploadingMedia
                                    ? "Uploading media to PC server..."
                                    : `Message #${activeChannel.name}...`
                            }
                            className="flex-1 min-w-0 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                        />

                        <button
                            type="submit"
                            disabled={isSending || isUploadingMedia}
                            className="px-3 py-1 rounded bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 shrink-0"
                        >
                            <span>{isSending ? "Sending..." : "Send"}</span>
                            <Send className="w-3 h-3" />
                        </button>
                    </div>
                </form>
            </section>

            <ServerMembersPanel
                members={visibleMembers}
                onToggleMute={handleToggleMuteMember}
                onKickMember={handleKickMember}
                onReportMember={handleReportMember}
                onOpenProfile={(member) => onOpenProfile?.(member)}
                onMentionMember={handleMentionMember}
                onDirectMessageMember={onDirectMessageMember}
            />
        </div>
    );
}