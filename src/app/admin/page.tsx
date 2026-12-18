"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Film,
  Heart,
  Image as ImageIcon,
  Lock,
  Music,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  EngagementSiteData,
  PHOTO_COLLECTIONS,
  PhotoCollection,
  PhotoItem,
} from "@/types/engagement";

type AdminTab = "couple" | "photos" | "video" | "story";

export default function AdminDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState<EngagementSiteData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("couple");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("engagement_admin_token");
    if (saved) setToken(saved);

    fetch("/api/memories")
      .then((res) => res.json())
      .then((json: EngagementSiteData) => setData(json))
      .catch(() => setStatusMsg("Failed to load site data."));
  }, []);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Invalid password");
        return;
      }
      sessionStorage.setItem("engagement_admin_token", json.token);
      setToken(json.token);
      setPassword("");
    } catch {
      setAuthError("Network error while verifying password.");
    }
  };

  const handleUploadFile = async (
    file: File,
    category: string
  ): Promise<string | null> => {
    if (!token) return null;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Upload failed");
        return null;
      }
      showToast(`Uploaded ${file.name}`);
      return json.url as string;
    } catch {
      showToast("Error uploading file.");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!data || !token) return;
    setSaving(true);
    try {
      const res = await fetch("/api/memories", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 401) {
          sessionStorage.removeItem("engagement_admin_token");
          setToken(null);
        }
        showToast("Failed to save changes.");
        return;
      }
      showToast("All changes saved & published!");
    } catch {
      showToast("Error saving changes.");
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#0a0809] text-[#faf7f2] flex items-center justify-center px-5">
        <div className="glass-luxury w-full max-w-md rounded-3xl p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 text-[#f3e5ab]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-serif-display text-3xl text-[#faf7f2]">
              Memories Admin
            </h1>
            <p className="mt-2 text-xs text-[#faf7f2]/65">
              Enter your dashboard password to upload photos, videos, music, and
              customize the ceremony details.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs uppercase tracking-widest text-[#f3e5ab] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Default: memories2026"
                required
                className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-3 text-sm text-[#faf7f2] outline-none focus:border-[#d4af37]"
              />
            </div>

            {authError && (
              <p className="text-xs text-rose-400">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-[#b88920] to-[#e6c767] py-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#0a0809] shadow-lg hover:brightness-105 cursor-pointer"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#f3e5ab]/75 hover:text-[#f3e5ab]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Engagement Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0809] text-[#f3e5ab] flex items-center justify-center text-sm tracking-widest uppercase">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0809] text-[#faf7f2] pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#d4af37]/20 bg-[#0a0809]/90 backdrop-blur-xl px-5 sm:px-8 py-4">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="glass-luxury inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-wider text-[#f3e5ab] hover:border-[#d4af37]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Site</span>
            </Link>
            <div>
              <h1 className="font-serif-display text-2xl text-[#faf7f2]">
                Ceremony <span className="text-gold-gradient">Studio</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {statusMsg && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 px-3.5 py-1.5 text-xs text-[#f3e5ab]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#d4af37]" />
                {statusMsg}
              </span>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b88920] to-[#e6c767] px-6 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#0a0809] shadow-lg hover:scale-105 transition disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-8">
        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2.5">
          {(
            [
              { id: "couple", label: "Couple & Theme", icon: Heart },
              { id: "photos", label: "Photos & Collections", icon: ImageIcon },
              { id: "video", label: "Engagement Film", icon: Film },
              { id: "story", label: "Music & Love Story", icon: Music },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs tracking-[0.16em] uppercase transition cursor-pointer ${
                activeTab === id
                  ? "bg-gradient-to-r from-[#b88920] to-[#e6c767] text-[#0a0809] font-semibold"
                  : "glass-luxury text-[#faf7f2]/80 hover:text-[#f3e5ab]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Couple Details */}
        {activeTab === "couple" && (
          <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-serif-display text-2xl text-[#f3e5ab]">
              Couple &amp; Ceremony Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Partner One Name
                </label>
                <input
                  type="text"
                  value={data.couple.partnerOne}
                  onChange={(e) =>
                    setData({
                      ...data,
                      couple: { ...data.couple, partnerOne: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Partner Two Name
                </label>
                <input
                  type="text"
                  value={data.couple.partnerTwo}
                  onChange={(e) =>
                    setData({
                      ...data,
                      couple: { ...data.couple, partnerTwo: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Engagement Date
                </label>
                <input
                  type="text"
                  value={data.couple.engagementDate}
                  onChange={(e) =>
                    setData({
                      ...data,
                      couple: {
                        ...data.couple,
                        engagementDate: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Venue
                </label>
                <input
                  type="text"
                  value={data.couple.venue}
                  onChange={(e) =>
                    setData({
                      ...data,
                      couple: { ...data.couple, venue: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                Hero Tagline
              </label>
              <input
                type="text"
                value={data.couple.tagline}
                onChange={(e) =>
                  setData({
                    ...data,
                    couple: { ...data.couple, tagline: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                Closing Message
              </label>
              <input
                type="text"
                value={data.couple.closingMessage}
                onChange={(e) =>
                  setData({
                    ...data,
                    couple: { ...data.couple, closingMessage: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
              {(
                [
                  ["openingPhotoUrl", "Opening Curtain Photo"],
                  ["heroPrimaryPhotoUrl", "Hero Primary Photo"],
                  ["closingPhotoUrl", "Closing Section Photo"],
                ] as const
              ).map(([field, label]) => (
                <div
                  key={field}
                  className="rounded-2xl border border-[#d4af37]/25 bg-[#141013] p-4 space-y-3"
                >
                  <p className="text-xs uppercase tracking-wider text-[#f3e5ab]">
                    {label}
                  </p>
                  <img
                    src={data.couple[field]}
                    alt={label}
                    className="h-32 w-full rounded-xl object-cover"
                  />
                  <label className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 px-3 py-1.5 text-xs text-[#f3e5ab] hover:bg-[#d4af37]/15 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Replace Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await handleUploadFile(file, "couple");
                        if (url) {
                          setData((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  couple: { ...prev.couple, [field]: url },
                                }
                              : prev
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Photos & Collections */}
        {activeTab === "photos" && (
          <div className="space-y-6">
            <div className="glass-luxury rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif-display text-2xl text-[#f3e5ab]">
                  Photo Gallery ({data.photos.length})
                </h2>
                <p className="text-xs text-[#faf7f2]/65">
                  Upload engagement photographs, organize by collection, or mark
                  featured highlights.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b88920] to-[#e6c767] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0a0809] cursor-pointer">
                <Plus className="h-4 w-4" />
                <span>{uploading ? "Uploading..." : "Upload New Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    for (const file of files) {
                      const url = await handleUploadFile(file, "photos");
                      if (url) {
                        const newPhoto: PhotoItem = {
                          id: `photo-${Date.now()}-${Math.random()
                            .toString(36)
                            .slice(2, 6)}`,
                          title: file.name.replace(/\.[^/.]+$/, ""),
                          caption: "A cherished engagement ceremony moment.",
                          collection: "Couple Moments",
                          url,
                          featured: false,
                          createdAt: new Date().toISOString(),
                        };
                        setData((prev) =>
                          prev
                            ? { ...prev, photos: [newPhoto, ...prev.photos] }
                            : prev
                        );
                      }
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="glass-luxury rounded-2xl p-4 flex flex-col sm:flex-row gap-4"
                >
                  <div className="sm:w-36 shrink-0 space-y-2">
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="h-32 w-full rounded-xl object-cover"
                    />
                    <label className="flex items-center justify-center gap-1.5 rounded-full border border-[#d4af37]/35 px-2.5 py-1 text-[11px] text-[#f3e5ab] hover:bg-[#d4af37]/15 cursor-pointer">
                      <Upload className="h-3 w-3" />
                      <span>Replace</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await handleUploadFile(file, "photos");
                          if (url) {
                            setData((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    photos: prev.photos.map((p) =>
                                      p.id === photo.id ? { ...p, url } : p
                                    ),
                                  }
                                : prev
                            );
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <input
                      type="text"
                      value={photo.title}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photos: data.photos.map((p) =>
                            p.id === photo.id
                              ? { ...p, title: e.target.value }
                              : p
                          ),
                        })
                      }
                      placeholder="Photo title"
                      className="w-full rounded-lg border border-[#d4af37]/25 bg-[#141013] px-3 py-1.5 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={photo.caption}
                      onChange={(e) =>
                        setData({
                          ...data,
                          photos: data.photos.map((p) =>
                            p.id === photo.id
                              ? { ...p, caption: e.target.value }
                              : p
                          ),
                        })
                      }
                      placeholder="Caption"
                      className="w-full rounded-lg border border-[#d4af37]/25 bg-[#141013] px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={photo.collection}
                        onChange={(e) =>
                          setData({
                            ...data,
                            photos: data.photos.map((p) =>
                              p.id === photo.id
                                ? {
                                    ...p,
                                    collection: e.target
                                      .value as PhotoCollection,
                                  }
                                : p
                            ),
                          })
                        }
                        className="rounded-lg border border-[#d4af37]/30 bg-[#141013] px-2.5 py-1.5 text-xs text-[#f3e5ab]"
                      >
                        {PHOTO_COLLECTIONS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              photos: data.photos.map((p) =>
                                p.id === photo.id
                                  ? { ...p, featured: !p.featured }
                                  : p
                              ),
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] cursor-pointer ${
                            photo.featured
                              ? "bg-[#d4af37] text-[#0a0809] font-semibold"
                              : "border border-white/20 text-[#faf7f2]/65"
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>Featured</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setData({
                              ...data,
                              photos: data.photos.filter(
                                (p) => p.id !== photo.id
                              ),
                            })
                          }
                          aria-label={`Delete ${photo.title}`}
                          className="rounded-full p-1.5 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Engagement Film & Highlights */}
        {activeTab === "video" && (
          <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-serif-display text-2xl text-[#f3e5ab]">
              Complete Engagement Film
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Film Title
                </label>
                <input
                  type="text"
                  value={data.video.title}
                  onChange={(e) =>
                    setData({
                      ...data,
                      video: { ...data.video, title: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#faf7f2]/70 mb-1.5">
                  Film Subtitle
                </label>
                <input
                  type="text"
                  value={data.video.subtitle}
                  onChange={(e) =>
                    setData({
                      ...data,
                      video: { ...data.video, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#d4af37]/25 bg-[#141013] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#f3e5ab]">
                  Current Video Source
                </p>
                <p className="text-xs text-[#faf7f2]/65 mt-1 break-all">
                  {data.video.url}
                </p>
              </div>
              <label className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b88920] to-[#e6c767] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0a0809] cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>{uploading ? "Uploading..." : "Upload Engagement MP4"}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await handleUploadFile(file, "video");
                    if (url) {
                      setData((prev) =>
                        prev
                          ? { ...prev, video: { ...prev.video, url } }
                          : prev
                      );
                    }
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {/* Tab 4: Music & Love Story */}
        {activeTab === "story" && (
          <div className="space-y-6">
            <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-serif-display text-2xl text-[#f3e5ab]">
                Background Music
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={data.music.title}
                  onChange={(e) =>
                    setData({
                      ...data,
                      music: { ...data.music, title: e.target.value },
                    })
                  }
                  placeholder="Track Title"
                  className="rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={data.music.artist}
                  onChange={(e) =>
                    setData({
                      ...data,
                      music: { ...data.music, artist: e.target.value },
                    })
                  }
                  placeholder="Artist / Ensemble"
                  className="rounded-xl border border-[#d4af37]/30 bg-[#141013] px-4 py-2.5 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#faf7f2]/65">
                  Current Track: {data.music.url}
                </p>
                <label className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#f3e5ab] hover:bg-[#d4af37]/15 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload MP3 / Audio</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await handleUploadFile(file, "audio");
                      if (url) {
                        setData((prev) =>
                          prev
                            ? { ...prev, music: { ...prev.music, url } }
                            : prev
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl text-[#f3e5ab]">
                  Love Story Timeline ({data.timeline.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      timeline: [
                        ...data.timeline,
                        {
                          id: `tl-${Date.now()}`,
                          date: "2026",
                          title: "New Milestone",
                          subtitle: "Special Chapter",
                          description: "Add a memory description...",
                          photoUrl:
                            data.photos[0]?.url ||
                            "/media/photos/engagement-hero.jpg",
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#f3e5ab] hover:bg-[#d4af37]/15 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Chapter</span>
                </button>
              </div>

              <div className="space-y-4">
                {data.timeline.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl border border-[#d4af37]/25 bg-[#141013] p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={ev.date}
                        onChange={(e) =>
                          setData({
                            ...data,
                            timeline: data.timeline.map((item) =>
                              item.id === ev.id
                                ? { ...item, date: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="Date"
                        className="rounded-lg border border-[#d4af37]/25 bg-[#0a0809] px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={ev.subtitle}
                        onChange={(e) =>
                          setData({
                            ...data,
                            timeline: data.timeline.map((item) =>
                              item.id === ev.id
                                ? { ...item, subtitle: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="Subtitle"
                        className="rounded-lg border border-[#d4af37]/25 bg-[#0a0809] px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={ev.title}
                        onChange={(e) =>
                          setData({
                            ...data,
                            timeline: data.timeline.map((item) =>
                              item.id === ev.id
                                ? { ...item, title: e.target.value }
                                : item
                            ),
                          })
                        }
                        placeholder="Title"
                        className="rounded-lg border border-[#d4af37]/25 bg-[#0a0809] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={ev.description}
                      onChange={(e) =>
                        setData({
                          ...data,
                          timeline: data.timeline.map((item) =>
                            item.id === ev.id
                              ? { ...item, description: e.target.value }
                              : item
                          ),
                        })
                      }
                      className="w-full rounded-lg border border-[#d4af37]/25 bg-[#0a0809] px-3 py-1.5 text-xs"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setData({
                            ...data,
                            timeline: data.timeline.filter(
                              (item) => item.id !== ev.id
                            ),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-400 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove Chapter</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
