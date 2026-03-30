import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import Dashboard from "./components/Dashboard";
import LoginScreen from "./components/LoginScreen";
import PaymentFailure from "./components/PaymentFailure";
import PaymentSuccess from "./components/PaymentSuccess";
import ProfileSetup from "./components/ProfileSetup";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";

export default function App() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
    isError: profileError,
  } = useGetCallerUserProfile();
  const qc = useQueryClient();
  const { clear } = useInternetIdentity();

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  // Payment routes — accessible without full auth flow
  const path = window.location.pathname;
  if (path === "/payment-success") {
    return (
      <>
        <PaymentSuccess />
        <Toaster />
      </>
    );
  }
  if (path === "/payment-failure") {
    return (
      <>
        <PaymentFailure />
        <Toaster />
      </>
    );
  }

  const isInitializing =
    loginStatus === "logging-in" || (isAuthenticated && !isFetched);

  if (isInitializing || (isAuthenticated && profileLoading)) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.12 0.03 240)" }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-full border-2 border-teal animate-spin"
            style={{ borderTopColor: "transparent" }}
          />
          <p className="text-muted-foreground text-sm">Loading StudyZone...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  // Show profile setup if not registered (null profile OR error = unregistered user trapping)
  const showProfileSetup =
    isAuthenticated && isFetched && (userProfile === null || profileError);

  if (showProfileSetup) {
    return (
      <>
        <ProfileSetup />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <Dashboard userProfile={userProfile} onLogout={handleLogout} />
      <Toaster />
    </>
  );
}
