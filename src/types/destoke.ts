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