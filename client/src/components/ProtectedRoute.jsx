import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext.js";
import LoadingSpinner from "./LoadingSpinner.jsx";

const UNAUTHORIZED_MESSAGE =
  "You don't have permission to access this page. Please sign in.";

export default function ProtectedRoute({ children }) {
  const { user, loading, authError, refreshSession, consumeJustLoggedOut } =
    useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(() => !loading && !user);

  useEffect(() => {
    if (loading || user || !verifying) {
      return undefined;
    }

    let active = true;
    refreshSession()
      .catch(() => null)
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [loading, user, verifying, refreshSession]);

  const checkingAuth = loading || (!user && verifying);

  useEffect(() => {
    if (checkingAuth || authError || user) {
      return;
    }

    if (!consumeJustLoggedOut()) {
      toast.error(UNAUTHORIZED_MESSAGE, { id: "protected-route-auth" });
    }

    navigate("/signin", {
      replace: true,
      state: { from: location },
    });
  }, [checkingAuth, authError, user, consumeJustLoggedOut, navigate, location]);

  if (checkingAuth) {
    return <LoadingSpinner label="Verifying your session..." />;
  }

  if (authError) {
    return (
      <main className="grid min-h-screen place-content-center justify-items-center gap-3 bg-sweety-background px-6 text-center text-rose-800">
        <p className="max-w-sm text-sm leading-6">{authError}</p>
        <button
          className="rounded-xl border border-sweety-border bg-white px-5 py-3 text-sm font-bold text-sweety-forest transition hover:bg-sweety-soft"
          onClick={() => window.location.reload()}
          type="button"
        >
          Try again
        </button>
      </main>
    );
  }

  if (!user) {
    return <LoadingSpinner label="Redirecting to sign in..." />;
  }

  return children;
}
