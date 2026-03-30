import { Button } from "@/components/ui/button";
import { BookOpen, CheckSquare, FileText, Music, Timer } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.12 0.03 240) 0%, oklch(0.15 0.04 235) 100%)",
      }}
    >
      {/* Teal glow blob */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.75 0.12 192 / 0.08) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-8 max-w-md w-full">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "oklch(0.17 0.035 240)",
              border: "1px solid oklch(0.28 0.045 237)",
              boxShadow: "0 0 24px oklch(0.75 0.12 192 / 0.3)",
            }}
          >
            <BookOpen
              className="w-8 h-8"
              style={{ color: "oklch(0.75 0.12 192)" }}
            />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground tracking-tight">
              StudyZone
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Your focused study companion
            </p>
          </div>
        </div>

        {/* Feature list */}
        <div
          className="w-full rounded-xl p-5 flex flex-col gap-3"
          style={{
            background: "oklch(0.17 0.035 240)",
            border: "1px solid oklch(0.28 0.045 237)",
          }}
        >
          {[
            {
              icon: Timer,
              label: "Focus Timer",
              desc: "Stay on task with distraction alerts",
            },
            {
              icon: CheckSquare,
              label: "Smart Checklist",
              desc: "Track your study goals",
            },
            {
              icon: FileText,
              label: "Quick Notes",
              desc: "Capture ideas instantly",
            },
            {
              icon: Music,
              label: "Focus Beats",
              desc: "30 ambient study soundscapes",
            },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "oklch(0.75 0.12 192 / 0.15)" }}
              >
                <Icon
                  className="w-4 h-4"
                  style={{ color: "oklch(0.75 0.12 192)" }}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Login button */}
        <Button
          onClick={login}
          disabled={isLoggingIn}
          data-ocid="login.primary_button"
          className="w-full py-6 text-base font-semibold rounded-xl"
          style={{
            background: "oklch(0.75 0.12 192)",
            color: "oklch(0.12 0.03 240)",
          }}
        >
          {isLoggingIn ? "Connecting..." : "Get Started – Login"}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Powered by Internet Identity — secure, privacy-preserving login
        </p>
      </div>
    </div>
  );
}
