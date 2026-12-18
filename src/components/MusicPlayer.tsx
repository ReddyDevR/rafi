"use client";

import React, { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";

interface MusicPlayerProps {
  title: string;
  artist: string;
  url: string;
  isPlaying: boolean;
  onTogglePlay: (playing: boolean) => void;
}

export default function MusicPlayer({
  title,
  artist,
  url,
  isPlaying,
  onTogglePlay,
}: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthGainRef = useRef<GainNode | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [useSynthFallback, setUseSynthFallback] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Stop Web Audio romantic chime fallback
  const stopSynth = () => {
    if (synthTimerRef.current) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthCtxRef.current && synthCtxRef.current.state === "running") {
      synthCtxRef.current.suspend().catch(() => {});
    }
  };

  // Start gentle Web Audio romantic piano-harp chord progression if no MP3 is present
  const startSynth = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!synthCtxRef.current) {
        synthCtxRef.current = new AudioCtx();
        const master = synthCtxRef.current.createGain();
        master.gain.value = muted ? 0 : volume * 0.16;
        master.connect(synthCtxRef.current.destination);
        synthGainRef.current = master;
      }
      if (synthCtxRef.current.state === "suspended") {
        synthCtxRef.current.resume().catch(() => {});
      }

      if (synthTimerRef.current) return;

      // Romantic Fmaj7 -> G6 -> Em7 -> Am9 arpeggio frequencies
      const chords = [
        [349.23, 440.0, 523.25, 659.25],
        [392.0, 493.88, 587.33, 659.25],
        [329.63, 392.0, 493.88, 587.33],
        [220.0, 329.63, 392.0, 493.88],
      ];
      let step = 0;

      const playNote = () => {
        const ctx = synthCtxRef.current;
        const master = synthGainRef.current;
        if (!ctx || !master || ctx.state !== "running") return;

        const chord = chords[Math.floor(step / 4) % chords.length];
        const freq = chord[step % 4];
        step++;

        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 0.12);
        noteGain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + 1.85
        );

        osc.connect(noteGain);
        noteGain.connect(master);
        osc.start();
        osc.stop(ctx.currentTime + 1.9);
      };

      playNote();
      synthTimerRef.current = window.setInterval(playNote, 680);
    } catch {
      // Ignore Web Audio errors if blocked
    }
  };

  useEffect(() => {
    setUseSynthFallback(false);
  }, [url]);

  useEffect(() => {
    if (synthGainRef.current && synthCtxRef.current) {
      synthGainRef.current.gain.setTargetAtTime(
        muted ? 0 : volume * 0.16,
        synthCtxRef.current.currentTime,
        0.08
      );
    }
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (isPlaying) {
      if (useSynthFallback || !url) {
        startSynth();
      } else if (audio) {
        audio.play().catch(() => {
          setUseSynthFallback(true);
          startSynth();
        });
      }
    } else {
      if (audio) audio.pause();
      stopSynth();
    }
    return () => {
      stopSynth();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, useSynthFallback, url]);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
      <audio
        ref={audioRef}
        src={url}
        loop
        preload="none"
        onError={() => {
          setUseSynthFallback(true);
          if (isPlaying) startSynth();
        }}
      />

      <div className="glass-luxury flex items-center gap-3 rounded-full px-3.5 py-2 text-xs text-[#faf7f2] transition-all duration-300">
        <button
          type="button"
          onClick={() => onTogglePlay(!isPlaying)}
          aria-label={isPlaying ? "Pause background music" : "Play background music"}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#f3e5ab] to-[#b88920] text-[#0a0809] shadow-md transition-transform hover:scale-105 cursor-pointer"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 text-left cursor-pointer"
          title="Toggle music controls"
        >
          <Music className={`h-3.5 w-3.5 text-[#d4af37] ${isPlaying ? "animate-pulse" : ""}`} />
          <div className="hidden sm:block max-w-[140px]">
            <p className="truncate font-medium text-[#f3e5ab] leading-tight">
              {title}
            </p>
            <p className="truncate text-[10px] text-[#faf7f2]/65 leading-tight">
              {useSynthFallback ? "Ambient Ceremony Chimes" : artist}
            </p>
          </div>
        </button>

        {expanded && (
          <div className="flex items-center gap-2 pl-1 border-l border-[#d4af37]/25">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute music" : "Mute music"}
              className="p-1 text-[#f3e5ab] hover:text-white cursor-pointer"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(parseFloat(e.target.value));
              }}
              aria-label="Music volume"
              className="w-16 accent-[#d4af37] cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
}
