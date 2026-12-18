import { ArrowRight, HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import DashboardPreview from "./DashboardPreview.jsx";

export default function AboutSection({ user }) {
  return (
    <section className="scroll-mt-24 bg-white px-4 py-20 sm:px-7 sm:py-24 lg:px-8" id="about">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-sweety-accent">
            <HeartPulse size={14} /> About SweetyCare
          </span>
          <h2 className="mb-5 mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-sweety-forest sm:text-4xl">
            Your Everyday Companion for Glucose Tracking
          </h2>
          <p className="mb-4 text-sm leading-7 text-sweety-muted">
            SweetyCare is designed to make personal blood glucose tracking simple, organized and accessible. It helps users record daily readings, review their history and understand their glucose patterns through easy-to-read dashboards and reports.
          </p>
          <p className="mb-0 text-sm leading-7 text-sweety-muted">
            We believe that understanding your health information should be simple. SweetyCare brings essential glucose tracking tools together in one convenient digital platform.
          </p>
          <Link
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-sweety-primary transition hover:gap-3 hover:text-sweety-accent"
            to={user ? "/dashboard" : "/signup"}
          >
            {user ? "Go to your dashboard" : "Start with SweetyCare"} <ArrowRight size={16} />
          </Link>
        </Reveal>
        <Reveal delay={100}>
          <DashboardPreview />
        </Reveal>
      </div>
    </section>
  );
}
