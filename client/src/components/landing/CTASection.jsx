import { ArrowRight, HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";

export default function CTASection({ user }) {
  return (
    <section className="px-4 py-16 sm:px-7 sm:py-20 lg:px-8">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-sweety-primary via-[#18783e] to-[#245d38] px-6 py-12 text-center shadow-[0_24px_70px_rgba(21,83,45,0.2)] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -left-16 -top-24 size-64 rounded-full border border-white/10 shadow-[0_0_0_28px_rgba(255,255,255,0.025),0_0_0_60px_rgba(255,255,255,0.02)]" />
          <div aria-hidden="true" className="absolute -bottom-40 -right-12 size-80 rounded-full border border-white/10 bg-white/5" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-white/15 text-emerald-100"><HeartPulse size={21} /></span>
            <h2 className="mb-3 mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Your Health Journey Starts with a Simple Step.</h2>
            <p className="mx-auto mb-0 max-w-xl text-sm leading-6 text-emerald-50/90">Make your daily glucose tracking more organized with SweetyCare.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#15803d] transition hover:-translate-y-0.5 hover:bg-emerald-50" to={user ? "/dashboard" : "/signup"}>
                {user ? "Go to Dashboard" : "Get Started for Free"} <ArrowRight size={16} />
              </Link>
              {!user && (
                <Link className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 px-5 text-sm font-bold text-white transition hover:bg-white/10" to="/signin">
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
