"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { PHOTO_COLLECTIONS, PhotoCollection, PhotoItem } from "@/types/engagement";

interface PhotoGalleryProps {
  photos: PhotoItem[];
}

function TiltPhotoCard({
  photo,
  onOpen,
}: {
  photo: PhotoItem;
  onOpen: (photo: PhotoItem) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="mb-6 break-inside-avoid perspective-1200"
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        onClick={() => onOpen(photo)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(photo);
          }
        }}
        aria-label={`View ${photo.title}`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 0.18s ease-out",
        }}
        className="group relative overflow-hidden rounded-2xl border border-[#d4af37]/25 bg-[#141013] shadow-[0_18px_45px_rgba(0,0,0,0.55)] cursor-pointer preserve-3d"
      >
        <div className="relative overflow-hidden">
          <img
            src={photo.url}
            alt={photo.title}
            loading="lazy"
            className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* Animated golden sheen highlight */}
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-gradient-to-tr from-[#d4af37]/15 via-transparent to-[#f3e5ab]/20" />

          {photo.featured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0a0809]/75 border border-[#d4af37]/40 px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#f3e5ab] backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#d4af37]" />
              Highlight
            </span>
          )}

          {/* Action buttons on hover */}
          <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <a
              href={photo.url}
              download={`${photo.title.toLowerCase().replace(/\s+/g, "-")}.jpg`}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Download ${photo.title}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0a0809]/80 border border-[#d4af37]/40 text-[#f3e5ab] hover:bg-[#d4af37] hover:text-[#0a0809] transition"
            >
              <Download className="h-4 w-4" />
            </a>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0a0809]/80 border border-[#d4af37]/40 text-[#f3e5ab]">
              <Maximize2 className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-t from-[#0d0a0c] to-[#141013]">
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#d4af37]">
            {photo.collection}
          </p>
          <h3 className="mt-1 font-serif-display text-xl text-[#faf7f2] group-hover:text-[#f3e5ab] transition-colors">
            {photo.title}
          </h3>
          <p className="mt-1 text-xs text-[#faf7f2]/65 line-clamp-2">
            {photo.caption}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [activeCollection, setActiveCollection] = useState<
    "All" | PhotoCollection
  >("All");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const filteredPhotos = useMemo(() => {
    if (activeCollection === "All") return photos;
    return photos.filter((p) => p.collection === activeCollection);
  }, [photos, activeCollection]);

  const selectedPhoto =
    selectedIndex !== null ? filteredPhotos[selectedIndex] ?? null : null;

  const openLightbox = (photo: PhotoItem) => {
    const idx = filteredPhotos.findIndex((p) => p.id === photo.id);
    setSelectedIndex(idx >= 0 ? idx : 0);
    setZoom(1);
  };

  const closeLightbox = () => {
    setSelectedIndex(null);
    setZoom(1);
  };

  const showPrev = () => {
    if (selectedIndex === null || filteredPhotos.length === 0) return;
    setSelectedIndex(
      (selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length
    );
    setZoom(1);
  };

  const showNext = () => {
    if (selectedIndex === null || filteredPhotos.length === 0) return;
    setSelectedIndex((selectedIndex + 1) % filteredPhotos.length);
    setZoom(1);
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showPrev();
      else if (e.key === "ArrowRight") showNext();
      else if (e.key === "+" || e.key === "=")
        setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)));
      else if (e.key === "-")
        setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, filteredPhotos.length]);

  return (
    <section id="gallery" className="relative py-24 px-5 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <p className="text-xs tracking-[0.35em] uppercase text-[#d4af37] mb-3">
            Curated Collections
          </p>
          <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-light text-[#faf7f2]">
            Captured <span className="text-gold-gradient">Eternity</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-[#faf7f2]/70">
            Every smile, every glance, and every golden moment from our
            engagement ceremony — hover to tilt in 3D or click to inspect in
            full-screen clarity.
          </p>
        </motion.div>

        {/* Collection Filter Pills */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
          {(["All", ...PHOTO_COLLECTIONS] as const).map((collection) => {
            const active = activeCollection === collection;
            return (
              <button
                key={collection}
                type="button"
                onClick={() => {
                  setActiveCollection(collection);
                  setSelectedIndex(null);
                }}
                className={`rounded-full px-4 py-2 text-xs tracking-[0.16em] uppercase transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#b88920] to-[#e6c767] text-[#0a0809] font-semibold shadow-[0_0_24px_rgba(212,175,55,0.4)]"
                    : "glass-luxury text-[#faf7f2]/80 hover:border-[#d4af37]/60 hover:text-[#f3e5ab]"
                }`}
              >
                {collection}
              </button>
            );
          })}
        </div>

        {/* Masonry Grid */}
        {filteredPhotos.length === 0 ? (
          <div className="glass-luxury rounded-2xl p-12 text-center text-[#faf7f2]/65">
            No photographs in this collection yet. Add some from the Admin
            Dashboard.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
            {filteredPhotos.map((photo) => (
              <TiltPhotoCard
                key={photo.id}
                photo={photo}
                onOpen={openLightbox}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#070506]/95 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label={selectedPhoto.title}
          >
            {/* Top Controls */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#d4af37]/20">
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#d4af37]">
                  {selectedPhoto.collection}
                </p>
                <h3 className="font-serif-display text-xl sm:text-2xl text-[#faf7f2]">
                  {selectedPhoto.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.max(1, +(z - 0.35).toFixed(2)))
                  }
                  aria-label="Zoom out"
                  className="glass-luxury rounded-full p-2.5 text-[#f3e5ab] hover:border-[#d4af37] cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-xs text-[#faf7f2]/75 w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)))
                  }
                  aria-label="Zoom in"
                  className="glass-luxury rounded-full p-2.5 text-[#f3e5ab] hover:border-[#d4af37] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="glass-luxury rounded-full p-2.5 text-[#f3e5ab] hover:border-[#d4af37] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <a
                  href={selectedPhoto.url}
                  download={`${selectedPhoto.title.toLowerCase().replace(/\s+/g, "-")}.jpg`}
                  aria-label="Download photograph"
                  className="glass-luxury rounded-full p-2.5 text-[#f3e5ab] hover:border-[#d4af37]"
                >
                  <Download className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="glass-luxury rounded-full p-2.5 text-[#faf7f2] hover:border-[#d4af37] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Center Image */}
            <div className="relative flex-1 flex items-center justify-center overflow-auto p-6">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="fixed left-4 top-1/2 -translate-y-1/2 z-10 glass-luxury rounded-full p-3 text-[#f3e5ab] hover:scale-110 transition cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <motion.img
                key={selectedPhoto.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: zoom }}
                transition={{ duration: 0.25 }}
                src={selectedPhoto.url}
                alt={selectedPhoto.title}
                className="max-h-[75vh] max-w-[90vw] rounded-xl object-contain shadow-[0_25px_70px_rgba(0,0,0,0.8)] border border-[#d4af37]/30"
              />

              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="fixed right-4 top-1/2 -translate-y-1/2 z-10 glass-luxury rounded-full p-3 text-[#f3e5ab] hover:scale-110 transition cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            {/* Bottom Caption */}
            <div className="px-6 py-4 text-center border-t border-[#d4af37]/15">
              <p className="text-sm text-[#faf7f2]/85">{selectedPhoto.caption}</p>
              <p className="mt-1 text-[11px] tracking-widest uppercase text-[#d4af37]/70">
                {(selectedIndex ?? 0) + 1} / {filteredPhotos.length}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
