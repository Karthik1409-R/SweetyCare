import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "./Brand.jsx";
import { sectionLinks } from "./content.js";

const navTransition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] };

function SectionNavigation({ mobile = false, onNavigate, isAuthenticated = false }) {
  return (
    <>
      <motion.a
        className={`${mobile ? "block rounded-lg px-3 py-3" : "inline-block py-1"} text-sm font-semibold text-[#315241] transition-colors hover:text-emerald-700`}
        href="#hero"
        onClick={onNavigate}
        whileHover={mobile ? undefined : { y: -1 }}
        whileTap={{ scale: 0.98 }}
      >
        Home
      </motion.a>
      {sectionLinks.map((item) => (
        <motion.a
          className={`${mobile ? "block rounded-lg px-3 py-3" : "inline-block py-1"} text-sm font-semibold text-[#55705f] transition-colors hover:text-emerald-700`}
          href={item.href}
          key={item.href}
          onClick={onNavigate}
          whileHover={mobile ? undefined : { y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          {item.label}
        </motion.a>
      ))}
      {isAuthenticated && (
        <motion.div
          className={mobile ? "block" : "inline-flex"}
          whileHover={mobile ? undefined : { y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <Link
            className={`${mobile ? "flex items-center gap-2 rounded-lg px-3 py-3" : "inline-flex items-center gap-1.5 py-1"} text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900`}
            onClick={onNavigate}
            to="/dashboard"
          >
            <LayoutDashboard size={15} />
            <span>Dashboard</span>
          </Link>
        </motion.div>
      )}
    </>
  );
}

export default function Navbar({ user, loading = false, onLogout }) {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAuthenticated = !loading && Boolean(user);

  useEffect(() => {
    function updateScrollState() {
      setScrolled(window.scrollY > 8);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return undefined;

    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  function closeMenus() {
    setMenuOpen(false);
    setDropdownOpen(false);
  }

  async function handleLogout() {
    if (!onLogout || loggingOut) return;
    setLoggingOut(true);
    try {
      await onLogout();
      closeMenus();
      navigate("/", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  const userInitial = user?.name?.trim()?.slice(0, 1).toUpperCase() || "U";

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        animate={{ opacity: 1, y: 0 }}
        className={`fixed inset-x-0 top-0 z-50 w-full border-b border-[#e2eee5] bg-white/95 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled ? "shadow-[0_8px_24px_rgba(22,58,42,0.08)]" : "shadow-none"
        }`}
        initial={{ opacity: 0, y: -10 }}
        transition={navTransition}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-7 lg:px-8">
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Brand onClick={closeMenus} />
          </motion.div>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            <SectionNavigation isAuthenticated={isAuthenticated} />
          </nav>

          <div className="hidden min-w-[210px] shrink-0 items-center justify-end gap-2.5 lg:flex">
            <AnimatePresence initial={false} mode="wait">
              {loading ? (
                <motion.div
                  animate={{ opacity: 1 }}
                  aria-label="Checking authentication status"
                  className="flex items-center gap-2"
                  exit={{ opacity: 0 }}
                  initial={{ opacity: 0 }}
                  key="auth-loading"
                  role="status"
                  transition={{ duration: 0.15 }}
                >
                  <span className="h-9 w-20 animate-pulse rounded-xl bg-sweety-soft" />
                  <span className="h-9 w-24 animate-pulse rounded-xl bg-sweety-mint/60" />
                </motion.div>
              ) : isAuthenticated ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="relative"
                  exit={{ opacity: 0, y: -4 }}
                  initial={{ opacity: 0, y: 4 }}
                  key="auth-user"
                  ref={dropdownRef}
                  transition={navTransition}
                >
                  <motion.button
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-2.5 rounded-xl border border-[#cfe2d2] bg-white px-3 py-1.5 text-sm font-bold text-[#163a2a] shadow-sm transition-colors hover:border-emerald-300 hover:bg-sweety-soft/80"
                    onClick={() => setDropdownOpen((open) => !open)}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="grid size-7 place-items-center rounded-lg bg-sweety-mint text-xs font-extrabold text-sweety-primary">
                      {userInitial}
                    </span>
                    <span className="max-w-[140px] truncate">{user?.name || "Account"}</span>
                    <motion.span
                      animate={{ rotate: dropdownOpen ? 180 : 0 }}
                      className="text-sweety-muted"
                      transition={{ duration: 0.18 }}
                    >
                      <ChevronDown size={15} />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        aria-label="Account menu"
                        className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-[#e2eee5] bg-white p-1.5 shadow-[0_16px_36px_rgba(22,58,42,0.12)]"
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        role="menu"
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="mb-1 border-b border-[#e2eee5] px-3 py-2.5">
                          <p className="m-0 truncate text-xs font-bold text-sweety-forest">
                            {user?.name}
                          </p>
                          <p className="mb-0 mt-0.5 truncate text-[11px] text-sweety-muted">
                            {user?.email}
                          </p>
                        </div>

                        <Link
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-sweety-forest transition-colors hover:bg-sweety-soft hover:text-sweety-primary"
                          onClick={closeMenus}
                          role="menuitem"
                          to="/profile"
                        >
                          <UserRound size={16} className="text-sweety-primary" />
                          <span>Profile</span>
                        </Link>

                        <Link
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-sweety-forest transition-colors hover:bg-sweety-soft hover:text-sweety-primary"
                          onClick={closeMenus}
                          role="menuitem"
                          to="/dashboard"
                        >
                          <LayoutDashboard size={16} className="text-sweety-primary" />
                          <span>Dashboard</span>
                        </Link>

                        <div className="my-1 border-t border-[#e2eee5]" />

                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
                          disabled={loggingOut}
                          onClick={handleLogout}
                          role="menuitem"
                          type="button"
                        >
                          <LogOut size={16} />
                          <span>{loggingOut ? "Logging out…" : "Logout"}</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2.5"
                  exit={{ opacity: 0, y: -4 }}
                  initial={{ opacity: 0, y: 4 }}
                  key="auth-guest"
                  transition={navTransition}
                >
                  <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      className="inline-block rounded-xl px-4 py-2.5 text-sm font-bold text-[#315241] transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                      to="/signin"
                    >
                      Sign In
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      className="inline-flex items-center gap-2 rounded-xl bg-sweety-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#126b33]"
                      to="/signup"
                    >
                      <span>Get Started</span>
                      <ArrowRight size={15} />
                    </Link>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="grid size-10 place-items-center rounded-xl border border-[#e2eee5] text-[#315241] transition-colors hover:bg-emerald-50 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
            whileTap={{ scale: 0.95 }}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </motion.button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              animate={{ opacity: 1, height: "auto" }}
              aria-label="Mobile navigation"
              className="overflow-hidden border-t border-[#e2eee5] bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden"
              exit={{ opacity: 0, height: 0 }}
              initial={{ opacity: 0, height: 0 }}
              transition={navTransition}
            >
              <div className="grid gap-1">
                <SectionNavigation
                  isAuthenticated={isAuthenticated}
                  mobile
                  onNavigate={closeMenus}
                />
              </div>
              {!loading && (
                <div className="mt-3 border-t border-[#e2eee5] pt-4">
                  {isAuthenticated ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5 rounded-xl bg-sweety-background px-3 py-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sweety-mint text-xs font-extrabold text-sweety-primary">
                          {userInitial}
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-xs font-bold text-sweety-forest">
                            {user?.name}
                          </p>
                          <p className="m-0 truncate text-[11px] text-sweety-muted">
                            {user?.email}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-sweety-soft/60 px-3 py-3 text-center text-sm font-bold text-emerald-900 transition-colors hover:bg-sweety-mint"
                          onClick={closeMenus}
                          to="/profile"
                        >
                          <UserRound size={15} />
                          <span>Profile</span>
                        </Link>
                        <button
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sweety-primary px-3 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-[#126b33] disabled:opacity-60"
                          disabled={loggingOut}
                          onClick={handleLogout}
                          type="button"
                        >
                          <LogOut size={15} />
                          <span>{loggingOut ? "Logging out…" : "Logout"}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        className="rounded-xl border border-emerald-200 px-3 py-3 text-center text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-50"
                        onClick={closeMenus}
                        to="/signin"
                      >
                        Sign In
                      </Link>
                      <Link
                        className="rounded-xl bg-sweety-primary px-3 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-[#126b33]"
                        onClick={closeMenus}
                        to="/signup"
                      >
                        Get Started
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </MotionConfig>
  );
}
