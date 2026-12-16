import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "./Brand.jsx";
import { sectionLinks } from "./content.js";

function SectionNavigation({ mobile = false, onNavigate }) {
  return (
    <>
      <a
        className={`${mobile ? "block rounded-lg px-3 py-3" : ""} text-sm font-semibold text-[#315241] transition hover:text-emerald-700`}
        href="#hero"
        onClick={onNavigate}
      >
        Home
      </a>
      {sectionLinks.map((item) => (
        <a
          className={`${mobile ? "block rounded-lg px-3 py-3" : ""} text-sm font-semibold text-[#55705f] transition hover:text-emerald-700`}
          href={item.href}
          key={item.href}
          onClick={onNavigate}
        >
          {item.label}
        </a>
      ))}
    </>
  );
}

export default function Navbar({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function updateScrollState() {
      setScrolled(window.scrollY > 8);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 w-full border-b border-[#e2eee5] bg-white/95 backdrop-blur-xl transition-shadow ${scrolled ? "shadow-[0_8px_24px_rgba(22,58,42,0.08)]" : "shadow-none"}`}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-7 lg:px-8">
        <Brand onClick={closeMenu} />

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          <SectionNavigation />
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {user ? (
            <Link className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#315241] transition hover:bg-emerald-50 hover:text-emerald-800" to="/dashboard">
              Dashboard
            </Link>
          ) : (
            <Link className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#315241] transition hover:bg-emerald-50 hover:text-emerald-800" to="/signin">
              Sign In
            </Link>
          )}
          <Link className="inline-flex items-center gap-2 rounded-xl bg-sweety-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#126b33]" to={user ? "/dashboard" : "/signup"}>
            {user ? "Open Dashboard" : "Get Started"} <ArrowRight size={15} />
          </Link>
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="grid size-10 place-items-center rounded-xl border border-[#e2eee5] text-[#315241] transition hover:bg-emerald-50 lg:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile navigation" className="border-t border-[#e2eee5] bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="grid gap-1">
            <SectionNavigation mobile onNavigate={closeMenu} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#e2eee5] pt-4">
            {user ? (
              <Link className="rounded-xl border border-emerald-200 px-3 py-3 text-center text-sm font-bold text-emerald-800" onClick={closeMenu} to="/dashboard">
                Dashboard
              </Link>
            ) : (
              <Link className="rounded-xl border border-emerald-200 px-3 py-3 text-center text-sm font-bold text-emerald-800" onClick={closeMenu} to="/signin">
                Sign In
              </Link>
            )}
            <Link className="rounded-xl bg-sweety-primary px-3 py-3 text-center text-sm font-bold text-white" onClick={closeMenu} to={user ? "/dashboard" : "/signup"}>
              {user ? "Open Dashboard" : "Get Started"}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
