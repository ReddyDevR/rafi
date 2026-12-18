"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from "lucide-react";
import { PhotoItem } from "@/types/engagement";

interface CinematicSlideshowProps {
  isOpen: boolean;
  photos: PhotoItem[];
  onClose: () => void;
}

export default function CinematicSlideshow({
  isOpen,
  photos,
  onClose,
}: CinematicSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!isOpen || !autoPlay || photos.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % photos.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isOpen, autoPlay, photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight")
        setIndex((i) => (i + 1) % Math.max(1, photos.length));
      if (e.key === "ArrowLeft")
        setIndex(
          (i) => (i - 1 + Math.max(1, photos.length)) % Math.max(1, photos.length)
        );
      if (e.key === " ") {
        e.preventDefault();
        setAutoPlay((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, photos.length, onClose]);

  const current = photos[index];

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#060405] text-[#faf7f2]"
          role="dialog"
          aria-modal="true"
          aria-label="Cinematic Slideshow"
        >
          {/* Top Bar */}
          <div className="relative z-20 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/80 to-transparent">
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#d4af37]">
                Cinematic Slideshow • {current.collection}
              </p>
              <h3 className="font-serif-display text-2xl text-[#faf7f2]">
                {current.title}
              </h3>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? "Pause slideshow" : "Play slideshow"}
                className="glass-luxury rounded-full px-4 py-2 text-xs uppercase tracking-widest text-[#f3e5ab] flex items-center gap-2 cursor-pointer"
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close slideshow"
                className="glass-luxury rounded-full p-2.5 text-[#faf7f2] hover:border-[#d4af37] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Slide Area */}
          <div className="relative flex-1 flex items-center justify-center overflow-hidden px-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 1.1, ease: "easeInOut" }}
                className="relative max-h-[74vh] max-w-5xl w-full flex items-center justify-center"
              >
                <img
                  src={current.url}
                  alt={current.title}
                  className="max-h-[72vh] w-auto rounded-2xl object-contain border border-[#d4af37]/30 shadow-[0_30px_90px_rgba(0,0,0,0.85)] animate-ken-burns"
                />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + photos.length) % photos.length)
              }
              aria-label="Previous slide"
              className="absolute left-5 glass-luxury rounded-full p-3 text-[#f3e5ab] hover:scale-110 transition cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % photos.length)}
              aria-label="Next slide"
              className="absolute right-5 glass-luxury rounded-full p-3 text-[#f3e5ab] hover:scale-110 transition cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Caption & Progress Dots */}
          <div className="relative z-20 px-6 py-5 text-center bg-gradient-to-t from-black/85 to-transparent">
            <p className="text-sm sm:text-base text-[#faf7f2]/85 max-w-2xl mx-auto">
              {current.caption}
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              {photos.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === index
                      ? "w-8 bg-[#d4af37]"
                      : "w-2 bg-[#faf7f2]/25 hover:bg-[#f3e5ab]/60"
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
