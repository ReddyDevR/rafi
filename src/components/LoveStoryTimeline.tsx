"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Heart } from "lucide-react";
import { TimelineEvent } from "@/types/engagement";

gsap.registerPlugin(ScrollTrigger);

interface LoveStoryTimelineProps {
  events: TimelineEvent[];
}

export default function LoveStoryTimeline({ events }: LoveStoryTimelineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".timeline-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 42, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: "power3.out",
            delay: i * 0.06,
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [events]);

  return (
    <section
      id="story"
      ref={containerRef}
      className="relative py-24 px-5 sm:px-8 overflow-hidden"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <p className="text-xs tracking-[0.35em] uppercase text-[#d4af37] mb-3">
            Our Journey
          </p>
          <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-light text-[#faf7f2]">
            The Love <span className="text-gold-gradient">Story</span>
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm sm:text-base text-[#faf7f2]/70">
            Every chapter that led us to this unforgettable evening.
          </p>
        </div>

        <div className="relative">
          {/* Vertical Golden Spine */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#d4af37]/60 to-transparent"
          />

          <div className="space-y-12">
            {events.map((ev, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div
                  key={ev.id}
                  className={`timeline-card relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 ${
                    isLeft ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  {/* Center Heart Node */}
                  <div className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37] bg-[#0a0809] shadow-[0_0_20px_rgba(212,175,55,0.45)]">
                    <Heart className="h-4 w-4 fill-[#d4af37] text-[#d4af37]" />
                  </div>

                  {/* Content Card */}
                  <div
                    className={`ml-12 md:ml-0 md:w-[calc(50%-2.5rem)] glass-luxury rounded-2xl overflow-hidden ${
                      isLeft ? "md:text-right" : "md:text-left"
                    }`}
                  >
                    <div className="relative h-52 overflow-hidden">
                      <img
                        src={ev.photoUrl}
                        alt={ev.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0809] via-transparent to-transparent" />
                      <span
                        className={`absolute bottom-3 ${
                          isLeft ? "md:right-4 left-4" : "left-4"
                        } rounded-full bg-[#0a0809]/80 border border-[#d4af37]/40 px-3 py-1 text-[10px] tracking-[0.22em] uppercase text-[#f3e5ab]`}
                      >
                        {ev.date}
                      </span>
                    </div>

                    <div className="p-6">
                      <p className="text-[11px] tracking-[0.24em] uppercase text-[#d4af37]">
                        {ev.subtitle}
                      </p>
                      <h3 className="mt-1 font-serif-display text-2xl text-[#faf7f2]">
                        {ev.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#faf7f2]/75">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  {/* Spacer on opposite side */}
                  <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
