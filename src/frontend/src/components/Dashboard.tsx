import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Crown, LogOut } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { usePremium } from "../hooks/usePremium";
import type { UserProfile } from "../hooks/useQueries";
import AdminPanel from "./AdminPanel";
import Checklist from "./Checklist";
import FocusTimer from "./FocusTimer";
import MusicPlayer from "./MusicPlayer";
import Notes from "./Notes";
import StudyMaterials from "./StudyMaterials";
import UpgradeToPremium from "./UpgradeToPremium";

interface Props {
  userProfile: UserProfile | null | undefined;
  onLogout: () => void;
}

export default function Dashboard({ userProfile, onLogout }: Props) {
  const name = userProfile?.name ?? "Student";
  const initials = name.slice(0, 2).toUpperCase();
  const { isPremium, isPremiumLoading } = usePremium();
  const qc = useQueryClient();
  const { clear } = useInternetIdentity();

  const handleLogout = async () => {
    await clear();
    qc.clear();
    onLogout();
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.09 0.025 240) 0%, oklch(0.07 0.018 235) 100%)",
      }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-6 gap-4"
        style={{
          height: "56px",
          background: "oklch(0.10 0.025 240 / 0.96)",
          borderBottom: "2px solid oklch(0.82 0.16 192 / 0.4)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: "oklch(0.82 0.16 192 / 0.12)",
              boxShadow: "0 0 16px oklch(0.82 0.16 192 / 0.35)",
              border: "1px solid oklch(0.82 0.16 192 / 0.3)",
            }}
          >
            <BookOpen
              className="w-4 h-4"
              style={{ color: "oklch(0.82 0.16 192)" }}
            />
          </div>
          <span
            className="font-display font-extrabold tracking-tight"
            style={{
              fontSize: "22px",
              color: "oklch(0.82 0.16 192)",
              letterSpacing: "-0.02em",
            }}
          >
            StudyZone
          </span>
        </div>

        {/* Nav tabs */}
        <nav className="hidden md:flex items-center gap-1" data-ocid="nav.tab">
          {["Dashboard"].map((tab) => (
            <button
              type="button"
              key={tab}
              className="px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
              style={{
                background: "oklch(0.82 0.16 192 / 0.12)",
                color: "oklch(0.82 0.16 192)",
                border: "1px solid oklch(0.82 0.16 192 / 0.28)",
              }}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* User chip */}
        <div className="flex items-center gap-2">
          {!isPremiumLoading && isPremium && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
              style={{
                background: "oklch(0.75 0.20 320 / 0.15)",
                color: "oklch(0.75 0.20 320)",
                border: "1px solid oklch(0.75 0.20 320 / 0.35)",
              }}
            >
              <Crown className="w-3 h-3" />
              Premium
            </div>
          )}
          {!isPremiumLoading && !isPremium && (
            <UpgradeToPremium
              label="Upgrade · $1.67/mo"
              style={{
                fontSize: "0.75rem",
                padding: "4px 12px",
                height: "auto",
              }}
            />
          )}

          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full transition-all"
            style={{
              background: "oklch(0.14 0.03 240)",
              border: "1px solid oklch(0.82 0.16 192 / 0.35)",
              boxShadow: "0 0 12px oklch(0.82 0.16 192 / 0.1)",
            }}
          >
            <Avatar className="w-6 h-6">
              <AvatarFallback
                className="text-xs font-bold"
                style={{
                  background: "oklch(0.82 0.16 192 / 0.2)",
                  color: "oklch(0.82 0.16 192)",
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <span
              className="text-sm font-semibold"
              style={{ color: "oklch(0.97 0.01 240)" }}
            >
              {name}
            </span>
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse-slow"
              style={{ background: "oklch(0.80 0.15 160)" }}
            />
          </div>

          <AdminPanel />

          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            data-ocid="header.logout_button"
            className="w-8 h-8 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-6 flex flex-col gap-5">
        {/* Row 1: Checklist | Timer | Notes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card-glass overflow-hidden">
            <Checklist />
          </div>
          <div className="card-glass overflow-hidden">
            {isPremiumLoading ? (
              <div className="p-4 flex flex-col gap-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-48 w-48 rounded-full mx-auto" />
                <Skeleton className="h-8 w-24 mx-auto" />
              </div>
            ) : (
              <FocusTimer isPremium={isPremium} />
            )}
          </div>
          <div className="card-glass overflow-hidden">
            <Notes />
          </div>
        </div>

        {/* Row 2: Music Player | Study Materials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card-glass overflow-hidden md:col-span-2">
            {isPremiumLoading ? (
              <div className="p-4 flex gap-4">
                <div className="flex-1 flex flex-col gap-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="w-48 h-48" />
              </div>
            ) : (
              <MusicPlayer isPremium={isPremium} />
            )}
          </div>
          <div className="card-glass overflow-hidden">
            <StudyMaterials />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-muted-foreground">
        StudyZone © {new Date().getFullYear()} &nbsp;·&nbsp;&nbsp;
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground transition-colors"
        >
          Built with ♥ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
