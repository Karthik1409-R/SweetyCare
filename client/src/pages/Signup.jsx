import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../context/authContext.js";

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "We couldn't create your account. Check your connection and try again."
  );
}

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    setError("");
    try {
      const result = await signup(form);
      navigate("/signin", {
        replace: true,
        state: { notice: result.message, email: form.email.trim().toLowerCase() },
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Create your account"
      title="Start feeling in control."
      description="Sign up to keep your health journey clear, secure, and all in one place."
      footer={<>Already have an account? <Link to="/signin">Sign in</Link></>}
    >
      <form className="flex flex-col" onSubmit={handleSubmit} noValidate>
        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signup-name">Full name</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <UserRound size={18} aria-hidden="true" />
          <input
            autoComplete="name"
            id="signup-name"
            maxLength={100}
            name="name"
            onChange={updateField}
            placeholder="Your name"
            required
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-sweety-forest outline-none placeholder:text-sweety-subtle focus:ring-0"
            value={form.name}
          />
        </div>

        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signup-email">Email address</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <Mail size={18} aria-hidden="true" />
          <input
            autoComplete="email"
            id="signup-email"
            name="email"
            onChange={updateField}
            placeholder="you@example.com"
            required
            type="email"
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-sweety-forest outline-none placeholder:text-sweety-subtle focus:ring-0"
            value={form.email}
          />
        </div>

        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signup-password">Password</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            autoComplete="new-password"
            id="signup-password"
            maxLength={72}
            minLength={8}
            name="password"
            onChange={updateField}
            placeholder="At least 8 characters"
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

        <label className="mb-1.5 text-xs font-bold text-sweety-forest" htmlFor="signup-confirm">Confirm password</label>
        <div className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sweety-subtle transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
          <LockKeyhole size={18} aria-hidden="true" />
          <input
            autoComplete="new-password"
            id="signup-confirm"
            maxLength={72}
            name="confirmPassword"
            onChange={updateField}
            placeholder="Enter your password again"
            required
            type={showConfirmation ? "text" : "password"}
            className="h-12 min-w-0 flex-1 border-0 bg-transparent text-[13px] text-sweety-forest outline-none placeholder:text-sweety-subtle focus:ring-0"
            value={form.confirmPassword}
          />
          <button
            aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}
            className="grid size-[30px] shrink-0 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-primary"
            onClick={() => setShowConfirmation((shown) => !shown)}
            type="button"
          >
            {showConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700" role="alert">{error}</p>}
        <button className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sweety-primary to-[#208548] px-5 text-[13px] font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-px hover:from-sweety-deep hover:to-sweety-primary disabled:cursor-wait disabled:opacity-70" disabled={pending} type="submit">
          {pending ? <><span className="size-[17px] animate-spin rounded-full border-2 border-white/40 border-t-white" /> Creating account…</> : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
