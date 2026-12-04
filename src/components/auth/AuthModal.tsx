"use client";

import React, { useEffect, useState } from "react";
import { X, LogIn, UserPlus } from "lucide-react";
import { UserRole } from "@/types/destoke";
import {
    AuthenticatedProfile,
    loginWithEmail,
    loginWithGoogle,
    signUpWithEmail,
} from "@/services/authService";

interface AuthModalProps {
    isOpen: boolean;
    initialMode?: "login" | "signup";
    onClose: () => void;
    onSuccess: (profile: AuthenticatedProfile) => void;
}

export function AuthModal({
    isOpen,
    initialMode = "login",
    onClose,
    onSuccess,
}: AuthModalProps) {
    const [mode, setMode] = useState<"login" | "signup">(initialMode);
    const [name, setName] = useState("");
    const [role, setRole] = useState<UserRole>("DEV");
    const [headline, setHeadline] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode, isOpen]);

    if (!isOpen) return null;

    const handleGoogleAuth = async () => {
        setErrorMsg(null);
        setGoogleLoading(true);
        try {
            const profile = await loginWithGoogle(
                mode === "signup" ? role : undefined,
                mode === "signup"
            );
            onSuccess(profile);
            onClose();
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Google sign-in failed.";
            setErrorMsg(message);
        } finally {
            setGoogleLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSubmitting(true);

        try {
            let profile: AuthenticatedProfile;
            if (mode === "signup") {
                if (!name.trim()) {
                    setErrorMsg("Please enter your name.");
                    setSubmitting(false);
                    return;
                }
                profile = await signUpWithEmail({
                    name,
                    email,
                    password,
                    role,
                    headline,
                });
            } else {
                profile = await loginWithEmail({
                    email,
                    password,
                });
            }

            setPassword("");
            onSuccess(profile);
            onClose();
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Authentication failed.";
            setErrorMsg(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl bg-[#11141C] border border-[#222736] shadow-2xl overflow-hidden">
                <div className="h-12 px-4 border-b border-[#222736] bg-[#0D1017] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setMode("login");
                                setErrorMsg(null);
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${mode === "login"
                                    ? "bg-[#6366F1]/20 text-indigo-200 border border-[#6366F1]/40"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Log In</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setMode("signup");
                                setErrorMsg(null);
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${mode === "signup"
                                    ? "bg-[#6366F1]/20 text-indigo-200 border border-[#6366F1]/40"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Sign Up</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-5 space-y-3.5">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-100">
                            {mode === "signup"
                                ? "Create your Destoke account"
                                : "Sign in to Destoke"}
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {mode === "signup"
                                ? "Connect with Google to launch automatic profile setup."
                                : "Access your live threads, workspace servers, and profile."}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={googleLoading || submitting}
                        onClick={handleGoogleAuth}
                        className="w-full py-2 px-3 rounded-lg bg-[#171B26] hover:bg-[#1E2433] disabled:opacity-50 border border-[#222736] text-xs font-medium text-slate-100 flex items-center justify-center gap-2 transition-colors"
                    >
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                                fill="#EA4335"
                                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.8 5 12 5z"
                            />
                            <path
                                fill="#4285F4"
                                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.9-5 3.9-9.1z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 12.5s.6 3.1 1.6 5.1l3.7-2.8z"
                            />
                            <path
                                fill="#34A853"
                                d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.8-2.2-6.7-5.1l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
                            />
                        </svg>
                        <span>
                            {googleLoading
                                ? "Connecting Google..."
                                : mode === "signup"
                                    ? "Sign Up with Google"
                                    : "Continue with Google"}
                        </span>
                    </button>

                    <div className="relative py-1 flex items-center justify-center">
                        <div className="w-full h-px bg-[#222736]" />
                        <span className="px-2.5 text-[10px] font-mono uppercase text-slate-500 bg-[#11141C] shrink-0">
                            or email
                        </span>
                        <div className="w-full h-px bg-[#222736]" />
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-3">
                        {mode === "signup" && (
                            <>
                                <div>
                                    <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your display name"
                                        className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Role
                                        </label>
                                        <select
                                            value={role}
                                            onChange={(e) => setRole(e.target.value as UserRole)}
                                            className="w-full px-2.5 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        >
                                            <option value="DEV">DEV</option>
                                            <option value="DESIGNER">DESIGNER</option>
                                            <option value="CLIENT">CLIENT</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                            Headline
                                        </label>
                                        <input
                                            type="text"
                                            value={headline}
                                            onChange={(e) => setHeadline(e.target.value)}
                                            placeholder="e.g. Full-Stack Dev"
                                            className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="At least 6 characters"
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        {errorMsg && (
                            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                                {errorMsg}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || googleLoading}
                            className="w-full py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white text-xs font-medium transition-colors"
                        >
                            {submitting
                                ? mode === "signup"
                                    ? "Creating account..."
                                    : "Signing in..."
                                : mode === "signup"
                                    ? "Sign Up"
                                    : "Log In"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}