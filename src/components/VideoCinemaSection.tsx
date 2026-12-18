"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Box,
  Maximize,
  Monitor,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { EngagementSiteData } from "@/types/engagement";

const Cinema3DStage = dynamic(() => import("./Cinema3DStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] sm:h-[520px] lg:h-[580px] items-center justify-center rounded-2xl bg-[#0b080a] text-xs tracking-widest uppercase text-[#f3e5ab]/65">
      Initializing 3D Virtual Cinema...
    </div>
  ),
});

interface VideoCinemaSectionProps {
  data: EngagementSiteData;
  seekRequest: { time: number; id: number } | null;
  onFilmPlayStateChange?: (playing: boolean) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function VideoCinemaSection({
  data,
  seekRequest,
  onFilmPlayStateChange,
}: VideoCinemaSectionProps) {
  const { video, photos, couple } = data;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<"normal" | "3d">("normal");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(272);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [usingFallbackReel, setUsingFallbackReel] = useState(false);

  // Start animated canvas film reel if real MP4 isn't uploaded yet
  useEffect(() => {
    if (!usingFallbackReel) return;
    const canvas = fallbackCanvasRef.current;
    const vid = videoRef.current;
    if (!canvas || !vid) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 1280;
    canvas.height = 720;

    const imgs: HTMLImageElement[] = photos.slice(0, 4).map((p) => {
      const img = new Image();
      img.src = p.url;
      return img;
    });

    let rafId = 0;
    let virtualSec = 0;
    let lastTs = performance.now();

    const draw = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (isPlaying) {
        virtualSec = (virtualSec + dt * playbackRate) % 272;
        setCurrentTime(virtualSec);
      }

      ctx.fillStyle = "#0a0809";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const slideIdx = Math.floor(virtualSec / 8) % Math.max(1, imgs.length);
      const slideProgress = (virtualSec % 8) / 8;
      const img = imgs[slideIdx];

      if (img && img.complete && img.naturalWidth > 0) {
        const scale = 1 + slideProgress * 0.08;
        const w = canvas.width * scale;
        const h = canvas.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(
          img,
          (canvas.width - w) / 2,
          (canvas.height - h) / 2,
          w,
          h
        );
        ctx.restore();
      }

      // Luxury vignette & title overlay
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        150,
        canvas.width / 2,
        canvas.height / 2,
        720
      );
      grad.addColorStop(0, "rgba(10,8,9,0.05)");
      grad.addColorStop(1, "rgba(10,8,9,0.82)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(243, 229, 171, 0.9)";
      ctx.font = "300 44px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `${couple.partnerOne} & ${couple.partnerTwo}`,
        canvas.width / 2,
        canvas.height - 90
      );

      ctx.fillStyle = "rgba(250, 247, 242, 0.72)";
      ctx.font = "400 18px sans-serif";
      ctx.fillText(
        `${video.title} • ${couple.engagementDate}`,
        canvas.width / 2,
        canvas.height - 54
      );

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    try {
      const stream = canvas.captureStream(30);
      vid.srcObject = stream;
      if (isPlaying) {
        vid.play().catch(() => {});
      }
    } catch {
      // Ignore captureStream if unsupported
    }

    return () => cancelAnimationFrame(rafId);
  }, [usingFallbackReel, isPlaying, playbackRate, photos, couple, video.title]);

  // Handle highlight jump requests
  useEffect(() => {
    if (!seekRequest) return;
    const vid = videoRef.current;
    if (vid && !usingFallbackReel) {
      vid.currentTime = seekRequest.time;
      vid.play().catch(() => {});
    }
    setCurrentTime(seekRequest.time);
    setIsPlaying(true);
    onFilmPlayStateChange?.(true);
    document.getElementById("cinema")?.scrollIntoView({ behavior: "smooth" });
  }, [seekRequest, usingFallbackReel, onFilmPlayStateChange]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isPlaying) {
      vid.pause();
      setIsPlaying(false);
      onFilmPlayStateChange?.(false);
    } else {
      vid.play().catch(() => {});
      setIsPlaying(true);
      onFilmPlayStateChange?.(true);
    }
  };

  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(duration, newTime));
    setCurrentTime(clamped);
    if (videoRef.current && !usingFallbackReel) {
      videoRef.current.currentTime = clamped;
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    setMuted(val === 0);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current && document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch {
      // PiP not supported or blocked
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (containerRef.current) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen blocked
    }
  };

  // Keyboard shortcuts when cinema container is focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key.toLowerCase() === "m") {
      toggleMute();
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleSeek(currentTime - 10);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleSeek(currentTime + 10);
    }
  };

  return (
    <section id="cinema" className="relative py-24 px-5 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <p className="text-xs tracking-[0.35em] uppercase text-[#d4af37] mb-3">
            Feature Presentation
          </p>
          <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-light text-[#faf7f2]">
            {video.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-gold-gradient">
              {video.title.split(" ").slice(-1)}
            </span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-[#faf7f2]/70">
            {video.subtitle}
          </p>
        </motion.div>

        {/* Viewing Mode Switcher */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setMode("normal")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs tracking-[0.18em] uppercase transition-all cursor-pointer ${
              mode === "normal"
                ? "bg-gradient-to-r from-[#b88920] to-[#e6c767] text-[#0a0809] font-semibold shadow-[0_0_25px_rgba(212,175,55,0.4)]"
                : "glass-luxury text-[#faf7f2]/80 hover:text-[#f3e5ab]"
            }`}
          >
            <Monitor className="h-4 w-4" />
            <span>Normal Video Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("3d")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs tracking-[0.18em] uppercase transition-all cursor-pointer ${
              mode === "3d"
                ? "bg-gradient-to-r from-[#b88920] to-[#e6c767] text-[#0a0809] font-semibold shadow-[0_0_25px_rgba(212,175,55,0.4)]"
                : "glass-luxury text-[#faf7f2]/80 hover:text-[#f3e5ab]"
            }`}
          >
            <Box className="h-4 w-4" />
            <span>3D Cinematic Mode</span>
          </button>
        </div>

        {/* Player Container */}
        <div
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label="Engagement Film Player"
          className="glass-luxury rounded-3xl p-3 sm:p-5 outline-none focus:ring-2 focus:ring-[#d4af37]/50"
        >
          {/* Hidden fallback canvas for sample film reel */}
          <canvas ref={fallbackCanvasRef} className="hidden" />

          {/* Single persistent HTML5 Video Element */}
          <div
            className={
              mode === "normal"
                ? "relative aspect-video w-full overflow-hidden rounded-2xl bg-black"
                : "sr-only"
            }
          >
            <video
              ref={videoRef}
              src={usingFallbackReel ? undefined : video.url}
              poster={video.posterUrl}
              playsInline
              preload="metadata"
              crossOrigin="anonymous"
              onClick={togglePlay}
              onTimeUpdate={(e) => {
                if (!usingFallbackReel) {
                  setCurrentTime(e.currentTarget.currentTime);
                }
              }}
              onLoadedMetadata={(e) => {
                if (
                  !usingFallbackReel &&
                  Number.isFinite(e.currentTarget.duration)
                ) {
                  setDuration(e.currentTarget.duration);
                }
              }}
              onEnded={() => {
                setIsPlaying(false);
                onFilmPlayStateChange?.(false);
              }}
              onError={() => {
                setUsingFallbackReel(true);
              }}
              className="h-full w-full object-contain cursor-pointer"
            />

            {mode === "normal" && !isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play engagement film"
                className="absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/20 cursor-pointer"
              >
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#f3e5ab] to-[#b88920] text-[#0a0809] shadow-[0_0_50px_rgba(212,175,55,0.6)] transition-transform hover:scale-110">
                  <Play className="h-8 w-8 translate-x-0.5" />
                </span>
              </button>
            )}
          </div>

          {/* 3D Virtual Cinema Stage */}
          {mode === "3d" && (
            <div className="relative">
              <Cinema3DStage
                videoElement={videoRef.current}
                posterUrl={video.posterUrl}
                isPlaying={isPlaying}
              />
              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play 3D cinema film"
                  className="absolute inset-0 flex items-center justify-center cursor-pointer"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#f3e5ab] to-[#b88920] text-[#0a0809] shadow-[0_0_50px_rgba(212,175,55,0.65)] transition-transform hover:scale-110">
                    <Play className="h-8 w-8 translate-x-0.5" />
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Custom Luxury Control Bar */}
          <div className="mt-4 space-y-3 px-1">
            {/* Seek / Progress Bar */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-[#f3e5ab] w-11">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                aria-label="Seek video timeline"
                className="flex-1 accent-[#d4af37] cursor-pointer h-1.5 rounded-lg"
              />
              <span className="text-xs font-mono text-[#faf7f2]/65 w-11 text-right">
                {formatTime(duration)}
              </span>
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f3e5ab] to-[#b88920] text-[#0a0809] shadow-md hover:scale-105 transition cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[1px]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSeek(currentTime - 10)}
                  aria-label="Rewind 10 seconds"
                  className="rounded-full p-2 text-[#faf7f2]/80 hover:text-[#f3e5ab] hover:bg-white/5 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSeek(currentTime + 10)}
                  aria-label="Forward 10 seconds"
                  className="rounded-full p-2 text-[#faf7f2]/80 hover:text-[#f3e5ab] hover:bg-white/5 cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" />
                </button>

                {/* Volume */}
                <div className="flex items-center gap-2 ml-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="p-1.5 text-[#f3e5ab] hover:text-white cursor-pointer"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={muted ? 0 : volume}
                    onChange={(e) =>
                      handleVolumeChange(parseFloat(e.target.value))
                    }
                    aria-label="Video volume"
                    className="w-16 sm:w-24 accent-[#d4af37] cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {usingFallbackReel && (
                  <span className="hidden md:inline-block rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1 text-[10px] tracking-wider uppercase text-[#f3e5ab]">
                    Sample Reel • Upload MP4 in Admin
                  </span>
                )}

                {/* Playback Speed */}
                <select
                  value={playbackRate}
                  onChange={(e) =>
                    handleSpeedChange(parseFloat(e.target.value))
                  }
                  aria-label="Playback speed"
                  className="rounded-full bg-[#141013] border border-[#d4af37]/30 px-3 py-1.5 text-xs text-[#f3e5ab] outline-none cursor-pointer"
                >
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <option key={rate} value={rate}>
                      {rate}x
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={togglePiP}
                  aria-label="Picture in Picture"
                  title="Picture in Picture"
                  className="rounded-full p-2 text-[#faf7f2]/80 hover:text-[#f3e5ab] hover:bg-white/5 cursor-pointer"
                >
                  <PictureInPicture2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Fullscreen"
                  title="Fullscreen (F)"
                  className="rounded-full p-2 text-[#faf7f2]/80 hover:text-[#f3e5ab] hover:bg-white/5 cursor-pointer"
                >
                  <Maximize className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
