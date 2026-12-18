"use client";

import React, { useEffect, useState } from "react";
import { EngagementSiteData } from "@/types/engagement";
import AmbientEffects from "./AmbientEffects";
import OpeningCurtain from "./OpeningCurtain";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import PhotoGallery from "./PhotoGallery";
import VideoCinemaSection from "./VideoCinemaSection";
import VideoHighlights from "./VideoHighlights";
import LoveStoryTimeline from "./LoveStoryTimeline";
import CinematicSlideshow from "./CinematicSlideshow";
import ClosingSection from "./ClosingSection";
import MusicPlayer from "./MusicPlayer";

interface EngagementExperienceProps {
  initialData: EngagementSiteData;
}

export default function EngagementExperience({
  initialData,
}: EngagementExperienceProps) {
  const [data, setData] = useState<EngagementSiteData>(initialData);

  useEffect(() => {
    fetch("/api/memories", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: EngagementSiteData | null) => {
        if (fresh) setData(fresh);
      })
      .catch(() => {});
  }, []);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [seekRequest, setSeekRequest] = useState<{
    time: number;
    id: number;
  } | null>(null);

  const handleOpenMemories = () => {
    setMusicPlaying(true);
    window.setTimeout(() => {
      setCurtainOpen(true);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }, 1150);
  };

  const handleRelive = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      setCurtainOpen(false);
    }, 450);
  };

  const handleSelectHighlight = (timestampSeconds: number) => {
    setSeekRequest({ time: timestampSeconds, id: Date.now() });
  };

  const handleFilmPlayStateChange = (playing: boolean) => {
    // Pause ambient background music while the main engagement film plays
    if (playing && musicPlaying) {
      setMusicPlaying(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0a0809] text-[#faf7f2]">
      {/* Opening 3D Curtain Experience */}
      <OpeningCurtain
        partnerOne={data.couple.partnerOne}
        partnerTwo={data.couple.partnerTwo}
        engagementDate={data.couple.engagementDate}
        venue={data.couple.venue}
        openingPhotoUrl={data.couple.openingPhotoUrl}
        isOpen={curtainOpen}
        onOpenMemories={handleOpenMemories}
        onToggleMusic={() => setMusicPlaying((m) => !m)}
        musicPlaying={musicPlaying}
      />

      {/* Main Website */}
      {curtainOpen && (
        <>
          <AmbientEffects intensity="subtle" showHearts showPetals />

          <Navbar
            partnerOne={data.couple.partnerOne}
            partnerTwo={data.couple.partnerTwo}
            onStartSlideshow={() => setSlideshowOpen(true)}
          />

          <main>
            <HeroSection
              data={data}
              onStartSlideshow={() => setSlideshowOpen(true)}
            />

            <PhotoGallery photos={data.photos} />

            <VideoCinemaSection
              data={data}
              seekRequest={seekRequest}
              onFilmPlayStateChange={handleFilmPlayStateChange}
            />

            <VideoHighlights
              highlights={data.highlights}
              onSelectHighlight={handleSelectHighlight}
            />

            <LoveStoryTimeline events={data.timeline} />

            <ClosingSection
              partnerOne={data.couple.partnerOne}
              partnerTwo={data.couple.partnerTwo}
              closingPhotoUrl={data.couple.closingPhotoUrl}
              closingMessage={data.couple.closingMessage}
              onRelive={handleRelive}
            />
          </main>

          <footer className="border-t border-[#d4af37]/15 py-8 text-center text-xs tracking-widest uppercase text-[#faf7f2]/45">
            {data.couple.partnerOne} &amp; {data.couple.partnerTwo} •{" "}
            {data.couple.engagementDate} • Crafted as a Luxury 3D Keepsake
          </footer>
        </>
      )}

      {/* Persistent Background Music Player */}
      <MusicPlayer
        title={data.music.title}
        artist={data.music.artist}
        url={data.music.url}
        isPlaying={musicPlaying}
        onTogglePlay={setMusicPlaying}
      />

      {/* Automatic Cinematic Slideshow Modal */}
      <CinematicSlideshow
        isOpen={slideshowOpen}
        photos={data.photos}
        onClose={() => setSlideshowOpen(false)}
      />
    </div>
  );
}
