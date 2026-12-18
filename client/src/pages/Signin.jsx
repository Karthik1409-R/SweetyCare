import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../context/authContext.js";

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "We couldn't sign you in. Check your connection and try again."
  );
}

export default function Signin() {
  const { signin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(() => ({
    email: location.state?.email || "",
    password: "",
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.notice || "");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await signin(form);
      const from = location.state?.from;
      const redirectTo = from?.pathname
        ? `${from.pathname}${from.search || ""}${from.hash || ""}`
        : "/dashboard";
      navigate(redirectTo, {
        replace: true,
        state: { notice: result.message },
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Good to see you again."
      description="Sign in to pick up right where you left off."
      footer={<>New to SweetyCare? <Link to="/signup">Create an account</Link></>}
    >
      {success && (
        <p className="mb-4 rounded-xl border border-sweety-border bg-sweety-mint/60 px-3 py-2.5 text-xs font-medium leading-5 text-sweety-primary" role="status">
          {success}
        </p>
      )}
      <form className="flex flex-col" onSubmit={handleSubmit} noValidate>
        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signin-email">Email address</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <Mail size={18} aria-hidden="true" />
          <input
            autoComplete="email"
            id="signin-email"
            name="email"
            onChange={updateField}
            placeholder="you@example.com"
            required
            type="email"
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-sweety-forest outline-none placeholder:text-sweety-subtle focus:ring-0"
            value={form.email}
          />
        </div>

        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signin-password">Password</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            autoComplete="current-password"
            id="signin-password"
            maxLength={72}
            name="password"
            onChange={updateField}
            placeholder="Enter your password"
            required
            type={showPassword ? "text" : "password"}
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-sweety-forest outline-none placeholder:text-sweety-subtle focus:ring-0"
            value={form.password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="grid size-[30px] shrink-0 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-primary"
            onClick={() => setShowPassword((shown) => !shown)}
            type="button"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700" role="alert">{error}</p>}
        <button className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sweety-primary to-[#157256] px-5 text-[13px] font-bold text-white shadow-lg shadow-[#0f5c45]/20 transition hover:-translate-y-px hover:from-sweety-deep hover:to-sweety-primary disabled:cursor-wait disabled:opacity-70" disabled={pending} type="submit">
          {pending ? <><span className="size-[17px] animate-spin rounded-full border-2 border-white/40 border-t-white" /> Signing in…</> : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
