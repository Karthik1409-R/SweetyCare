import Reveal from "../Reveal.jsx";
import { steps } from "./content.js";

export default function HowItWorksSection() {
  return (
    <section className="scroll-mt-24 bg-[#f3f8f4] px-4 py-20 sm:px-7 sm:py-24 lg:px-8" id="how-it-works">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mx-auto mb-12 max-w-xl text-center">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-700">A simpler routine</span>
          <h2 className="mb-3 mt-3 font-display text-3xl font-extrabold tracking-tight text-[#163a2a] sm:text-4xl">Start Tracking in Three Simple Steps</h2>
          <p className="m-0 text-sm leading-6 text-[#71877a]">A few thoughtful steps help you keep your readings organized.</p>
        </Reveal>
        <div className="relative grid gap-5 md:grid-cols-3 md:gap-7">
          <div aria-hidden="true" className="absolute left-[18%] right-[18%] top-[43px] hidden border-t-2 border-dashed border-[#b8d2bd] md:block" />
          {steps.map(({ number, icon: Icon, title, description }, index) => (
            <Reveal className="relative" delay={index * 100} key={number}>
              <article className="relative h-full rounded-2xl border border-[#e2eee5] bg-white p-6 text-center shadow-sm sm:p-7">
                <div className="relative mx-auto mb-5 grid size-[62px] place-items-center rounded-[20px] border-4 border-white bg-gradient-to-br from-[#dcfce7] to-[#e9f2ea] text-emerald-800 shadow-[0_0_0_1px_#d9e8dc]">
                  <Icon size={25} />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-emerald-700 text-[9px] font-extrabold text-white">{number.slice(-1)}</span>
                </div>
                <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.14em] text-emerald-700">Step {number}</p>
                <h3 className="mb-2 font-display text-base font-bold text-[#244734]">{title}</h3>
                <p className="m-0 text-xs leading-6 text-[#71877a]">{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
