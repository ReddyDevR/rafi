"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, Music } from "lucide-react";
import AmbientEffects from "./AmbientEffects";

interface OpeningCurtainProps {
  partnerOne: string;
  partnerTwo: string;
  engagementDate: string;
  venue: string;
  openingPhotoUrl: string;
  isOpen: boolean;
  onOpenMemories: () => void;
  onToggleMusic: () => void;
  musicPlaying: boolean;
}

export default function OpeningCurtain({
  partnerOne,
  partnerTwo,
  engagementDate,
  venue,
  openingPhotoUrl,
  isOpen,
  onOpenMemories,
  onToggleMusic,
  musicPlaying,
}: OpeningCurtainProps) {
  const [openingAnimation, setOpeningAnimation] = useState(false);

  const handleOpen = () => {
    if (openingAnimation) return;
    setOpeningAnimation(true);
    onOpenMemories();
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.section
          key="opening-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.1, delay: 0.7 } }}
          className="fixed inset-0 z-50 overflow-hidden bg-[#0a0809] perspective-1200"
          aria-label="Engagement Ceremony Opening"
        >
          {/* High-intensity particles, petals & floating hearts */}
          <AmbientEffects intensity="high" showHearts showPetals />

          {/* Background full-screen couple photograph with cinematic Ken Burns */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={openingPhotoUrl}
              alt={`${partnerOne} and ${partnerTwo} Engagement`}
              className="h-full w-full object-cover object-center animate-ken-burns opacity-75"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, rgba(212,175,55,0.12) 0%, rgba(10,8,9,0.58) 55%, rgba(10,8,9,0.94) 100%)",
              }}
            />
          </div>

          {/* 3D Left Curtain Wing */}
          <motion.div
            initial={{ rotateY: 0, x: 0 }}
            animate={
              openingAnimation
                ? { rotateY: -86, x: "-102%", opacity: 0.2 }
                : { rotateY: 0, x: 0, opacity: 1 }
            }
            transition={{ duration: 1.45, ease: [0.77, 0, 0.175, 1] }}
            style={{ transformOrigin: "left center" }}
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#d4af37]/30 bg-gradient-to-r from-[#0d090b]/95 via-[#181115]/80 to-transparent backdrop-blur-[2px]"
          >
            <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-transparent via-[#d4af37]/60 to-transparent" />
          </motion.div>

          {/* 3D Right Curtain Wing */}
          <motion.div
            initial={{ rotateY: 0, x: 0 }}
            animate={
              openingAnimation
                ? { rotateY: 86, x: "102%", opacity: 0.2 }
                : { rotateY: 0, x: 0, opacity: 1 }
            }
            transition={{ duration: 1.45, ease: [0.77, 0, 0.175, 1] }}
            style={{ transformOrigin: "right center" }}
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#d4af37]/30 bg-gradient-to-l from-[#0d090b]/95 via-[#181115]/80 to-transparent backdrop-blur-[2px]"
          >
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-[#d4af37]/60 to-transparent" />
          </motion.div>

          {/* Golden light burst when opening */}
          {openingAnimation && (
            <motion.div
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.4, 2.2, 3] }}
              transition={{ duration: 1.3, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              <div className="h-96 w-96 rounded-full bg-radial from-[#fff3c4]/70 via-[#d4af37]/30 to-transparent blur-3xl" />
            </motion.div>
          )}

          {/* Top subtle music button */}
          <div className="relative z-30 flex items-center justify-end p-6">
            <button
              type="button"
              onClick={onToggleMusic}
              className="glass-luxury flex items-center gap-2 rounded-full px-4 py-2 text-xs tracking-widest uppercase text-[#f3e5ab] transition hover:border-[#d4af37] cursor-pointer"
            >
              <Music className="h-3.5 w-3.5" />
              {musicPlaying ? "Music On" : "Play Music"}
            </button>
          </div>

          {/* Center Invitation Content */}
          <motion.div
            animate={
              openingAnimation
                ? { opacity: 0, scale: 1.12, y: -20 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: 0.75 }}
            className="relative z-30 flex h-[calc(100vh-100px)] flex-col items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 }}
              className="mb-4 flex items-center gap-3 text-xs tracking-[0.35em] uppercase text-[#f3e5ab]/90"
            >
              <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#d4af37]" />
              <span>The Engagement Ceremony</span>
              <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#d4af37]" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.35 }}
              className="font-serif-display text-5xl sm:text-7xl md:text-8xl font-light tracking-wide text-[#faf7f2] drop-shadow-[0_10px_35px_rgba(0,0,0,0.8)]"
            >
              <span className="text-gold-gradient">{partnerOne}</span>
              <span className="mx-4 font-script-luxury text-4xl sm:text-6xl text-[#f3e5ab]">
                &amp;
              </span>
              <span className="text-gold-gradient">{partnerTwo}</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.6 }}
              className="mt-5 flex flex-col items-center gap-1.5 text-sm sm:text-base tracking-[0.2em] uppercase text-[#faf7f2]/85"
            >
              <p className="flex items-center gap-2 text-[#f3e5ab]">
                <Heart className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />
                <span>{engagementDate}</span>
                <Heart className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />
              </p>
              <p className="text-xs tracking-[0.25em] text-[#faf7f2]/65">
                {venue}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.85 }}
              className="mt-12"
            >
              <button
                type="button"
                onClick={handleOpen}
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[#f3e5ab]/60 bg-gradient-to-r from-[#b88920] via-[#e6c767] to-[#b88920] px-9 py-4 text-sm font-semibold tracking-[0.22em] uppercase text-[#0a0809] shadow-[0_0_50px_rgba(212,175,55,0.45)] transition-all duration-500 hover:scale-105 hover:shadow-[0_0_75px_rgba(243,229,171,0.75)] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                <span>Open Our Memories</span>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              </button>
            </motion.div>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
