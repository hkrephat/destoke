export type UserRole = "DEV" | "DESIGNER" | "CLIENT";

export type ServerPurpose = "DEV" | "DESIGN" | "FOUNDER" | "COMMUNITY";

export interface CustomServer {
    id: string;
    name: string;
    purpose: ServerPurpose;
    description: string;
    visibility: "public" | "private";
    ownerId: string;
    ownerName: string;
    channels: ServerChannel[];
}

export interface PostItem {
    id: string;
    type: "job" | "showcase";
    author: string;
    headline: string;
    role: UserRole;
    timeAgo: string;
    title: string;
    description: string;
    budget?: string;
    timeline?: string;
    projectTag?: string;
    stack: string[];
    isAvailable?: boolean;
}

export interface ChatMessageItem {
    id: string;
    sender: string;
    role: UserRole;
    time: string;
    text: string;
    isSelf?: boolean;
}

export interface ChatThreadItem {
    id: string;
    name: string;
    role: UserRole;
    topic: string;
    lastMessage: string;
    lastTime: string;
    unread: boolean;
    messages: ChatMessageItem[];
}

export interface ServerChannel {
    id: string;
    name: string;
    type: "text" | "voice";
    isLive?: boolean;
}

export interface ServerChatMessage {
    id: string;
    author: string;
    role: UserRole;
    timestamp: string;
    content: string;
    mediaUrl?: string;
    mediaKind?: "image" | "video";
}

export interface ServerMember {
    id: string;
    name: string;
    role: UserRole;
    headline: string;
    status: "online" | "voice" | "idle";
    avatarUrl?: string;
    isMuted?: boolean;
    isReported?: boolean;
}