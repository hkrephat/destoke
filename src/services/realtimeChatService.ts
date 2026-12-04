import {
    addDoc,
    collection,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    Timestamp,
    updateDoc,
    where,
    getDocs,
    limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ChatItemMessage, ChatThreadItem, UserRole } from "@/types/destoke";

function formatTimestamp(ts?: Timestamp | null): string {
    if (!ts) return "Just now";
    const date = ts.toDate();
    return `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
    ).padStart(2, "0")}`;
}

export function subscribeToThreads(
    onUpdate: (threads: ChatThreadItem[]) => void
): () => void {
    const threadsRef = collection(db, "threads");
    const q = query(threadsRef, orderBy("updatedAt", "desc"));

    const unsubscribesByThread = new Map<string, () => void>();
    const messagesByThread = new Map<string, ChatItemMessage[]>();
    let latestThreadDocs: Array<{
        id: string;
        data: Record<string, unknown>;
    }> = [];

    const emitCombined = () => {
        const combined: ChatThreadItem[] = latestThreadDocs.map(({ id, data }) => {
            const updatedTs = (data.updatedAt as Timestamp | undefined) ?? null;
            const lastText =
                typeof data.lastMessage === "string" ? data.lastMessage : "";

            const msgs = messagesByThread.get(id) || [];
            const resolvedMessages: ChatItemMessage[] =
                msgs.length > 0
                    ? msgs
                    : lastText
                        ? [
                            {
                                id: `${id}-preview`,
                                sender:
                                    typeof data.lastSender === "string"
                                        ? data.lastSender
                                        : String(data.name || "Member"),
                                role: (data.role as UserRole) || "DEV",
                                time: formatTimestamp(updatedTs),
                                text: lastText,
                                isSelf: Boolean(data.lastIsSelf),
                            },
                        ]
                        : [];

            return {
                id,
                name: String(data.name || "Conversation"),
                role: (data.role as UserRole) || "DEV",
                topic: String(data.topic || "Direct Thread"),
                unread: Boolean(data.unread),
                messages: resolvedMessages,
            };
        });

        onUpdate(combined);
    };

    const unsubscribeThreads = onSnapshot(q, (snapshot) => {
        const activeIds = new Set<string>();
        latestThreadDocs = snapshot.docs.map((d) => {
            activeIds.add(d.id);
            return {
                id: d.id,
                data: d.data() as Record<string, unknown>,
            };
        });

        for (const [existingId, unsubMsg] of unsubscribesByThread.entries()) {
            if (!activeIds.has(existingId)) {
                unsubMsg();
                unsubscribesByThread.delete(existingId);
                messagesByThread.delete(existingId);
            }
        }

        for (const { id } of latestThreadDocs) {
            if (!unsubscribesByThread.has(id)) {
                const msgQuery = query(
                    collection(db, "threads", id, "messages"),
                    orderBy("createdAt", "asc")
                );
                const unsubMsg = onSnapshot(msgQuery, (msgSnap) => {
                    const parsed: ChatItemMessage[] = msgSnap.docs.map((mDoc) => {
                        const mData = mDoc.data() as Record<string, unknown>;
                        return {
                            id: mDoc.id,
                            sender: String(mData.sender || "User"),
                            role: (mData.role as UserRole) || "DEV",
                            time: formatTimestamp(
                                (mData.createdAt as Timestamp | undefined) ?? null
                            ),
                            text: String(mData.text || ""),
                            isSelf: Boolean(mData.isSelf),
                        };
                    });
                    messagesByThread.set(id, parsed);
                    emitCombined();
                });
                unsubscribesByThread.set(id, unsubMsg);
            }
        }

        emitCombined();
    });

    return () => {
        unsubscribeThreads();
        for (const unsubMsg of unsubscribesByThread.values()) {
            unsubMsg();
        }
        unsubscribesByThread.clear();
    };
}

export async function sendRealtimeMessage(params: {
    threadId: string;
    sender: string;
    role: UserRole;
    text: string;
    isSelf?: boolean;
}): Promise<void> {
    const { threadId, sender, role, text, isSelf = true } = params;
    const trimmed = text.trim();
    if (!trimmed || !threadId) return;

    await addDoc(collection(db, "threads", threadId, "messages"), {
        sender,
        role,
        text: trimmed,
        isSelf,
        createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "threads", threadId), {
        lastMessage: trimmed,
        lastSender: sender,
        lastIsSelf: isSelf,
        unread: !isSelf,
        updatedAt: serverTimestamp(),
    });
}

export async function sendRealtimeDirectMessage(params: {
    recipientName: string;
    recipientRole: UserRole;
    topic: string;
    senderName: string;
    senderRole: UserRole;
    text: string;
}): Promise<string> {
    const {
        recipientName,
        recipientRole,
        topic,
        senderName,
        senderRole,
        text,
    } = params;
    const trimmed = text.trim();
    if (!trimmed) {
        throw new Error("Message cannot be empty.");
    }

    const threadsRef = collection(db, "threads");
    const existingQuery = query(
        threadsRef,
        where("name", "==", recipientName),
        limit(1)
    );
    const existingSnap = await getDocs(existingQuery);

    let threadId: string;

    if (!existingSnap.empty) {
        threadId = existingSnap.docs[0].id;
    } else {
        const createdDoc = await addDoc(threadsRef, {
            name: recipientName,
            role: recipientRole,
            topic: topic || `Direct chat with ${recipientName}`,
            unread: false,
            lastMessage: trimmed,
            lastSender: senderName,
            lastIsSelf: true,
            updatedAt: serverTimestamp(),
        });
        threadId = createdDoc.id;
    }

    await sendRealtimeMessage({
        threadId,
        sender: senderName,
        role: senderRole,
        text: trimmed,
        isSelf: true,
    });

    return threadId;
}

export async function markThreadRead(threadId: string): Promise<void> {
    if (!threadId) return;
    await updateDoc(doc(db, "threads", threadId), {
        unread: false,
    });
}