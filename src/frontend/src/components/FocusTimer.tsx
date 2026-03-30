import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  Coffee,
  Crown,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useRecordStudySession } from "../hooks/useQueries";
import UpgradeToPremium from "./UpgradeToPremium";

type TimerState = "idle" | "running" | "paused" | "break" | "done";

function playBellSound() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 528;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 2);
  } catch (_) {
    // Audio not available
  }
}

interface Props {
  isPremium: boolean;
}

export default function FocusTimer({ isPremium }: Props) {
  const [durationInput, setDurationInput] = useState("25");
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [distractions, setDistractions] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isActiveRef = useRef(false);
  const recordSession = useRecordStudySession();

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const handleComplete = useCallback(async () => {
    clearTimer();
    setTimerState("done");
    isActiveRef.current = false;
    playBellSound();
    toast.success("🎉 Session complete! Great work!");
    const mins = Math.round(totalSeconds / 60);
    try {
      await recordSession.mutateAsync({
        durationMinutes: mins,
        distractionCount: distractions,
        sessionLabel: `${mins} min focus session`,
      });
    } catch (_) {
      // Best effort
    }
  }, [clearTimer, totalSeconds, distractions, recordSession]);

  useEffect(() => {
    if (timerState !== "running" && timerState !== "break") return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return clearTimer;
  }, [timerState, clearTimer, handleComplete]);

  useEffect(() => {
    if (!isPremium) return;
    const handleVisibilityChange = () => {
      if (!isActiveRef.current) return;
      if (document.hidden) {
        setDistractions((d) => d + 1);
      } else {
        setShowWarning(true);
      }
    };
    const handleBlur = () => {
      if (!isActiveRef.current) return;
      setDistractions((d) => d + 1);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isPremium]);

  const handleStart = () => {
    const mins = Math.max(
      1,
      Math.min(180, Number.parseInt(durationInput) || 25),
    );
    const secs = mins * 60;
    setTotalSeconds(secs);
    setRemaining(secs);
    setDistractions(0);
    setTimerState("running");
    isActiveRef.current = true;
  };

  const handlePause = () => {
    clearTimer();
    setTimerState("paused");
    isActiveRef.current = false;
  };

  const handleResume = () => {
    setTimerState("running");
    isActiveRef.current = true;
  };

  const handleReset = () => {
    clearTimer();
    isActiveRef.current = false;
    setTimerState("idle");
    const mins = Number.parseInt(durationInput) || 25;
    setRemaining(mins * 60);
    setTotalSeconds(mins * 60);
    setDistractions(0);
    setShowWarning(false);
  };

  const handleBreak = () => {
    clearTimer();
    setTotalSeconds(5 * 60);
    setRemaining(5 * 60);
    setTimerState("break");
    isActiveRef.current = true;
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? remaining / totalSeconds : 1;
  const dashOffset = circumference * (1 - progress);

  const isRunning = timerState === "running" || timerState === "break";

  const ringColor =
    timerState === "break" ? "oklch(0.80 0.15 160)" : "oklch(0.78 0.18 55)";

  const ringGlow =
    timerState === "break"
      ? "drop-shadow(0 0 16px oklch(0.80 0.15 160 / 0.7))"
      : "drop-shadow(0 0 16px oklch(0.78 0.18 55 / 0.7))";

  return (
    <div
      className="flex flex-col items-center px-4 pt-4 pb-4"
      style={{ minHeight: 320 }}
    >
      {/* Distraction warning overlay */}
      {isPremium && showWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            background: "oklch(0.05 0.02 240 / 0.88)",
            backdropFilter: "blur(6px)",
          }}
          data-ocid="timer.modal"
        >
          <div
            className="max-w-sm w-full mx-4 rounded-2xl p-8 flex flex-col items-center gap-5"
            style={{
              background:
                "linear-gradient(160deg, oklch(0.13 0.03 240), oklch(0.10 0.025 240))",
              border: "2px solid oklch(0.78 0.18 55 / 0.7)",
              boxShadow:
                "0 0 60px oklch(0.78 0.18 55 / 0.25), 0 20px 60px oklch(0 0 0 / 0.5)",
            }}
          >
            <AlertTriangle
              className="w-12 h-12"
              style={{ color: "oklch(0.78 0.18 55)" }}
            />
            <div className="text-center">
              <h3
                className="font-display font-bold"
                style={{ fontSize: "1.25rem", color: "oklch(0.97 0.01 240)" }}
              >
                Focus Interrupted!
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You left the study session. Stay focused to reach your goals!
              </p>
              <p
                className="text-xs mt-2 font-semibold"
                style={{ color: "oklch(0.78 0.18 55)" }}
              >
                Distractions so far: {distractions}
              </p>
            </div>
            <Button
              onClick={() => setShowWarning(false)}
              data-ocid="timer.confirm_button"
              className="w-full h-12 font-bold btn-orange-glow"
              style={{
                background: "oklch(0.78 0.18 55)",
                color: "oklch(0.08 0.02 240)",
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "0.95rem",
              }}
            >
              Back to Focus
            </Button>
          </div>
        </div>
      )}

      {/* Card header */}
      <div
        className="flex items-center gap-2 w-full pb-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.06 192)" }}
      >
        <Timer className="w-4 h-4" style={{ color: "oklch(0.78 0.18 55)" }} />
        <h2
          className="font-display font-bold"
          style={{
            fontSize: "1.1rem",
            color: "oklch(0.97 0.01 240)",
            letterSpacing: "-0.01em",
          }}
        >
          Focus Timer
        </h2>
        {isPremium && distractions > 0 && (
          <span
            className="ml-auto text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{
              background: "oklch(0.78 0.18 55 / 0.15)",
              color: "oklch(0.78 0.18 55)",
              border: "1px solid oklch(0.78 0.18 55 / 0.3)",
            }}
          >
            ⚡ {distractions} distraction{distractions !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Duration input (idle only) */}
      {timerState === "idle" && (
        <div className="flex items-center gap-2 mt-3 mb-1">
          <span className="text-xs text-muted-foreground font-medium">
            Duration:
          </span>
          <Input
            type="number"
            min={1}
            max={180}
            value={durationInput}
            onChange={(e) => setDurationInput(e.target.value)}
            data-ocid="timer.input"
            className="w-20 h-7 text-sm text-center bg-card border-border text-foreground"
          />
          <span className="text-xs text-muted-foreground">min</span>
        </div>
      )}

      {/* Ring — Hero element */}
      <div className="relative flex items-center justify-center mt-2 mb-1">
        <svg
          width="210"
          height="210"
          viewBox="0 0 210 210"
          aria-label="Timer progress"
          className={isRunning ? "animate-pulse-ring" : ""}
          style={{
            transform: "rotate(-90deg)",
            filter: isRunning ? ringGlow : "none",
          }}
        >
          <title>Timer progress ring</title>
          {/* Track */}
          <circle
            cx="105"
            cy="105"
            r={radius}
            fill="none"
            stroke="oklch(0.18 0.04 240)"
            strokeWidth="14"
          />
          {/* Progress arc */}
          <circle
            cx="105"
            cy="105"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
          {/* Inner accent ring */}
          <circle
            cx="105"
            cy="105"
            r={radius - 20}
            fill="none"
            stroke="oklch(0.82 0.16 192 / 0.1)"
            strokeWidth="1"
          />
        </svg>
        <div className="absolute flex flex-col items-center select-none">
          <span
            className={`font-display font-bold tabular-nums leading-none ${
              isRunning ? "animate-glow-orange" : ""
            }`}
            style={{
              fontSize: "5rem",
              color:
                timerState === "break"
                  ? "oklch(0.80 0.15 160)"
                  : isRunning
                    ? "oklch(0.97 0.01 240)"
                    : "oklch(0.90 0.02 240)",
              letterSpacing: "-0.03em",
            }}
          >
            {mm}:{ss}
          </span>
          <span
            className="text-xs font-semibold uppercase tracking-widest mt-1"
            style={{ color: "oklch(0.52 0.04 240)" }}
          >
            {timerState === "idle"
              ? "Ready"
              : timerState === "running"
                ? "Focusing"
                : timerState === "paused"
                  ? "Paused"
                  : timerState === "break"
                    ? "Break"
                    : "Complete!"}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 mt-2 w-full">
        {timerState === "idle" && (
          <Button
            onClick={handleStart}
            data-ocid="timer.primary_button"
            className="flex-1 h-12 font-bold font-display btn-orange-glow"
            style={{
              background: "oklch(0.78 0.18 55)",
              color: "oklch(0.08 0.02 240)",
              fontSize: "1rem",
              letterSpacing: "-0.01em",
            }}
          >
            <Play className="w-5 h-5 mr-2" /> Start Session
          </Button>
        )}
        {timerState === "running" && (
          <>
            <Button
              variant="outline"
              onClick={handlePause}
              data-ocid="timer.secondary_button"
              className="flex-1 h-11 border-border text-foreground font-semibold"
            >
              <Pause className="w-4 h-4 mr-1" /> Pause
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBreak}
              data-ocid="timer.toggle"
              className="h-11 w-11 text-muted-foreground hover:text-foreground"
            >
              <Coffee className="w-4 h-4" />
            </Button>
          </>
        )}
        {timerState === "paused" && (
          <>
            <Button
              onClick={handleResume}
              data-ocid="timer.primary_button"
              className="flex-1 h-11 font-bold btn-orange-glow"
              style={{
                background: "oklch(0.78 0.18 55)",
                color: "oklch(0.08 0.02 240)",
              }}
            >
              <Play className="w-4 h-4 mr-1" /> Resume
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              data-ocid="timer.delete_button"
              className="h-11 w-11 text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </>
        )}
        {timerState === "break" && (
          <>
            <Button
              variant="outline"
              onClick={handlePause}
              data-ocid="timer.secondary_button"
              className="flex-1 h-11 border-border text-foreground font-semibold"
            >
              <Pause className="w-4 h-4 mr-1" /> Pause Break
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              data-ocid="timer.delete_button"
              className="h-11 w-11 text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </>
        )}
        {timerState === "done" && (
          <Button
            onClick={handleReset}
            data-ocid="timer.primary_button"
            className="flex-1 h-11 font-bold btn-teal-glow"
            style={{
              background: "oklch(0.82 0.16 192)",
              color: "oklch(0.08 0.02 240)",
            }}
          >
            <RotateCcw className="w-4 h-4 mr-1" /> New Session
          </Button>
        )}
      </div>

      {/* Premium Focus Mode upsell */}
      {!isPremium && (
        <div
          className="w-full mt-4 rounded-xl p-3 flex items-center gap-3"
          style={{
            background: "oklch(0.82 0.16 192 / 0.06)",
            border: "1px solid oklch(0.82 0.16 192 / 0.2)",
          }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "oklch(0.82 0.16 192 / 0.12)" }}
          >
            <Lock
              className="w-4 h-4"
              style={{ color: "oklch(0.82 0.16 192)" }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <Crown
                className="w-3 h-3"
                style={{ color: "oklch(0.78 0.18 55)" }}
              />
              <span
                className="text-xs font-bold font-display"
                style={{ color: "oklch(0.82 0.16 192)" }}
              >
                Focus Mode
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Blocks distractions when you leave the tab
            </p>
          </div>
          <UpgradeToPremium
            label="Free Trial"
            style={{ fontSize: "0.7rem", padding: "4px 10px", height: "auto" }}
          />
        </div>
      )}
    </div>
  );
}
