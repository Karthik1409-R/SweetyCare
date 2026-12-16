import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext.js";
import LoadingSpinner from "./LoadingSpinner.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading, authError } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner />;
  if (authError) {
    return (
      <main className="grid min-h-screen place-content-center justify-items-center gap-3 px-6 text-center text-red-800">
        <p className="max-w-sm text-sm leading-6">{authError}</p>
        <button className="rounded-xl border border-sweety-border bg-white px-5 py-3 text-sm font-bold text-sweety-forest transition hover:bg-sweety-background" onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    );
  }
  if (!user) return <Navigate to="/signin" replace state={{ from: location }} />;
  return children;
}
