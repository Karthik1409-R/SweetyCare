import Reveal from "../Reveal.jsx";
import { features } from "./content.js";

export default function FeaturesSection() {
  return (
    <section className="scroll-mt-24 bg-white px-4 py-20 sm:px-7 sm:py-24 lg:px-8" id="features">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mx-auto mb-11 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.17em] text-sweety-accent">
            <span className="size-1.5 rounded-full bg-sweety-accent" />
            Made for your routine
          </span>
          <h2 className="mb-3 mt-3 font-display text-3xl font-extrabold tracking-tight text-sweety-forest sm:text-4xl">
            Everything You Need to Stay on Track
          </h2>
          <p className="m-0 text-sm leading-6 text-sweety-muted">
            Simple and useful tools to organize your daily glucose tracking.
          </p>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }, index) => (
            <Reveal delay={(index % 3) * 70} key={title}>
              <article className="group h-full rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_8px_28px_rgba(15,92,69,0.04)] transition duration-300 hover:-translate-y-1.5 hover:border-sweety-primary/35 hover:shadow-[0_18px_40px_rgba(15,92,69,0.1)] sm:p-6">
                <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-sweety-mint text-sweety-primary transition duration-300 group-hover:scale-105 group-hover:bg-sweety-primary group-hover:text-white">
                  <Icon size={22} strokeWidth={1.9} />
                </span>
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
