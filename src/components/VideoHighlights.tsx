"use client";

import React from "react";
import { motion } from "framer-motion";
import { Clock, Play } from "lucide-react";
import { VideoHighlight } from "@/types/engagement";

interface VideoHighlightsProps {
  highlights: VideoHighlight[];
  onSelectHighlight: (timestampSeconds: number) => void;
}

export default function VideoHighlights({
  highlights,
  onSelectHighlight,
}: VideoHighlightsProps) {
  return (
    <section id="highlights" className="relative py-20 px-5 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <p className="text-xs tracking-[0.35em] uppercase text-[#d4af37] mb-3">
            Selected Moments
          </p>
          <h2 className="font-serif-display text-4xl sm:text-5xl font-light text-[#faf7f2]">
            Ceremony <span className="text-gold-gradient">Highlights</span>
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-[#faf7f2]/70">
            Jump straight to the most unforgettable chapters of the engagement
            film.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((hl, idx) => (
            <motion.button
              key={hl.id}
              type="button"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              onClick={() => onSelectHighlight(hl.timestampSeconds)}
              className="group glass-luxury rounded-2xl overflow-hidden text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#d4af37]/60 cursor-pointer"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={hl.thumbnailUrl}
                  alt={hl.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0809] via-black/20 to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0a0809]/80 border border-[#d4af37]/60 text-[#f3e5ab] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#d4af37] group-hover:text-[#0a0809]">
                    <Play className="h-4 w-4 translate-x-[1px]" />
                  </span>
                </span>
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0a0809]/80 px-2.5 py-0.5 text-[10px] text-[#f3e5ab]">
                  <Clock className="h-3 w-3 text-[#d4af37]" />
                  {hl.durationLabel}
                </span>
              </div>

              <div className="p-4">
                <h3 className="font-serif-display text-xl text-[#faf7f2] group-hover:text-[#f3e5ab] transition-colors">
                  {hl.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#faf7f2]/65 line-clamp-2">
                  {hl.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
