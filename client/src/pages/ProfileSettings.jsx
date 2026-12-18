import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext.js";
import { authService } from "../services/authService.js";

const sections = [
  { id: "profile-details", label: "Profile details", icon: UserRound },
  { id: "change-password", label: "Change password", icon: KeyRound },
  { id: "account-session", label: "Account & session", icon: ShieldCheck },
];

function formatMemberDate(value) {
  if (!value) return "SweetyCare member";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf())) return "SweetyCare member";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsed);
}

function validateProfileForm({ name, email }) {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2) {
    return { error: "Name must be at least 2 characters.", payload: null };
  }
  if (trimmedName.length > 100) {
    return { error: "Name must be no more than 100 characters.", payload: null };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 254) {
    return { error: "Enter a valid email address.", payload: null };
  }

  return {
    error: null,
    payload: { name: trimmedName, email: trimmedEmail },
  };
}

function validatePasswordForm({ currentPassword, newPassword, confirmPassword }) {
  if (!currentPassword) {
    return "Enter your current password.";
  }
  if (newPassword.length < 8) {
    return "New password must be at least 8 characters.";
  }
  if (new TextEncoder().encode(newPassword).length > 72) {
    return "New password must be no more than 72 bytes.";
  }
  if (newPassword === currentPassword) {
    return "New password must be different from your current password.";
  }
  if (newPassword !== confirmPassword) {
    return "New passwords do not match.";
  }
  return null;
}

export default function ProfileSettings({ initialSection = "profile-details" }) {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [savedUser, setSavedUser] = useState(user);
  const [reloadCount, setReloadCount] = useState(0);
  const [fetchState, setFetchState] = useState({ loadedKey: -1, error: "" });

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [profilePending, setProfilePending] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [sessionChecking, setSessionChecking] = useState(false);
  const [sessionStatus, setSessionStatus] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [logoutPending, setLogoutPending] = useState(false);

  useEffect(() => {
    let active = true;

    authService
      .getSession()
      .then(({ user: freshUser }) => {
        if (!active) return;
        setSavedUser(freshUser);
        setProfileForm({
          name: freshUser.name || "",
          email: freshUser.email || "",
        });
        updateUser(freshUser);
        setFetchState({ loadedKey: reloadCount, error: "" });
      })
      .catch((requestError) => {
        if (active) {
          setFetchState({
            loadedKey: reloadCount,
            error:
              requestError.response?.data?.message ||
              "Could not load your account details from the server.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [reloadCount, updateUser]);

  const loadingProfile = fetchState.loadedKey !== reloadCount;
  const loadError = fetchState.loadedKey === reloadCount ? fetchState.error : "";

  useEffect(() => {
    if (!loadingProfile && initialSection && initialSection !== "profile-details") {
      const target = document.getElementById(initialSection);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loadingProfile, initialSection]);

  const profileDirty =
    profileForm.name.trim() !== (savedUser?.name || "") ||
    profileForm.email.trim().toLowerCase() !== (savedUser?.email || "").toLowerCase();

  const passwordDirty =
    passwordForm.currentPassword !== "" ||
    passwordForm.newPassword !== "" ||
    passwordForm.confirmPassword !== "";

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileSuccess("");
    const { error, payload } = validateProfileForm(profileForm);
    if (error) {
      setProfileError(error);
      return;
    }

    setProfileError("");
    setProfilePending(true);
    try {
      const result = await authService.updateProfile(payload);
      setSavedUser(result.user);
      setProfileForm({
        name: result.user.name,
        email: result.user.email,
      });
      updateUser(result.user);
      setProfileSuccess(result.message || "Profile updated successfully.");
    } catch (requestError) {
      setProfileError(
        requestError.response?.data?.message ||
          "Could not save your profile changes. Please try again.",
      );
    } finally {
      setProfilePending(false);
    }
  }

  function handleProfileCancel() {
    setProfileForm({
      name: savedUser?.name || "",
      email: savedUser?.email || "",
    });
    setProfileError("");
    setProfileSuccess("");
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordSuccess("");
    const validationError = validatePasswordForm(passwordForm);
    if (validationError) {
      setPasswordError(validationError);
      return;
    }

    setPasswordError("");
    setPasswordPending(true);
    try {
      const result = await authService.changePassword(passwordForm);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordSuccess(result.message || "Password updated successfully.");
    } catch (requestError) {
      setPasswordError(
        requestError.response?.data?.message ||
          "Could not update your password. Please try again.",
      );
    } finally {
      setPasswordPending(false);
    }
  }

  function handlePasswordCancel() {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordError("");
    setPasswordSuccess("");
  }

  async function handleCheckSession() {
    setSessionChecking(true);
    setSessionStatus("");
    setSessionError("");
    try {
      const session = await authService.getSession();
      setSavedUser(session.user);
      updateUser(session.user);
      setSessionStatus(`Session verified for ${session.user.name} (${session.user.email}).`);
    } catch (requestError) {
      setSessionError(
        requestError.response?.data?.message || "Could not verify your session.",
      );
    } finally {
      setSessionChecking(false);
    }
  }

  async function handleLogout() {
    setLogoutPending(true);
    setSessionError("");
    try {
      await logout();
      navigate("/signin", { replace: true });
    } catch {
      setSessionError("Unable to sign out right now. Please try again.");
      setLogoutPending(false);
    }
  }

  function scrollToSection(id) {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (loadingProfile) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">
            Account workspace
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">
            Settings
          </h1>
          <p className="m-0 text-sm text-sweety-muted">
            Loading your SweetyCare account details…
          </p>
        </div>
        <div
          className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted"
          role="status"
        >
          <span
            aria-hidden="true"
            className="size-7 animate-spin rounded-full border-2 border-sweety-primary/20 border-t-sweety-primary"
          />
          <span>Fetching your profile from the database…</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">
            Account workspace
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">
            Settings
          </h1>
        </div>
        <div
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800 sm:flex-row sm:items-center"
          role="alert"
        >
          <div>
            <p className="m-0 font-bold">Unable to load your profile</p>
            <p className="mb-0 mt-1 text-sm">{loadError}</p>
          </div>
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold text-rose-700 shadow-sm transition hover:bg-rose-100"
            onClick={() => setReloadCount((count) => count + 1)}
            type="button"
          >
            <RefreshCw size={14} /> Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-3xl border border-sweety-border bg-gradient-to-br from-sweety-soft via-sweety-card to-sweety-accent-soft/60 p-5 shadow-[0_6px_22px_rgba(15,92,69,0.05)] sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-sweety-primary font-display text-2xl font-extrabold text-white shadow-sm">
              {savedUser?.name?.slice(0, 1).toUpperCase() || <UserRound size={28} />}
              <span className="absolute -right-1 -top-1 size-3 rounded-full bg-sweety-accent ring-2 ring-white" />
            </span>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">
                Account settings
              </p>
              <h1 className="m-0 truncate font-display text-2xl font-extrabold text-sweety-forest">
                {savedUser?.name}
              </h1>
              <p className="mb-0 mt-1 truncate text-sm text-sweety-muted">
                {savedUser?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start rounded-2xl border border-sweety-border bg-white px-4 py-2.5 text-xs text-sweety-muted shadow-sm sm:self-auto">
            <CalendarDays className="shrink-0 text-sweety-accent" size={16} />
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wide text-sweety-subtle">
                Member since
              </span>
              <span className="font-semibold text-sweety-forest">
                {formatMemberDate(savedUser?.created_at)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
        <aside className="rounded-2xl border border-sweety-border bg-white p-3 shadow-[0_4px_16px_rgba(15,92,69,0.04)] lg:sticky lg:top-24">
          <p className="mb-2 hidden px-3 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-subtle lg:block">
            Sections
          </p>
          <nav aria-label="Account settings sections" className="flex gap-1.5 overflow-x-auto lg:flex-col">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-primary"
                key={id}
                onClick={() => scrollToSection(id)}
                type="button"
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-3 hidden border-t border-sweety-border pt-3 lg:block">
            <button
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#b8580e] transition hover:bg-sweety-accent-soft disabled:opacity-50"
              disabled={logoutPending}
              onClick={handleLogout}
              type="button"
            >
              <LogOut size={16} className="text-sweety-accent" />
              <span>{logoutPending ? "Signing out…" : "Sign out"}</span>
            </button>
          </div>
        </aside>

        <div className="space-y-6">
          {/* Profile details */}
          <section
            className="scroll-mt-24 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-7"
            id="profile-details"
          >
            <div className="mb-5 flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-mint text-sweety-primary">
                <UserRound size={19} />
              </span>
              <div>
                <h2 className="m-0 font-display text-base font-bold text-sweety-forest">
                  Personal information
                </h2>
                <p className="mb-0 mt-1 text-xs text-sweety-muted">
                  Update your name and email address stored in your SweetyCare account.
                </p>
              </div>
            </div>

            <form className="space-y-4" noValidate onSubmit={handleProfileSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="profile-name">
                    Full name
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
                    <UserRound aria-hidden="true" className="text-sweety-subtle" size={16} />
                    <input
                      className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                      disabled={profilePending}
                      id="profile-name"
                      name="name"
                      onChange={(event) => {
                        setProfileForm((current) => ({ ...current, name: event.target.value }));
                        setProfileError("");
                        setProfileSuccess("");
                      }}
                      placeholder="Your full name"
                      required
                      type="text"
                      value={profileForm.name}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="profile-email">
                    Email address
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
                    <Mail aria-hidden="true" className="text-sweety-subtle" size={16} />
                    <input
                      className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                      disabled={profilePending}
                      id="profile-email"
                      name="email"
                      onChange={(event) => {
                        setProfileForm((current) => ({ ...current, email: event.target.value }));
                        setProfileError("");
                        setProfileSuccess("");
                      }}
                      placeholder="you@example.com"
                      required
                      type="email"
                      value={profileForm.email}
                    />
                  </div>
                </div>
              </div>

              {profileError && (
                <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800" role="alert">
                  {profileError}
                </p>
              )}
              {profileSuccess && (
                <p className="m-0 flex items-center gap-2 rounded-xl border border-sweety-border bg-sweety-mint/60 px-3.5 py-2.5 text-xs font-semibold text-sweety-primary" role="status">
                  <CheckCircle2 size={15} /> {profileSuccess}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2.5 border-t border-sweety-border pt-4 sm:flex-row sm:justify-end">
                <button
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-sweety-border px-4 text-xs font-bold text-sweety-muted transition hover:bg-sweety-soft disabled:opacity-50"
                  disabled={profilePending || !profileDirty}
                  onClick={handleProfileCancel}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-4 text-xs font-bold text-white shadow-sm shadow-[#0f5c45]/15 transition hover:bg-sweety-deep disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={profilePending || !profileDirty}
                  type="submit"
                >
                  {profilePending ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </section>

          {/* Change password */}
          <section
            className="scroll-mt-24 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-7"
            id="change-password"
          >
            <div className="mb-5 flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-accent-soft text-sweety-accent">
                <KeyRound size={19} />
              </span>
              <div>
                <h2 className="m-0 font-display text-base font-bold text-sweety-forest">
                  Change password
                </h2>
                <p className="mb-0 mt-1 text-xs text-sweety-muted">
                  Choose a strong password with at least 8 characters to protect your account.
                </p>
              </div>
            </div>

            <form className="space-y-4" noValidate onSubmit={handlePasswordSubmit}>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="current-password">
                  Current password
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
                  <input
                    autoComplete="current-password"
                    className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                    disabled={passwordPending}
                    id="current-password"
                    name="currentPassword"
                    onChange={(event) => {
                      setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }));
                      setPasswordError("");
                      setPasswordSuccess("");
                    }}
                    placeholder="Enter current password"
                    required
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                  />
                  <button
                    aria-label={showPasswords.current ? "Hide current password" : "Show current password"}
                    className="grid size-8 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-forest"
                    onClick={() => setShowPasswords((s) => ({ ...s, current: !s.current }))}
                    type="button"
                  >
                    {showPasswords.current ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="new-password">
                    New password
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
                    <input
                      autoComplete="new-password"
                      className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                      disabled={passwordPending}
                      id="new-password"
                      name="newPassword"
                      onChange={(event) => {
                        setPasswordForm((current) => ({ ...current, newPassword: event.target.value }));
                        setPasswordError("");
                        setPasswordSuccess("");
                      }}
                      placeholder="Minimum 8 characters"
                      required
                      type={showPasswords.next ? "text" : "password"}
                      value={passwordForm.newPassword}
                    />
                    <button
                      aria-label={showPasswords.next ? "Hide new password" : "Show new password"}
                      className="grid size-8 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-forest"
                      onClick={() => setShowPasswords((s) => ({ ...s, next: !s.next }))}
                      type="button"
                    >
                      {showPasswords.next ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="confirm-password">
                    Confirm new password
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
                    <input
                      autoComplete="new-password"
                      className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                      disabled={passwordPending}
                      id="confirm-password"
                      name="confirmPassword"
                      onChange={(event) => {
                        setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }));
                        setPasswordError("");
                        setPasswordSuccess("");
                      }}
                      placeholder="Re-enter new password"
                      required
                      type={showPasswords.confirm ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                    />
                    <button
                      aria-label={showPasswords.confirm ? "Hide confirm password" : "Show confirm password"}
                      className="grid size-8 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-forest"
                      onClick={() => setShowPasswords((s) => ({ ...s, confirm: !s.confirm }))}
                      type="button"
                    >
                      {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {passwordError && (
                <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800" role="alert">
                  {passwordError}
                </p>
              )}
              {passwordSuccess && (
                <p className="m-0 flex items-center gap-2 rounded-xl border border-sweety-border bg-sweety-mint/60 px-3.5 py-2.5 text-xs font-semibold text-sweety-primary" role="status">
                  <CheckCircle2 size={15} /> {passwordSuccess}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2.5 border-t border-sweety-border pt-4 sm:flex-row sm:justify-end">
                <button
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-sweety-border px-4 text-xs font-bold text-sweety-muted transition hover:bg-sweety-soft disabled:opacity-50"
                  disabled={passwordPending || !passwordDirty}
                  onClick={handlePasswordCancel}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-4 text-xs font-bold text-white shadow-sm shadow-[#0f5c45]/15 transition hover:bg-sweety-deep disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={passwordPending || !passwordDirty}
                  type="submit"
                >
                  {passwordPending ? "Updating…" : "Save Changes"}
                </button>
              </div>
            </form>
          </section>

          {/* Account & session */}
          <section
            className="scroll-mt-24 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-7"
            id="account-session"
          >
            <div className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-soft text-sweety-deep">
                <ShieldCheck size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="m-0 font-display text-base font-bold text-sweety-forest">
                  Account &amp; session security
                </h2>
                <p className="mb-0 mt-1 text-xs leading-5 text-sweety-muted">
                  Signed in as <span className="font-semibold text-sweety-forest">{savedUser?.email}</span>. Your session is secured by the server using an HttpOnly JWT cookie.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-sweety-border bg-white px-4 text-xs font-bold text-sweety-primary transition hover:bg-sweety-soft disabled:opacity-60"
                    disabled={sessionChecking}
                    onClick={handleCheckSession}
                    type="button"
                  >
                    {sessionChecking ? (
                      <RefreshCw className="animate-spin" size={15} />
                    ) : (
                      <LockKeyhole size={15} />
                    )}
                    {sessionChecking ? "Checking…" : "Verify session"}
                  </button>

                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-4 text-xs font-bold text-[#b8580e] transition hover:bg-[#ffe7cf] disabled:opacity-60"
                    disabled={logoutPending}
                    onClick={handleLogout}
                    type="button"
                  >
                    <LogOut size={15} className="text-sweety-accent" />
                    {logoutPending ? "Signing out…" : "Log out"}
                  </button>
                </div>

                {sessionStatus && (
                  <p className="mb-0 mt-3 flex items-center gap-1.5 text-xs font-semibold text-sweety-primary" role="status">
                    <CheckCircle2 size={15} /> {sessionStatus}
                  </p>
                )}
                {sessionError && (
                  <p className="mb-0 mt-3 text-xs text-rose-700" role="alert">
                    {sessionError}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
