import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "./Brand.jsx";
import { sectionLinks } from "./content.js";

export default function Footer({ user }) {
  return (
    <footer className="bg-[#0b4634] px-4 pb-7 pt-14 text-white sm:px-7 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 border-b border-white/12 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
        <div>
          <Brand light />
          <p className="mb-0 mt-4 max-w-xs text-xs leading-6 text-white/70">
            Making everyday glucose tracking simple, clear and accessible.
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-bold text-white">Quick Links</h2>
          <div className="grid gap-2.5">
            <a className="text-xs text-white/70 transition hover:text-[#ffd1a3]" href="#hero">Home</a>
            {sectionLinks.map((item) => (
              <a className="text-xs text-white/70 transition hover:text-[#ffd1a3]" href={item.href} key={item.href}>{item.label}</a>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-bold text-white">Account</h2>
          <div className="grid gap-2.5">
            {user ? (
              <Link className="text-xs text-white/70 transition hover:text-[#ffd1a3]" to="/dashboard">Dashboard</Link>
            ) : (
              <>
                <Link className="text-xs text-white/70 transition hover:text-[#ffd1a3]" to="/signin">Sign In</Link>
                <Link className="text-xs text-white/70 transition hover:text-[#ffd1a3]" to="/signup">Create Account</Link>
              </>
            )}
            <a className="text-xs text-white/70 transition hover:text-[#ffd1a3]" href="#privacy">Privacy Policy</a>
            <a className="text-xs text-white/70 transition hover:text-[#ffd1a3]" href="#terms">Terms and Conditions</a>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-xs font-bold text-white">A helpful reminder</h2>
          <p className="mb-0 text-xs leading-6 text-white/70">
            SweetyCare is a tracking tool, not a medical device or a substitute for professional medical advice.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        <details className="border-b border-white/10 py-3 text-[10px] text-white/70" id="privacy">
          <summary className="cursor-pointer font-semibold text-white/90">Privacy Policy — overview</summary>
          <p className="mb-0 mt-2 max-w-3xl leading-5">The full privacy policy is not yet available; this is a brief product overview.</p>
          <p className="mb-0 mt-2 max-w-3xl leading-5">SweetyCare uses account details and readings to provide your tracking experience. Reading history is associated with the authenticated account. Avoid entering information you do not want stored in your account.</p>
        </details>
        <details className="border-b border-white/10 py-3 text-[10px] text-white/70" id="terms">
          <summary className="cursor-pointer font-semibold text-white/90">Terms and Conditions — overview</summary>
          <p className="mb-0 mt-2 max-w-3xl leading-5">The full terms and conditions are not yet available; this is a brief product overview.</p>
          <p className="mb-0 mt-2 max-w-3xl leading-5">SweetyCare is intended to help organize personal glucose readings. It does not diagnose, treat, or replace advice from a qualified healthcare professional. Seek professional guidance for medical decisions.</p>
        </details>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 pt-5 text-[10px] text-white/60 sm:flex-row">
        <span>© 2026 SweetyCare. All rights reserved.</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="text-sweety-accent" size={12} /> Your health journey, thoughtfully organized.
        </span>
      </div>
    </footer>
  );
}
