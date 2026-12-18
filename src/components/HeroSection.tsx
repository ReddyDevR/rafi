"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Film, Images, PlayCircle, Sparkles } from "lucide-react";
import { EngagementSiteData } from "@/types/engagement";

const HeroFrames3D = dynamic(() => import("./HeroFrames3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] sm:h-[480px] items-center justify-center text-xs tracking-widest uppercase text-[#f3e5ab]/60">
      Loading 3D Gallery Frames...
    </div>
  ),
});

interface HeroSectionProps {
  data: EngagementSiteData;
  onStartSlideshow: () => void;
}

export default function HeroSection({
  data,
  onStartSlideshow,
}: HeroSectionProps) {
  const { couple, photos } = data;
  const framePhotos = [
    couple.heroPrimaryPhotoUrl,
    photos[1]?.url || couple.heroSecondaryPhotoUrl,
    couple.heroSecondaryPhotoUrl,
  ];

  return (
    <section
      id="hero"
      className="relative min-h-screen overflow-hidden pt-24 pb-16 flex flex-col justify-center"
    >
      {/* Parallax Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={couple.heroPrimaryPhotoUrl}
          alt="Couple background"
          className="h-full w-full object-cover opacity-25 animate-ken-burns"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0809] via-[#0a0809]/70 to-[#0a0809]" />
      </div>

      <div className="relative z-20 mx-auto max-w-7xl px-5 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-4 py-1.5 text-[11px] tracking-[0.28em] uppercase text-[#f3e5ab] mb-6">
              <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" />
              <span>{couple.engagementDate} • {couple.venue}</span>
            </div>

            <h2 className="font-serif-display text-5xl sm:text-6xl xl:text-7xl font-light leading-[1.08] tracking-wide text-[#faf7f2]">
              <span className="text-gold-gradient">{couple.partnerOne}</span>
              <span className="mx-3 font-script-luxury text-4xl sm:text-6xl text-[#f3e5ab]">
                &amp;
              </span>
              <span className="text-gold-gradient">{couple.partnerTwo}</span>
            </h2>

            <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed text-[#faf7f2]/80 font-light">
              {couple.tagline}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <a
                href="#cinema"
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#e6c767] to-[#b88920] px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#0a0809] shadow-[0_0_30px_rgba(212,175,55,0.35)] transition hover:scale-105"
              >
                <Film className="h-4 w-4" />
                <span>Watch 3D Film</span>
              </a>

              <a
                href="#gallery"
                className="glass-luxury inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-[#f3e5ab] transition hover:border-[#d4af37]"
              >
                <Images className="h-4 w-4" />
                <span>Explore Gallery</span>
              </a>

              <button
                type="button"
                onClick={onStartSlideshow}
                className="inline-flex items-center gap-2 rounded-full border border-[#faf7f2]/20 px-5 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-[#faf7f2]/85 transition hover:border-[#d4af37] hover:text-[#f3e5ab] cursor-pointer"
              >
                <PlayCircle className="h-4 w-4 text-[#d4af37]" />
                <span>Slideshow</span>
              </button>
            </div>
          </motion.div>

          {/* Right Interactive 3D Floating Photo Frames */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, delay: 0.15 }}
            className="lg:col-span-6 relative"
          >
            <div className="glass-luxury rounded-3xl p-2 sm:p-4 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#d4af37]/15 blur-3xl" />
              <HeroFrames3D photos={framePhotos} />
              <p className="pb-2 text-center text-[11px] tracking-[0.24em] uppercase text-[#f3e5ab]/60">
                Move cursor to tilt 3D keepsake frames
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
