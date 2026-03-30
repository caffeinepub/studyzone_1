import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useCreateCheckoutSession } from "../hooks/useCheckout";

interface Props {
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  showPricing?: boolean;
}

export default function UpgradeToPremium({
  label = "Start 7-Day Free Trial",
  className,
  style,
  showPricing = false,
}: Props) {
  const { actor } = useActor();
  const checkout = useCreateCheckoutSession();
  const [checking, setChecking] = useState(false);

  const handleUpgrade = async () => {
    if (!actor) {
      toast.error("Please log in first.");
      return;
    }
    setChecking(true);
    try {
      const configured = await (actor as any).isStripeConfigured();
      if (!configured) {
        toast.error(
          "Premium payments are not yet set up. Please check back soon!",
        );
        return;
      }
      const origin = window.location.origin;
      const session = await checkout.mutateAsync({
        items: [
          {
            currency: "usd",
            productName: "StudyZone Premium",
            productDescription:
              "1 month of premium features: Focus Mode & Music Player",
            priceInCents: 167n,
            quantity: 1n,
          },
        ],
        successUrl: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/payment-failure`,
      });
      window.location.href = session.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to start checkout.");
    } finally {
      setChecking(false);
    }
  };

  const isLoading = checking || checkout.isPending;

  return (
    <div
      className={showPricing ? "flex flex-col items-center gap-1" : "contents"}
    >
      {showPricing && (
        <p className="text-xs text-muted-foreground">
          Free for 7 days, then $1.67/month
        </p>
      )}
      <Button
        onClick={handleUpgrade}
        disabled={isLoading}
        data-ocid="upgrade.primary_button"
        className={className}
        style={{
          background:
            "linear-gradient(90deg, oklch(0.75 0.12 192), oklch(0.78 0.15 55))",
          color: "oklch(0.12 0.03 240)",
          fontWeight: 600,
          ...style,
        }}
      >
        {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        {label}
      </Button>
      {showPricing && (
        <p className="text-xs text-muted-foreground">
          Cancel anytime before day 7 — no charge
        </p>
      )}
    </div>
  );
}
