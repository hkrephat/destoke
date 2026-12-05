"use client";

import React, { useEffect, useState } from "react";
import { Check, Link2, Sparkles, Upload, X } from "lucide-react";
import { UserRole } from "@/types/destoke";
import {
    AuthenticatedProfile,
    SocialConnections,
    updateUserProfileData,
} from "@/services/authService";
import { uploadMediaToPcServer } from "@/services/localMediaService";

interface ProfileSetupModalProps {
    isOpen: boolean;
    profile: AuthenticatedProfile | null;
    onClose: () => void;
    onSaved: (updated: AuthenticatedProfile) => void;
}

export function ProfileSetupModal({
    isOpen,
    profile,
    onClose,
    onSaved,
}: ProfileSetupModalProps) {
    const [name, setName] = useState("");
    const [role, setRole] = useState<UserRole>("DEV");
    const [headline, setHeadline] = useState("");
    const [location, setLocation] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("");
    const [bio, setBio] = useState("");
    const [skillsInput, setSkillsInput] = useState("");
    const [github, setGithub] = useState("");
    const [facebook, setFacebook] = useState("");
    const [linkedin, setLinkedin] = useState("");
    const [website, setWebsite] = useState("");
    const [isOpenToWork, setIsOpenToWork] = useState(true);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        if (!profile) return;
        setName(profile.name || "");
        setRole(profile.role || "DEV");
        setHeadline(profile.headline || "");
        setLocation(profile.location || "");
        setAvatarUrl(profile.avatarUrl || "");
        setBio(profile.bio || "");
        setSkillsInput(profile.skills.join(", "));
        setGithub(profile.connections?.github || "");
        setFacebook(profile.connections?.facebook || "");
        setLinkedin(profile.connections?.linkedin || "");
        setWebsite(profile.connections?.website || "");
        setIsOpenToWork(profile.isOpenToWork);
    }, [profile]);

    if (!isOpen || !profile) return null;

    const handleAvatarFileChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingAvatar(true);
        setErrorMsg(null);
        try {
            const uploaded = await uploadMediaToPcServer(file);
            if (uploaded.kind !== "image") {
                setErrorMsg("Please choose an image file for your profile picture.");
                return;
            }
            setAvatarUrl(uploaded.url);
        } catch (err) {
            const msg =
                err instanceof Error ? err.message : "Failed to upload avatar.";
            setErrorMsg(msg);
        } finally {
            setUploadingAvatar(false);
            e.target.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setErrorMsg("Display name is required.");
            return;
        }

        setSaving(true);
        setErrorMsg(null);

        try {
            const skills = skillsInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

            const connections: SocialConnections = {
                github: github.trim(),
                facebook: facebook.trim(),
                linkedin: linkedin.trim(),
                website: website.trim(),
            };

            const updated = await updateUserProfileData(profile.uid, {
                name,
                role,
                headline,
                bio,
                location,
                avatarUrl,
                skills,
                connections,
                isOpenToWork,
            });

            onSaved(updated);
            onClose();
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Could not save profile.";
            setErrorMsg(message);
        } finally {
            setSaving(false);
        }
    };

    const initials = (name || "ME")
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-lg max-h-[90vh] rounded-xl bg-[#11141C] border border-[#222736] shadow-2xl flex flex-col overflow-hidden">
                <div className="h-12 px-5 border-b border-[#222736] bg-[#0D1017] flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                        <Sparkles className="w-3.5 h-3.5 text-[#6366F1]" />
                        <span>Set Up & Edit Profile</span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#171B26]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="p-5 space-y-3.5 overflow-y-auto"
                >
                    {/* Profile Picture Upload */}
                    <div className="flex items-center gap-3.5 rounded-xl bg-[#0A0C10] border border-[#222736] p-3">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={name || "Profile picture"}
                                className="w-12 h-12 rounded-xl object-cover border border-[#222736] shrink-0"
                            />
                        ) : (
                            <div className="w-12 h-12 rounded-xl bg-[#171B26] border border-[#222736] flex items-center justify-center font-mono text-sm font-bold text-slate-100 shrink-0">
                                {initials}
                            </div>
                        )}

                        <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-slate-100">
                                Profile Picture
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                                {avatarUrl || "Upload from your PC local server"}
                            </div>
                        </div>

                        <label className="px-3 py-1.5 rounded-lg bg-[#171B26] hover:bg-[#1F2534] border border-[#222736] text-xs font-medium text-indigo-300 flex items-center gap-1.5 cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingAvatar ? "Uploading..." : "Upload Photo"}</span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarFileChange}
                                disabled={uploadingAvatar}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Display Name
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Primary Role
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs font-mono text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            >
                                <option value="DEV">DEV</option>
                                <option value="DESIGNER">DESIGNER</option>
                                <option value="CLIENT">CLIENT</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Headline
                            </label>
                            <input
                                type="text"
                                value={headline}
                                onChange={(e) => setHeadline(e.target.value)}
                                placeholder="e.g. Full-Stack Developer"
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                                Location
                            </label>
                            <input
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g. Dhaka, Bangladesh"
                                className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                            Short Bio
                        </label>
                        <textarea
                            rows={2}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="What do you build, design, or hire for?"
                            className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1] resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                            Tech Stack & Tools (comma separated)
                        </label>
                        <input
                            type="text"
                            value={skillsInput}
                            onChange={(e) => setSkillsInput(e.target.value)}
                            placeholder="Next.js, Flutter, Firebase, Figma"
                            className="w-full px-3 py-2 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                        />
                    </div>

                    <div className="pt-1 border-t border-[#222736] space-y-2.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-slate-400">
                            <Link2 className="w-3.5 h-3.5 text-[#6366F1]" />
                            <span>Connections</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                                <label className="block text-[10px] font-mono text-slate-500 mb-1">
                                    GitHub URL or Username
                                </label>
                                <input
                                    type="text"
                                    value={github}
                                    onChange={(e) => setGithub(e.target.value)}
                                    placeholder="https://github.com/username"
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-mono text-slate-500 mb-1">
                                    Facebook URL or Profile
                                </label>
                                <input
                                    type="text"
                                    value={facebook}
                                    onChange={(e) => setFacebook(e.target.value)}
                                    placeholder="https://facebook.com/username"
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-mono text-slate-500 mb-1">
                                    LinkedIn URL
                                </label>
                                <input
                                    type="text"
                                    value={linkedin}
                                    onChange={(e) => setLinkedin(e.target.value)}
                                    placeholder="https://linkedin.com/in/username"
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-mono text-slate-500 mb-1">
                                    Portfolio / Website
                                </label>
                                <input
                                    type="text"
                                    value={website}
                                    onChange={(e) => setWebsite(e.target.value)}
                                    placeholder="https://your-site.com"
                                    className="w-full px-3 py-1.5 rounded-lg bg-[#0A0C10] border border-[#222736] text-xs text-slate-100 focus:outline-none focus:border-[#6366F1]"
                                />
                            </div>
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none pt-1">
                        <input
                            type="checkbox"
                            checked={isOpenToWork}
                            onChange={(e) => setIsOpenToWork(e.target.checked)}
                            className="rounded border-[#222736] bg-[#0A0C10] text-[#6366F1]"
                        />
                        <span>Show &ldquo;Open to Collaborate&rdquo; badge on profile</span>
                    </label>

                    {errorMsg && (
                        <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                            {errorMsg}
                        </div>
                    )}

                    <div className="pt-2 flex items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-3.5 py-2 rounded-lg bg-[#171B26] hover:bg-[#1E2433] text-slate-300 text-xs font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving || uploadingAvatar}
                            className="px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5"
                        >
                            <Check className="w-3.5 h-3.5" />
                            <span>{saving ? "Saving..." : "Save Profile"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}