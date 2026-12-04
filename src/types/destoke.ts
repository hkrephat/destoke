export type UserRole = "DEV" | "DESIGNER" | "CLIENT";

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
    stack: string[];
    targetRole?: string;
    projectTag?: string;
    isAvailable?: boolean;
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
}

export interface ChatItemMessage {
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
    unread?: boolean;
    messages: ChatItemMessage[];
}

export type MemberStatus = "online" | "voice" | "idle";

export interface ServerMember {
    id: string;
    name: string;
    role: UserRole;
    headline: string;
    status: MemberStatus;
    isMuted?: boolean;
    isReported?: boolean;
}