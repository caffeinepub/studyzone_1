import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

function goToDashboard() {
  window.location.href = "/";
}

export default function PaymentFailure() {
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
        }}
        data-ocid="payment_failure.card"
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ background: "oklch(0.577 0.245 27 / 0.15)" }}
        >
          <XCircle
            className="w-8 h-8"
            style={{ color: "oklch(0.65 0.2 27)" }}
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-foreground">
            Payment Cancelled
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Your payment was cancelled or did not complete. No charges were
            made. You can try again whenever you're ready.
          </p>
        </div>

        <Button
          onClick={goToDashboard}
          data-ocid="payment_failure.primary_button"
          className="w-full font-semibold"
          style={{
            background:
              "linear-gradient(90deg, oklch(0.75 0.12 192), oklch(0.78 0.15 55))",
            color: "oklch(0.12 0.03 240)",
          }}
        >
          Try Again
        </Button>
      </div>
    </div>
  );
}
