import { ArrowRight, Check, HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import HeroIllustration from "./HeroIllustration.jsx";

export default function HeroSection({ user }) {
  return (
    <section className="relative isolate scroll-mt-24 overflow-hidden bg-[radial-gradient(ellipse_at_78%_32%,rgba(220,252,231,0.72),transparent_36%),linear-gradient(180deg,#fff_0%,#f8faf8_100%)]" id="hero">
      <div aria-hidden="true" className="absolute -left-32 top-28 size-72 rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="relative mx-auto grid min-h-[610px] max-w-7xl items-center gap-5 px-4 py-12 sm:px-7 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:py-16">
        <Reveal className="relative z-10 max-w-[620px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d5e8d9] bg-white/85 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-800 shadow-sm">
            <HeartPulse size={14} /> Your Health, Your Priority
          </span>
          <h1 className="mb-5 mt-6 font-display text-[clamp(38px,5.3vw,64px)] font-extrabold leading-[1.08] tracking-[-2.8px] text-[#163a2a]">
            Take Control of Your Blood Sugar. <span className="bg-gradient-to-r from-emerald-700 to-[#6a9c74] bg-clip-text text-transparent">Live Better Every Day.</span>
          </h1>
          <p className="mb-0 max-w-[560px] text-sm leading-7 text-[#55705f] sm:text-base">
            Track your daily glucose readings, understand your health trends and stay informed with SweetyCare – your simple companion for smarter glucose management.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-[#126b33]" to={user ? "/dashboard" : "/signup"}>
              {user ? "Go to Dashboard" : "Get Started Free"} <ArrowRight size={17} />
            </Link>
            <a className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#cfe2d3] bg-white/85 px-5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50" href="#features">
              Explore Features
            </a>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#55705f]">
            <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check size={12} /></span>
            Simple Tracking <span aria-hidden="true">•</span> Meaningful Insights <span aria-hidden="true">•</span> Better Health Awareness
          </div>
        </Reveal>

        <Reveal className="relative z-10" delay={120}>
          <HeroIllustration />
        </Reveal>
      </div>
    </section>
  );
}
