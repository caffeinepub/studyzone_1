import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useSaveUserProfile } from "../hooks/useQueries";

export default function ProfileSetup() {
  const [name, setName] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const { mutateAsync, isPending } = useSaveUserProfile();
  const { actor } = useActor();
  const qc = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      // First, initialize access control (registers the user; admin code grants admin role)
      try {
        await actor?._initializeAccessControlWithSecret(adminCode.trim());
      } catch {
        // May already be registered — continue
      }
      await mutateAsync(name.trim());
      // Refresh premium status after registration
      await qc.invalidateQueries({ queryKey: ["premium"] });
      toast.success("Welcome to StudyZone!");
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.12 0.03 240) 0%, oklch(0.15 0.04 235) 100%)",
      }}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-8 flex flex-col gap-6"
        style={{
          background: "oklch(0.17 0.035 240)",
          border: "1px solid oklch(0.28 0.045 237)",
          boxShadow: "0 4px 32px oklch(0.05 0.02 240 / 0.5)",
        }}
      >
        <div className="flex flex-col items-center gap-2">
          <BookOpen
            className="w-10 h-10"
            style={{ color: "oklch(0.75 0.12 192)" }}
          />
          <h2 className="text-xl font-bold text-foreground">Welcome!</h2>
          <p className="text-sm text-muted-foreground text-center">
            What should we call you?
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            data-ocid="profile.input"
            className="bg-card border-border text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
          <div className="flex flex-col gap-1">
            <Input
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="Admin access code (optional)"
              type="password"
              data-ocid="profile.input"
              className="bg-card border-border text-foreground placeholder:text-muted-foreground text-sm"
            />
            <p className="text-xs text-muted-foreground pl-1">
              Leave blank for a regular account
            </p>
          </div>
          <Button
            type="submit"
            disabled={isPending || !name.trim()}
            data-ocid="profile.submit_button"
            style={{
              background: "oklch(0.75 0.12 192)",
              color: "oklch(0.12 0.03 240)",
            }}
          >
            {isPending ? "Saving..." : "Enter StudyZone"}
          </Button>
        </form>
      </div>
    </div>
  );
}
