"use client";

import React from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";

interface ClosingSectionProps {
  partnerOne: string;
  partnerTwo: string;
  closingPhotoUrl: string;
  closingMessage: string;
  onRelive: () => void;
}

export default function ClosingSection({
  partnerOne,
  partnerTwo,
  closingPhotoUrl,
  closingMessage,
  onRelive,
}: ClosingSectionProps) {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-24 px-5 sm:px-8">
      <div className="pointer-events-none absolute inset-0">
        <img
          src={closingPhotoUrl}
          alt={`${partnerOne} and ${partnerTwo} Forever`}
          loading="lazy"
          className="h-full w-full object-cover opacity-35 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at center, rgba(212,175,55,0.12) 0%, rgba(10,8,9,0.78) 60%, #0a0809 100%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        className="relative z-20 mx-auto max-w-3xl text-center glass-luxury rounded-3xl p-8 sm:p-14"
      >
        <div className="mb-6 flex items-center justify-center gap-3 text-xs tracking-[0.35em] uppercase text-[#d4af37]">
          <Sparkles className="h-4 w-4" />
          <span>Forever Begins</span>
          <Sparkles className="h-4 w-4" />
        </div>

        <div className="mx-auto mb-8 h-48 w-48 sm:h-56 sm:w-56 overflow-hidden rounded-full border-2 border-[#d4af37]/70 shadow-[0_0_50px_rgba(212,175,55,0.3)]">
          <img
            src={closingPhotoUrl}
            alt={`${partnerOne} & ${partnerTwo}`}
            className="h-full w-full object-cover"
          />
        </div>

        <h2 className="font-serif-display text-3xl sm:text-5xl font-light leading-tight text-[#faf7f2]">
          &ldquo;{closingMessage}&rdquo;
        </h2>

        <p className="mt-4 font-script-luxury text-3xl sm:text-4xl text-[#f3e5ab]">
          {partnerOne} &amp; {partnerTwo}
        </p>

        <div className="mt-10">
          <button
            type="button"
            onClick={onRelive}
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#b88920] via-[#e6c767] to-[#b88920] px-8 py-4 text-xs font-semibold tracking-[0.22em] uppercase text-[#0a0809] shadow-[0_0_40px_rgba(212,175,55,0.45)] transition-transform hover:scale-105 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Relive Our Memories</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
