import { ArrowRight, HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";

export default function CTASection({ user }) {
  return (
    <section className="bg-white px-4 py-16 sm:px-7 sm:py-20 lg:px-8">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#0b4634] via-sweety-primary to-[#157256] px-6 py-12 text-center shadow-[0_24px_70px_rgba(15,92,69,0.24)] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -left-16 -top-24 size-64 rounded-full border border-white/10 shadow-[0_0_0_28px_rgba(255,255,255,0.025),0_0_0_60px_rgba(255,255,255,0.02)]" />
          <div aria-hidden="true" className="absolute -bottom-36 -right-12 size-80 rounded-full border border-sweety-accent/25 bg-sweety-accent/15 blur-xl" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-sweety-accent/20 text-[#ffd1a3] ring-1 ring-sweety-accent/40">
              <HeartPulse size={21} />
            </span>
            <h2 className="mb-3 mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your Health Journey Starts with a Simple Step.
            </h2>
            <p className="mx-auto mb-0 max-w-xl text-sm leading-6 text-white/85">
              Make your daily glucose tracking more organized with SweetyCare.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sweety-accent px-6 text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-sweety-accent-deep"
                to={user ? "/dashboard" : "/signup"}
              >
                {user ? "Go to Dashboard" : "Get Started for Free"} <ArrowRight size={16} />
              </Link>
              {!user && (
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 bg-white/5 px-5 text-sm font-bold text-white transition hover:bg-white/15"
                  to="/signin"
                >
                  Already have an account? Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
