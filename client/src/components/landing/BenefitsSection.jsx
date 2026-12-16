import { Check, Clock3, Droplet } from "lucide-react";
import Reveal from "../Reveal.jsx";
import { benefits } from "./content.js";

const dailySlots = [
  ["Morning fasting", "Start your day"],
  ["After breakfast", "Morning routine"],
  ["After lunch", "Midday check-in"],
  ["After dinner", "Evening routine"],
];

export default function BenefitsSection() {
  return (
    <section className="scroll-mt-24 bg-[#f3f8f4] px-4 py-20 sm:px-7 sm:py-24 lg:px-8" id="benefits">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-700">Everyday clarity</span>
          <h2 className="mb-4 mt-3 font-display text-3xl font-extrabold tracking-tight text-[#163a2a] sm:text-4xl">Why SweetyCare?</h2>
          <p className="mb-0 max-w-xl text-sm leading-6 text-[#71877a]">Thoughtful tools for a simple, organized personal glucose tracking routine.</p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <li className="flex items-start gap-2.5 text-xs leading-5 text-[#55705f]" key={benefit}>
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#dcfce7] text-emerald-800"><Check size={12} strokeWidth={3} /></span>
                {benefit}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <div className="relative overflow-hidden rounded-[28px] border border-[#dceade] bg-white p-6 shadow-[0_22px_60px_rgba(22,58,42,0.09)] sm:p-8">
            <div aria-hidden="true" className="absolute -right-8 -top-10 size-40 rounded-full bg-[#dcfce7] blur-2xl" />
            <div className="relative">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#e8f4ea] text-emerald-800"><Clock3 size={23} /></span>
              <h3 className="mb-2 mt-5 font-display text-xl font-extrabold text-[#244734]">Organized around your day</h3>
              <p className="mb-0 max-w-md text-xs leading-6 text-[#71877a]">Keep the moments you track together in one clear, personal view.</p>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {dailySlots.map(([label, hint]) => (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#e2eee5] bg-[#f8faf8] p-3.5" key={label}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm"><Droplet size={16} /></span>
                    <span>
                      <span className="block text-[10px] font-bold text-[#315241]">{label}</span>
                      <span className="mt-0.5 block text-[9px] text-[#8ca092]">{hint}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
