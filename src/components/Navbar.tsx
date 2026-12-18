"use client";

import React from "react";
import Link from "next/link";
import { Lock, PlayCircle } from "lucide-react";

interface NavbarProps {
  partnerOne: string;
  partnerTwo: string;
  onStartSlideshow: () => void;
}

export default function Navbar({
  partnerOne,
  partnerTwo,
  onStartSlideshow,
}: NavbarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-8 py-3">
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-7xl glass-luxury rounded-full px-5 py-2.5 flex items-center justify-between"
      >
        <a
          href="#hero"
          className="font-serif-display text-lg sm:text-xl tracking-wide text-[#f3e5ab]"
        >
          {partnerOne}{" "}
          <span className="font-script-luxury text-[#d4af37]">&amp;</span>{" "}
          {partnerTwo}
        </a>

        <div className="hidden md:flex items-center gap-6 text-[11px] tracking-[0.22em] uppercase text-[#faf7f2]/80">
          <a href="#hero" className="hover:text-[#f3e5ab] transition">
            Home
          </a>
          <a href="#gallery" className="hover:text-[#f3e5ab] transition">
            Gallery
          </a>
          <a href="#cinema" className="hover:text-[#f3e5ab] transition">
            3D Film
          </a>
          <a href="#highlights" className="hover:text-[#f3e5ab] transition">
            Highlights
          </a>
          <a href="#story" className="hover:text-[#f3e5ab] transition">
            Story
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onStartSlideshow}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3.5 py-1.5 text-[11px] tracking-wider uppercase text-[#f3e5ab] hover:bg-[#d4af37]/20 transition cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Slideshow</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] tracking-wider uppercase text-[#faf7f2]/75 hover:border-[#d4af37]/50 hover:text-[#f3e5ab] transition"
            title="Admin Dashboard"
          >
            <Lock className="h-3 w-3" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
