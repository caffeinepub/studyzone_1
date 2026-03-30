import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import {
  Crown,
  Lock,
  Music,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TRACKS, playTrack } from "../lib/audioEngine";
import type { AudioSession } from "../lib/audioEngine";
import UpgradeToPremium from "./UpgradeToPremium";

interface Props {
  isPremium: boolean;
}

const PREVIEW_TRACKS = [
  "Deep Forest Rain",
  "Mountain Stream Flow",
  "Café Ambience",
  "Tibetan Singing Bowls",
];

export default function MusicPlayer({ isPremium }: Props) {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [elapsed, setElapsed] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const sessionRef = useRef<AudioSession | null>(null);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAudio = useCallback(() => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
  }, []);

  const startAudio = useCallback(
    (trackIdx: number) => {
      stopAudio();
      try {
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
          audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume();

        if (!masterGainRef.current || masterGainRef.current.context !== ctx) {
          masterGainRef.current = ctx.createGain();
          masterGainRef.current.connect(ctx.destination);
        }
        masterGainRef.current.gain.value = volume / 100;

        const track = TRACKS[trackIdx];
        if (!track) return;
        sessionRef.current = playTrack(ctx, track.id, masterGainRef.current);

        elapsedTimerRef.current = setInterval(() => {
          setElapsed((e) => e + 1);
        }, 1000);
      } catch (err) {
        console.error("Audio error:", err);
      }
    },
    [volume, stopAudio],
  );

  useEffect(() => {
    if (!isPremium) return;
    if (isPlaying) {
      startAudio(currentTrack);
    } else {
      stopAudio();
    }
  }, [isPremium, isPlaying, currentTrack, startAudio, stopAudio]);

  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = volume / 100;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopAudio();
      audioCtxRef.current?.close();
    };
  }, [stopAudio]);

  const handlePlayPause = () => {
    if (!isPlaying) setElapsed(0);
    setIsPlaying((p) => !p);
  };

  const handlePrev = () => {
    const idx = shuffle
      ? Math.floor(Math.random() * TRACKS.length)
      : (currentTrack - 1 + TRACKS.length) % TRACKS.length;
    setCurrentTrack(idx);
    setElapsed(0);
  };

  const handleNext = () => {
    const idx = shuffle
      ? Math.floor(Math.random() * TRACKS.length)
      : (currentTrack + 1) % TRACKS.length;
    setCurrentTrack(idx);
    setElapsed(0);
  };

  const handleSelectTrack = (idx: number) => {
    setCurrentTrack(idx);
    setElapsed(0);
    setIsPlaying(true);
  };

  const track = TRACKS[currentTrack];
  const elapsedMM = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const elapsedSS = String(elapsed % 60).padStart(2, "0");

  /* ─── Free user lock screen ─── */
  if (!isPremium) {
    return (
      <div className="flex flex-col" style={{ minHeight: 320 }}>
        {/* Header */}
        <div
          className="flex items-center gap-2 px-4 pt-4 pb-3"
          style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
        >
          <Music className="w-4 h-4" style={{ color: "oklch(0.78 0.18 55)" }} />
          <h2
            className="font-display font-bold"
            style={{
              fontSize: "1.1rem",
              color: "oklch(0.97 0.01 240)",
              letterSpacing: "-0.01em",
            }}
          >
            Focus Beats
          </h2>
          <span
            className="ml-2 text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{
              background: "oklch(0.78 0.18 55 / 0.15)",
              color: "oklch(0.78 0.18 55)",
              border: "1px solid oklch(0.78 0.18 55 / 0.3)",
            }}
          >
            {TRACKS.length} tracks
          </span>
        </div>

        <div className="flex flex-1">
          {/* Lock screen main */}
          <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 py-6">
            {/* Premium badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
              style={{
                background: "oklch(0.75 0.20 320 / 0.15)",
                color: "oklch(0.75 0.20 320)",
                border: "1px solid oklch(0.75 0.20 320 / 0.4)",
                boxShadow: "0 0 16px oklch(0.75 0.20 320 / 0.2)",
              }}
            >
              <Crown className="w-3.5 h-3.5" />
              Premium
            </div>

            {/* Crown icon with golden glow */}
            <div className="relative">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "radial-gradient(circle at 40% 35%, oklch(0.78 0.18 55 / 0.2), oklch(0.78 0.18 55 / 0.04))",
                  border: "1px solid oklch(0.78 0.18 55 / 0.3)",
                  boxShadow:
                    "0 0 40px oklch(0.78 0.18 55 / 0.25), inset 0 1px 0 oklch(0.78 0.18 55 / 0.15)",
                }}
              >
                <Crown
                  className="w-10 h-10"
                  style={{
                    color: "oklch(0.78 0.18 55)",
                    filter: "drop-shadow(0 0 8px oklch(0.78 0.18 55 / 0.7))",
                  }}
                />
              </div>
            </div>

            <div className="text-center">
              <h3
                className="font-display font-bold"
                style={{
                  fontSize: "1.3rem",
                  color: "oklch(0.97 0.01 240)",
                  letterSpacing: "-0.02em",
                }}
              >
                Calm Study Music
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                30 curated ambient tracks for deep focus
              </p>
            </div>

            <div
              className="text-center px-4 py-3 rounded-xl w-full"
              style={{
                background: "oklch(0.82 0.16 192 / 0.06)",
                border: "1px solid oklch(0.82 0.16 192 / 0.2)",
              }}
            >
              <p
                className="font-display font-bold"
                style={{
                  fontSize: "1.5rem",
                  color: "oklch(0.82 0.16 192)",
                  letterSpacing: "-0.02em",
                }}
              >
                7-Day Free Trial
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                then $1.67 / month
              </p>
            </div>

            {/* Gradient CTA button — UpgradeToPremium handles the click */}
            <UpgradeToPremium
              label="Start Free Trial"
              className="w-full h-12 rounded-xl font-bold font-display"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.82 0.16 192), oklch(0.78 0.18 55))",
                color: "oklch(0.08 0.02 240)",
                fontSize: "0.95rem",
                letterSpacing: "-0.01em",
                boxShadow: "0 4px 24px oklch(0.78 0.18 55 / 0.35)",
              }}
            />
            <p className="text-xs text-muted-foreground -mt-2">
              Cancel before day 7, pay nothing
            </p>
          </div>

          {/* Locked track list */}
          <div
            className="w-48 flex-shrink-0 flex flex-col"
            style={{ borderLeft: "1px solid oklch(0.22 0.06 192)" }}
          >
            <div className="px-3 py-2">
              <p
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "oklch(0.52 0.04 240)" }}
              >
                Playlist
              </p>
            </div>
            <div className="flex flex-col">
              {PREVIEW_TRACKS.map((name, i) => (
                <div
                  key={name}
                  className="flex items-center gap-2 px-3 py-2.5"
                  style={{ opacity: 1 - i * 0.18 }}
                >
                  <span
                    className="text-xs tabular-nums w-5 flex-shrink-0"
                    style={{ color: "oklch(0.52 0.04 240)" }}
                  >
                    {i + 1}
                  </span>
                  <span
                    className="text-xs truncate flex-1"
                    style={{ color: "oklch(0.65 0.04 240)" }}
                  >
                    {name}
                  </span>
                  <Lock
                    className="w-2.5 h-2.5 flex-shrink-0"
                    style={{ color: "oklch(0.52 0.04 240 / 0.5)" }}
                  />
                </div>
              ))}
              <div
                className="px-3 py-2 text-xs text-muted-foreground"
                style={{ opacity: 0.35 }}
              >
                + {TRACKS.length - PREVIEW_TRACKS.length} more tracks…
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Premium: full player ─── */
  return (
    <div className="flex flex-col" style={{ minHeight: 320 }}>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 pt-4 pb-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
      >
        <Music className="w-4 h-4" style={{ color: "oklch(0.78 0.18 55)" }} />
        <h2
          className="font-display font-bold"
          style={{
            fontSize: "1.1rem",
            color: "oklch(0.97 0.01 240)",
            letterSpacing: "-0.01em",
          }}
        >
          Focus Beats
        </h2>
        <span
          className="ml-2 text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{
            background: "oklch(0.78 0.18 55 / 0.15)",
            color: "oklch(0.78 0.18 55)",
            border: "1px solid oklch(0.78 0.18 55 / 0.3)",
          }}
        >
          {TRACKS.length} tracks
        </span>
        {isPlaying && (
          <span
            className="ml-auto text-xs font-semibold animate-pulse-slow"
            style={{ color: "oklch(0.80 0.15 160)" }}
          >
            ♪ Now Playing
          </span>
        )}
      </div>

      <div className="flex flex-1 gap-0">
        {/* Player controls */}
        <div className="flex flex-col gap-3 px-4 py-4 flex-1">
          <div>
            <p
              className="font-display font-bold truncate"
              style={{
                fontSize: "1.05rem",
                color: "oklch(0.97 0.01 240)",
                letterSpacing: "-0.01em",
              }}
            >
              {track.name}
            </p>
            <p className="text-muted-foreground text-xs mt-0.5 truncate">
              {track.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground tabular-nums">
              {elapsedMM}:{elapsedSS}
            </span>
            <div
              className="flex-1 h-1.5 rounded-full"
              style={{ background: "oklch(0.18 0.04 240)" }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  background: "oklch(0.78 0.18 55)",
                  width: `${Math.min(((elapsed % 300) / 300) * 100, 100)}%`,
                  boxShadow: "0 0 8px oklch(0.78 0.18 55 / 0.6)",
                }}
              />
            </div>
            <span className="text-xs" style={{ color: "oklch(0.78 0.18 55)" }}>
              ∞
            </span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              data-ocid="music.toggle"
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: shuffle
                  ? "oklch(0.82 0.16 192)"
                  : "oklch(0.52 0.04 240)",
              }}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handlePrev}
              data-ocid="music.secondary_button"
              className="p-2 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: "oklch(0.97 0.01 240)" }}
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handlePlayPause}
              data-ocid="music.primary_button"
              className="w-14 h-14 rounded-full flex items-center justify-center transition-all btn-orange-glow"
              style={{
                background: "oklch(0.78 0.18 55)",
                color: "oklch(0.08 0.02 240)",
              }}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleNext}
              data-ocid="music.secondary_button"
              className="p-2 rounded-lg transition-colors hover:bg-white/5"
              style={{ color: "oklch(0.97 0.01 240)" }}
            >
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setRepeat((r) => !r)}
              data-ocid="music.toggle"
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: repeat ? "oklch(0.82 0.16 192)" : "oklch(0.52 0.04 240)",
              }}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <Slider
              value={[volume]}
              onValueChange={([v]) => setVolume(v)}
              min={0}
              max={100}
              step={1}
              data-ocid="music.toggle"
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground w-6 text-right">
              {volume}
            </span>
          </div>
        </div>

        {/* Playlist */}
        <div
          className="w-48 flex-shrink-0 flex flex-col"
          style={{ borderLeft: "1px solid oklch(0.22 0.06 192)" }}
        >
          <div className="px-3 py-2">
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: "oklch(0.52 0.04 240)" }}
            >
              Playlist
            </p>
          </div>
          <ScrollArea className="flex-1" style={{ maxHeight: 260 }}>
            <div className="flex flex-col" data-ocid="music.list">
              {TRACKS.map((t, idx) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => handleSelectTrack(idx)}
                  data-ocid={`music.item.${idx + 1}`}
                  className="flex items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                  style={{
                    background:
                      currentTrack === idx
                        ? "oklch(0.78 0.18 55 / 0.08)"
                        : "transparent",
                    borderLeft:
                      currentTrack === idx
                        ? "2px solid oklch(0.78 0.18 55)"
                        : "2px solid transparent",
                  }}
                >
                  <span
                    className="text-xs tabular-nums w-5 flex-shrink-0"
                    style={{
                      color:
                        currentTrack === idx
                          ? "oklch(0.78 0.18 55)"
                          : "oklch(0.52 0.04 240)",
                    }}
                  >
                    {t.id}
                  </span>
                  <span
                    className="text-xs truncate flex-1"
                    style={{
                      color:
                        currentTrack === idx
                          ? "oklch(0.97 0.01 240)"
                          : "oklch(0.65 0.04 240)",
                    }}
                  >
                    {t.name}
                  </span>
                  {currentTrack === idx && isPlaying && (
                    <span
                      className="text-xs animate-pulse-slow"
                      style={{ color: "oklch(0.78 0.18 55)" }}
                    >
                      ♪
                    </span>
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
