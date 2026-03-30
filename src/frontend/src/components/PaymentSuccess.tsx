import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle, Crown, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";

type State = "loading" | "success" | "error";

function goToDashboard() {
  window.location.href = "/";
}

// Compute the date 7 days from now
function getTrialEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function PaymentSuccess() {
  const [state, setState] = useState<State>("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const { actor } = useActor();
  const qc = useQueryClient();

  const verify = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (!sessionId) {
      setErrorMsg("No session ID found in URL.");
      setState("error");
      return;
    }
    if (!actor) return;
    try {
      const ok = await (actor as any).grantPremiumAfterPayment(sessionId);
      if (ok) {
        qc.invalidateQueries({ queryKey: ["premium"] });
        setState("success");
      } else {
        setErrorMsg("Payment verification failed. Please contact support.");
        setState("error");
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Verification error");
      setState("error");
    }
  }, [actor, qc]);

  useEffect(() => {
    if (actor) verify();
  }, [actor, verify]);

  const trialEndDate = getTrialEndDate();

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.12 0.03 240) 0%, oklch(0.14 0.04 232) 100%)",
      }}
    >
      <div
        className="max-w-md w-full rounded-2xl p-8 flex flex-col items-center gap-6 text-center"
        style={{
          background: "oklch(0.17 0.035 240)",
          border: "1px solid oklch(0.28 0.045 237)",
          boxShadow: "0 0 60px oklch(0.75 0.12 192 / 0.15)",
        }}
        data-ocid="payment.card"
      >
        {state === "loading" && (
          <>
            <Loader2
              className="w-16 h-16 animate-spin"
              style={{ color: "oklch(0.75 0.12 192)" }}
            />
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Verifying Payment…
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                Please wait while we confirm your subscription.
              </p>
            </div>
          </>
        )}

        {state === "success" && (
          <>
            <div className="relative">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: "oklch(0.75 0.12 192 / 0.15)",
                  boxShadow: "0 0 40px oklch(0.75 0.12 192 / 0.4)",
                }}
              >
                <CheckCircle
                  className="w-10 h-10"
                  style={{ color: "oklch(0.75 0.12 192)" }}
                />
              </div>
              <Crown
                className="absolute -top-2 -right-2 w-8 h-8"
                style={{ color: "oklch(0.78 0.15 55)" }}
              />
            </div>

            <div>
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3"
                style={{
                  background: "oklch(0.78 0.15 55 / 0.15)",
                  color: "oklch(0.78 0.15 55)",
                  border: "1px solid oklch(0.78 0.15 55 / 0.3)",
                }}
              >
                <Crown className="w-3 h-3" />
                FREE TRIAL STARTED
              </div>
              <h1 className="text-2xl font-bold text-foreground">
                Your 7-day free trial has started! 🎉
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                Enjoy unlimited Focus Mode and 30 ambient study tracks during
                your trial.
              </p>
              <p
                className="text-xs mt-3 px-3 py-2 rounded-lg"
                style={{
                  background: "oklch(0.75 0.12 192 / 0.07)",
                  color: "oklch(0.75 0.12 192)",
                  border: "1px solid oklch(0.75 0.12 192 / 0.2)",
                }}
              >
                You won't be charged until {trialEndDate}. Cancel anytime in
                your Stripe account.
              </p>
            </div>

            <div
              className="w-full rounded-xl p-4 flex flex-col gap-2"
              style={{ background: "oklch(0.75 0.12 192 / 0.07)" }}
            >
              <p
                className="text-xs font-medium"
                style={{ color: "oklch(0.75 0.12 192)" }}
              >
                Unlocked Features
              </p>
              <div className="flex gap-4 justify-center text-sm text-foreground">
                <span>⏱ Focus Timer</span>
                <span>🎵 Music Player</span>
              </div>
            </div>

            <Button
              onClick={goToDashboard}
              data-ocid="payment.primary_button"
              className="w-full font-semibold"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.75 0.12 192), oklch(0.78 0.15 55))",
                color: "oklch(0.12 0.03 240)",
              }}
            >
              Go to Dashboard
            </Button>
          </>
        )}

        {state === "error" && (
          <>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: "oklch(0.577 0.245 27 / 0.15)" }}
            >
              <span className="text-3xl">⚠️</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Verification Failed
              </h1>
              <p className="text-sm text-muted-foreground mt-2">{errorMsg}</p>
            </div>
            <Button
              variant="outline"
              onClick={goToDashboard}
              data-ocid="payment.cancel_button"
              className="w-full border-border"
            >
              Back to Dashboard
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
