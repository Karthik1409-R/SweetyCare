import { MotionConfig, motion } from "framer-motion";
import { Activity, ArrowLeft, HeartPulse, Home } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext.js";
import ThemeToggle from "../components/ThemeToggle.jsx";

const enterTransition = { duration: 0.4, ease: [0.22, 1, 0.36, 1] };

function NotFoundIllustration() {
  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      className="relative mx-auto flex w-full max-w-[340px] flex-col items-center"
      initial={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-8 top-4 -z-10 h-32 rounded-full bg-sweety-mint/80 blur-2xl"
      />

      <motion.div
        animate={{ y: [0, -5, 0] }}
        className="relative flex w-full items-center justify-center rounded-3xl border border-sweety-border bg-gradient-to-br from-sweety-soft via-sweety-card to-sweety-accent-soft/60 px-6 py-7 shadow-[0_14px_34px_rgba(15,92,69,0.09)]"
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="font-display text-6xl font-extrabold tracking-tight text-sweety-forest sm:text-7xl">
            4
          </span>

          <div className="relative grid size-20 place-items-center rounded-full border-4 border-sweety-mint bg-white shadow-inner sm:size-24">
            <svg
              aria-hidden="true"
              className="size-12 text-sweety-primary sm:size-14"
              fill="none"
              viewBox="0 0 64 40"
            >
              <motion.path
                animate={{ pathLength: 1, opacity: 1 }}
                d="M3 21H15L20 9L28 32L35 14L40 24L45 21H61"
                initial={{ pathLength: 0, opacity: 0.4 }}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3.5"
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-sweety-accent text-white shadow-sm"
            >
              <HeartPulse size={14} />
            </span>
          </div>

          <span className="font-display text-6xl font-extrabold tracking-tight text-sweety-forest sm:text-7xl">
            4
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function NotFound({
  title = "Oops! Page Not Found",
  description = "We couldn't find the page you're looking for. It may have been moved, renamed, or the web address might be incorrect.",
  homeTo = "/",
  homeLabel = "Back to Home",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  function handleGoBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(homeTo, { replace: true });
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-sweety-forest">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-16 size-72 rounded-full bg-sweety-mint/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-12 size-80 rounded-full bg-sweety-accent-soft/80 blur-3xl"
        />

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-7">
          <Link
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-sweety-forest"
            to={homeTo}
          >
            <span className="relative grid size-10 place-items-center rounded-[14px] bg-sweety-primary text-white shadow-sm">
              <Activity size={20} strokeWidth={2.4} />
              <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-sweety-accent ring-2 ring-white" />
            </span>
            <span>
              Sweety<span className="font-semibold text-sweety-primary">Care</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {user && (
              <Link
                className="inline-flex items-center rounded-xl border border-sweety-border bg-white px-3.5 py-2 text-xs font-bold text-sweety-primary transition hover:bg-sweety-soft"
                to="/dashboard"
              >
                Dashboard
              </Link>
            )}
          </div>
        </header>

        <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
          <motion.section
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-xl rounded-3xl border border-sweety-border bg-white/95 p-6 text-center shadow-[0_18px_48px_rgba(15,92,69,0.08)] backdrop-blur-sm sm:p-10"
            initial={{ opacity: 0, y: 18 }}
            transition={enterTransition}
          >
            <NotFoundIllustration />

            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="mt-7"
              initial={{ opacity: 0, y: 12 }}
              transition={{ ...enterTransition, delay: 0.1 }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sweety-accent-border bg-sweety-accent-soft px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#b8580e]">
                Error 404
              </span>

              <h1 className="mb-3 mt-4 font-display text-2xl font-extrabold tracking-tight text-sweety-forest sm:text-3xl">
                {title}
              </h1>

              <p className="mx-auto mb-0 max-w-md text-sm leading-6 text-sweety-muted">
                {description}
              </p>

              {location.pathname && location.pathname !== "/" && (
                <p className="mx-auto mb-0 mt-3 inline-block max-w-full truncate rounded-lg bg-sweety-soft px-3 py-1 text-xs font-medium text-sweety-muted">
                  Requested path:{" "}
                  <code className="font-mono text-sweety-forest">{location.pathname}</code>
                </p>
              )}
            </motion.div>

            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center"
              initial={{ opacity: 0, y: 12 }}
              transition={{ ...enterTransition, delay: 0.18 }}
            >
              <motion.button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sweety-border bg-white px-5 text-sm font-bold text-sweety-primary transition-colors hover:bg-sweety-soft"
                onClick={handleGoBack}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft size={16} />
                <span>Go Back</span>
              </motion.button>

              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
                <Link
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-sweety-accent px-5 text-sm font-bold text-white shadow-md shadow-[#f28c28]/25 transition-colors hover:bg-sweety-accent-deep sm:w-auto"
                  to={homeTo}
                >
                  <Home size={16} />
                  <span>{homeLabel}</span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.section>
        </main>
      </div>
    </MotionConfig>
  );
}
