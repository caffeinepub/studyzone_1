import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Settings, ShieldCheck, ShieldOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return (actor as any).isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["stripeConfigured"],
    queryFn: async () => {
      if (!actor) return false;
      return (actor as any).isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export default function AdminPanel() {
  const { data: isAdmin } = useIsAdmin();
  const { data: isConfigured, refetch } = useIsStripeConfigured();
  const { actor } = useActor();
  const [open, setOpen] = useState(false);
  const [secretKey, setSecretKey] = useState("");
  const [countries, setCountries] = useState("US,CA,GB,AU,SG,MY,ID,PH");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      setSecretKey("");
    }
  }, [open]);

  if (!isAdmin) return null;

  const handleSave = async () => {
    if (!actor) return;
    if (!secretKey.trim()) {
      toast.error("Please enter a Stripe secret key.");
      return;
    }
    setSaving(true);
    try {
      await (actor as any).setStripeConfiguration({
        secretKey: secretKey.trim(),
        allowedCountries: countries
          .split(",")
          .map((c: string) => c.trim())
          .filter(Boolean),
      });
      toast.success("Stripe configured successfully!");
      refetch();
      setOpen(false);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Failed to save configuration.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-ocid="admin.open_modal_button"
          className="w-8 h-8 text-muted-foreground hover:text-foreground"
          title="Admin Panel"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent
        data-ocid="admin.dialog"
        className="max-w-md"
        style={{
          background: "oklch(0.17 0.035 240)",
          border: "1px solid oklch(0.28 0.045 237)",
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Settings
              className="w-4 h-4"
              style={{ color: "oklch(0.75 0.12 192)" }}
            />
            Admin Panel
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 mt-2">
          {/* Stripe status */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{
              background: isConfigured
                ? "oklch(0.75 0.12 192 / 0.08)"
                : "oklch(0.577 0.245 27 / 0.08)",
              border: `1px solid ${isConfigured ? "oklch(0.75 0.12 192 / 0.25)" : "oklch(0.577 0.245 27 / 0.25)"}`,
            }}
          >
            {isConfigured ? (
              <ShieldCheck
                className="w-5 h-5 flex-shrink-0"
                style={{ color: "oklch(0.75 0.12 192)" }}
              />
            ) : (
              <ShieldOff
                className="w-5 h-5 flex-shrink-0"
                style={{ color: "oklch(0.65 0.2 27)" }}
              />
            )}
            <div>
              <p className="text-sm font-semibold text-foreground">
                {isConfigured
                  ? "Stripe is configured"
                  : "Stripe not configured"}
              </p>
              <p className="text-xs text-muted-foreground">
                {isConfigured
                  ? "Premium payments are active"
                  : "Enter credentials below to enable payments"}
              </p>
            </div>
          </div>

          {/* Config form */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm text-foreground">
                Stripe Secret Key
              </Label>
              <Input
                type="password"
                placeholder="sk_live_..."
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                data-ocid="admin.input"
                className="bg-card border-border text-foreground"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm text-foreground">
                Allowed Countries
              </Label>
              <Input
                type="text"
                value={countries}
                onChange={(e) => setCountries(e.target.value)}
                data-ocid="admin.input"
                placeholder="US,CA,GB"
                className="bg-card border-border text-foreground"
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated ISO country codes
              </p>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            data-ocid="admin.save_button"
            className="w-full font-semibold"
            style={{
              background: "oklch(0.75 0.12 192)",
              color: "oklch(0.12 0.03 240)",
            }}
          >
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {saving ? "Saving…" : "Save Configuration"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
