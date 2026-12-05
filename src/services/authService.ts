import {
    createUserWithEmailAndPassword,
    getAdditionalUserInfo,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signInWithPopup,
    signInWithRedirect,
    signOut,
    updateProfile,
    User,
} from "firebase/auth";
import {
    collection,
    doc,
    getDoc,
    onSnapshot,
    serverTimestamp,
    setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { ServerMember, UserRole } from "@/types/destoke";

export interface SocialConnections {
    github: string;
    facebook: string;
    linkedin: string;
    website: string;
}

export interface ProfileWorkItem {
    id: string;
    title: string;
    summary: string;
    stack: string[];
    link?: string;
    mediaUrl?: string;
    mediaKind?: "image" | "video";
    status: string;
    createdAtLabel: string;
}

export interface AuthenticatedProfile {
    uid: string;
    email: string;
    name: string;
    role: UserRole;
    headline: string;
    bio: string;
    location: string;
    avatarUrl: string;
    skills: string[];
    connections: SocialConnections;
    projects: ProfileWorkItem[];
    isOpenToWork: boolean;
    needsProfileSetup: boolean;
}

const EMPTY_CONNECTIONS: SocialConnections = {
    github: "",
    facebook: "",
    linkedin: "",
    website: "",
};

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

function parseConnections(raw: unknown): SocialConnections {
    if (typeof raw !== "object" || raw === null) {
        return { ...EMPTY_CONNECTIONS };
    }
    const obj = raw as Record<string, unknown>;
    return {
        github: typeof obj.github === "string" ? obj.github.trim() : "",
        facebook: typeof obj.facebook === "string" ? obj.facebook.trim() : "",
        linkedin: typeof obj.linkedin === "string" ? obj.linkedin.trim() : "",
        website: typeof obj.website === "string" ? obj.website.trim() : "",
    };
}

function parseProjects(raw: unknown): ProfileWorkItem[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter(
            (item): item is Record<string, unknown> =>
                typeof item === "object" && item !== null
        )
        .map((item, idx) => ({
            id: typeof item.id === "string" ? item.id : `work-${idx}`,
            title: typeof item.title === "string" ? item.title : "Untitled Work",
            summary: typeof item.summary === "string" ? item.summary : "",
            stack: Array.isArray(item.stack) ? item.stack.map(String) : [],
            link: typeof item.link === "string" ? item.link : "",
            mediaUrl: typeof item.mediaUrl === "string" ? item.mediaUrl : "",
            mediaKind:
                item.mediaKind === "image" || item.mediaKind === "video"
                    ? item.mediaKind
                    : undefined,
            status: typeof item.status === "string" ? item.status : "Completed",
            createdAtLabel:
                typeof item.createdAtLabel === "string" ? item.createdAtLabel : "Recent",
        }));
}

function mapDocToProfile(
    uid: string,
    fallbackEmail: string,
    fallbackName: string,
    fallbackAvatar: string,
    data: Record<string, unknown>
): AuthenticatedProfile {
    return {
        uid,
        email: String(data.email || fallbackEmail || ""),
        name: String(data.name || fallbackName),
        role: (data.role as UserRole) || "DEV",
        headline: typeof data.headline === "string" ? data.headline : "",
        bio: typeof data.bio === "string" ? data.bio : "",
        location: typeof data.location === "string" ? data.location : "",
        avatarUrl:
            typeof data.avatarUrl === "string" && data.avatarUrl.trim()
                ? data.avatarUrl.trim()
                : fallbackAvatar,
        skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
        connections: parseConnections(data.connections),
        projects: parseProjects(data.projects),
        isOpenToWork:
            data.isOpenToWork !== undefined ? Boolean(data.isOpenToWork) : true,
        needsProfileSetup: Boolean(data.needsProfileSetup),
    };
}

async function ensureUserDoc(
    firebaseUser: User,
    overrides?: {
        name?: string;
        role?: UserRole;
        headline?: string;
        bio?: string;
        location?: string;
        avatarUrl?: string;
        skills?: string[];
        connections?: SocialConnections;
        projects?: ProfileWorkItem[];
        isOpenToWork?: boolean;
        needsProfileSetup?: boolean;
    }
): Promise<AuthenticatedProfile> {
    const fallbackName =
        overrides?.name?.trim() ||
        firebaseUser.displayName ||
        firebaseUser.email?.split("@")[0] ||
        "Member";
    const fallbackAvatar =
        overrides?.avatarUrl?.trim() || firebaseUser.photoURL || "";

    const userDocRef = doc(db, "users", firebaseUser.uid);
    const snap = await getDoc(userDocRef);

    if (snap.exists()) {
        const existing = snap.data() as Record<string, unknown>;
        const resolvedRole =
            overrides?.role || (existing.role as UserRole) || "DEV";
        const resolvedHeadline =
            overrides?.headline?.trim() ??
            (typeof existing.headline === "string" ? existing.headline : "");
        const resolvedName =
            overrides?.name?.trim() ||
            (typeof existing.name === "string" && existing.name.trim()) ||
            fallbackName;
        const resolvedAvatar =
            overrides?.avatarUrl !== undefined
                ? overrides.avatarUrl.trim()
                : typeof existing.avatarUrl === "string" && existing.avatarUrl.trim()
                    ? existing.avatarUrl.trim()
                    : fallbackAvatar;
        const resolvedBio =
            overrides?.bio !== undefined
                ? overrides.bio
                : typeof existing.bio === "string"
                    ? existing.bio
                    : "";
        const resolvedLocation =
            overrides?.location !== undefined
                ? overrides.location
                : typeof existing.location === "string"
                    ? existing.location
                    : "";
        const resolvedSkills =
            overrides?.skills !== undefined
                ? overrides.skills
                : Array.isArray(existing.skills)
                    ? existing.skills.map(String)
                    : [];

        const existingConn = parseConnections(existing.connections);
        const resolvedConnections: SocialConnections = overrides?.connections
            ? {
                github: overrides.connections.github.trim(),
                facebook: overrides.connections.facebook.trim(),
                linkedin: overrides.connections.linkedin.trim(),
                website: overrides.connections.website.trim(),
            }
            : existingConn;

        const resolvedProjects =
            overrides?.projects !== undefined
                ? overrides.projects
                : parseProjects(existing.projects);

        const resolvedOpenToWork =
            overrides?.isOpenToWork !== undefined
                ? overrides.isOpenToWork
                : existing.isOpenToWork !== undefined
                    ? Boolean(existing.isOpenToWork)
                    : true;
        const resolvedNeedsSetup =
            overrides?.needsProfileSetup !== undefined
                ? overrides.needsProfileSetup
                : Boolean(existing.needsProfileSetup);

        const mergedData = {
            ...existing,
            uid: firebaseUser.uid,
            email: firebaseUser.email || existing.email || "",
            name: resolvedName,
            role: resolvedRole,
            headline: resolvedHeadline,
            bio: resolvedBio,
            location: resolvedLocation,
            avatarUrl: resolvedAvatar,
            skills: resolvedSkills,
            connections: resolvedConnections,
            projects: resolvedProjects,
            isOpenToWork: resolvedOpenToWork,
            needsProfileSetup: resolvedNeedsSetup,
        };

        await setDoc(
            userDocRef,
            {
                ...mergedData,
                updatedAt: serverTimestamp(),
            },
            { merge: true }
        );

        return mapDocToProfile(
            firebaseUser.uid,
            firebaseUser.email || "",
            fallbackName,
            fallbackAvatar,
            mergedData
        );
    }

    const resolvedRole = overrides?.role || "DEV";
    const resolvedHeadline = overrides?.headline?.trim() || "";
    const resolvedBio = overrides?.bio?.trim() || "";
    const resolvedLocation = overrides?.location?.trim() || "";
    const resolvedAvatar = overrides?.avatarUrl?.trim() || fallbackAvatar;
    const resolvedSkills = overrides?.skills || [];
    const resolvedConnections = overrides?.connections
        ? {
            github: overrides.connections.github.trim(),
            facebook: overrides.connections.facebook.trim(),
            linkedin: overrides.connections.linkedin.trim(),
            website: overrides.connections.website.trim(),
        }
        : { ...EMPTY_CONNECTIONS };
    const resolvedProjects = overrides?.projects || [];
    const resolvedOpenToWork =
        overrides?.isOpenToWork !== undefined ? overrides.isOpenToWork : true;
    const resolvedNeedsSetup =
        overrides?.needsProfileSetup !== undefined
            ? overrides.needsProfileSetup
            : true;

    const initialPayload = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        name: fallbackName,
        role: resolvedRole,
        headline: resolvedHeadline,
        bio: resolvedBio,
        location: resolvedLocation,
        avatarUrl: resolvedAvatar,
        skills: resolvedSkills,
        connections: resolvedConnections,
        projects: resolvedProjects,
        isOpenToWork: resolvedOpenToWork,
        needsProfileSetup: resolvedNeedsSetup,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    await setDoc(userDocRef, initialPayload);

    return mapDocToProfile(
        firebaseUser.uid,
        firebaseUser.email || "",
        fallbackName,
        fallbackAvatar,
        initialPayload
    );
}

export async function updateUserProfileData(
    uid: string,
    updates: {
        name: string;
        role: UserRole;
        headline: string;
        bio: string;
        location: string;
        avatarUrl: string;
        skills: string[];
        connections: SocialConnections;
        isOpenToWork: boolean;
    }
): Promise<AuthenticatedProfile> {
    const current = auth.currentUser;
    if (current) {
        await updateProfile(current, {
            displayName: updates.name.trim() || current.displayName || undefined,
            photoURL: updates.avatarUrl.trim() || current.photoURL || undefined,
        });
    }

    const cleanConnections: SocialConnections = {
        github: updates.connections.github.trim(),
        facebook: updates.connections.facebook.trim(),
        linkedin: updates.connections.linkedin.trim(),
        website: updates.connections.website.trim(),
    };

    const userDocRef = doc(db, "users", uid);
    await setDoc(
        userDocRef,
        {
            name: updates.name.trim(),
            role: updates.role,
            headline: updates.headline.trim(),
            bio: updates.bio.trim(),
            location: updates.location.trim(),
            avatarUrl: updates.avatarUrl.trim(),
            skills: updates.skills,
            connections: cleanConnections,
            isOpenToWork: updates.isOpenToWork,
            needsProfileSetup: false,
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );

    const snap = await getDoc(userDocRef);
    const data = (snap.data() || {}) as Record<string, unknown>;

    return mapDocToProfile(
        uid,
        current?.email || "",
        updates.name.trim(),
        updates.avatarUrl.trim(),
        data
    );
}

export async function addUserWorkPost(
    uid: string,
    currentProjects: ProfileWorkItem[],
    work: {
        title: string;
        summary: string;
        stack: string[];
        link?: string;
        mediaUrl?: string;
        mediaKind?: "image" | "video";
        status: string;
    }
): Promise<ProfileWorkItem[]> {
    const now = new Date();
    const createdAtLabel = now.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });

    const newWork: ProfileWorkItem = {
        id: `work-${Date.now()}`,
        title: work.title.trim(),
        summary: work.summary.trim(),
        stack: work.stack,
        link: work.link?.trim() || "",
        mediaUrl: work.mediaUrl?.trim() || "",
        mediaKind: work.mediaKind,
        status: work.status.trim() || "Completed",
        createdAtLabel,
    };

    const nextProjects = [newWork, ...currentProjects];
    await setDoc(
        doc(db, "users", uid),
        {
            projects: nextProjects,
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );

    return nextProjects;
}

export async function removeUserWorkPost(
    uid: string,
    currentProjects: ProfileWorkItem[],
    workId: string
): Promise<ProfileWorkItem[]> {
    const nextProjects = currentProjects.filter((item) => item.id !== workId);
    await setDoc(
        doc(db, "users", uid),
        {
            projects: nextProjects,
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );
    return nextProjects;
}

export async function signUpWithEmail(params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    headline: string;
}): Promise<AuthenticatedProfile> {
    const { name, email, password, role, headline } = params;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
    );
    const firebaseUser = credential.user;

    await updateProfile(firebaseUser, {
        displayName: trimmedName,
    });

    return ensureUserDoc(firebaseUser, {
        name: trimmedName,
        role,
        headline,
        needsProfileSetup: true,
    });
}

export async function loginWithEmail(params: {
    email: string;
    password: string;
}): Promise<AuthenticatedProfile> {
    const credential = await signInWithEmailAndPassword(
        auth,
        params.email.trim(),
        params.password
    );
    return ensureUserDoc(credential.user);
}

export async function loginWithGoogle(
    preferredRole?: UserRole,
    forceSetup = false
): Promise<AuthenticatedProfile> {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        const additional = getAdditionalUserInfo(result);
        const isNew = Boolean(additional?.isNewUser) || forceSetup;

        return ensureUserDoc(result.user, {
            role: preferredRole,
            needsProfileSetup: isNew ? true : undefined,
        });
    } catch (err) {
        const code =
            typeof err === "object" && err !== null && "code" in err
                ? String((err as { code?: string }).code || "")
                : "";

        if (
            code === "auth/popup-blocked" ||
            code === "auth/operation-not-supported-in-this-environment"
        ) {
            await signInWithRedirect(auth, googleProvider);
            throw new Error("Redirecting to Google sign-in...");
        }

        throw err;
    }
}

export async function logoutUser(): Promise<void> {
    await signOut(auth);
}

export function subscribeToAuthProfile(
    onChange: (profile: AuthenticatedProfile | null) => void
): () => void {
    let unsubDoc: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
        if (unsubDoc) {
            unsubDoc();
            unsubDoc = null;
        }

        if (!firebaseUser) {
            onChange(null);
            return;
        }

        void ensureUserDoc(firebaseUser).then((initialProfile) => {
            onChange(initialProfile);

            unsubDoc = onSnapshot(doc(db, "users", firebaseUser.uid), (snap) => {
                if (!snap.exists()) return;
                const data = snap.data() as Record<string, unknown>;
                const fallbackName =
                    firebaseUser.displayName ||
                    firebaseUser.email?.split("@")[0] ||
                    "Member";
                const fallbackAvatar = firebaseUser.photoURL || "";
                onChange(
                    mapDocToProfile(
                        firebaseUser.uid,
                        firebaseUser.email || "",
                        fallbackName,
                        fallbackAvatar,
                        data
                    )
                );
            });
        });
    });

    return () => {
        if (unsubDoc) unsubDoc();
        unsubAuth();
    };
}

export function subscribeToLiveMembers(
    onUpdate: (members: ServerMember[]) => void
): () => void {
    return onSnapshot(collection(db, "users"), (snapshot) => {
        const list: ServerMember[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data() as Record<string, unknown>;
            return {
                id: docSnap.id,
                name: String(data.name || "Member"),
                role: (data.role as UserRole) || "DEV",
                headline: String(data.headline || "Destoke Member"),
                avatarUrl: typeof data.avatarUrl === "string" ? data.avatarUrl : "",
                status: "online",
            };
        });
        onUpdate(list);
    });
}