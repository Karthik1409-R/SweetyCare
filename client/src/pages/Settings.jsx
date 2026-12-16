import { useState } from "react";
import { CheckCircle2, LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService.js";
import { useAuth } from "../context/authContext.js";

export default function Settings() {
  const { user } = useAuth();
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function checkSession() {
    setChecking(true);
    setStatus("");
    setError("");
    try {
      const session = await authService.getSession();
      setStatus(`Session is active for ${session.user.name}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not verify your session.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">Preferences & security</p>
        <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">Settings</h1>
        <p className="m-0 text-sm text-sweety-muted">Manage your account access and review how your session is protected.</p>
      </div>

      <section className="rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sweety-mint text-sweety-primary"><ShieldCheck size={21} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-sm font-bold text-sweety-forest">Your session security</h2>
            <p className="mb-0 mt-1 text-xs leading-5 text-sweety-muted">
              You are signed in as {user?.email}. Authentication is managed by the server using a protected, HttpOnly cookie.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-sweety-primary px-4 text-xs font-bold text-white shadow-sm transition hover:bg-sweety-deep disabled:opacity-60"
                disabled={checking}
                onClick={checkSession}
                type="button"
              >
                {checking ? <RefreshCw className="animate-spin" size={15} /> : <LockKeyhole size={15} />}
                {checking ? "Checking…" : "Check session"}
              </button>
              <Link className="inline-flex min-h-10 items-center rounded-xl border border-sweety-border px-4 text-xs font-bold text-sweety-muted transition hover:bg-sweety-background" to="/profile">
                View profile
              </Link>
            </div>
            {status && <p className="mb-0 mt-3 flex items-center gap-1.5 text-xs text-sweety-primary" role="status"><CheckCircle2 size={15} />{status}</p>}
            {error && <p className="mb-0 mt-3 text-xs text-rose-700" role="alert">{error}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
