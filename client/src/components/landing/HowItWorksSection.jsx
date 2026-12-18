import Reveal from "../Reveal.jsx";
import { steps } from "./content.js";

export default function HowItWorksSection() {
  return (
    <section className="scroll-mt-24 bg-sweety-surface px-4 py-20 sm:px-7 sm:py-24 lg:px-8" id="how-it-works">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mx-auto mb-12 max-w-xl text-center">
          <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-sweety-accent">
            <span className="size-1.5 rounded-full bg-sweety-accent" />
            A simpler routine
          </span>
          <h2 className="mb-3 mt-3 font-display text-3xl font-extrabold tracking-tight text-sweety-forest sm:text-4xl">
            Start Tracking in Three Simple Steps
          </h2>
          <p className="m-0 text-sm leading-6 text-sweety-muted">
            A few thoughtful steps help you keep your readings organized.
          </p>
        </Reveal>
        <div className="relative grid gap-5 md:grid-cols-3 md:gap-7">
          <div aria-hidden="true" className="absolute left-[18%] right-[18%] top-[43px] hidden border-t-2 border-dashed border-sweety-primary/25 md:block" />
          {steps.map(({ number, icon: Icon, title, description }, index) => (
            <Reveal className="relative" delay={index * 100} key={number}>
              <article className="relative h-full rounded-2xl border border-sweety-border bg-white p-6 text-center shadow-[0_6px_22px_rgba(15,92,69,0.045)] transition hover:-translate-y-1 hover:border-sweety-primary/35 sm:p-7">
                <div className="relative mx-auto mb-5 grid size-[62px] place-items-center rounded-[20px] border-4 border-sweety-border bg-gradient-to-br from-sweety-mint to-sweety-soft text-sweety-primary shadow-sm">
                  <Icon size={25} />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-sweety-accent text-[10px] font-extrabold text-white shadow-sm">
                    {number.slice(-1)}
                  </span>
                </div>
                <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[0.14em] text-sweety-primary">Step {number}</p>
                <h3 className="mb-2 font-display text-base font-bold text-sweety-forest">{title}</h3>
                <p className="m-0 text-xs leading-6 text-sweety-muted">{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
