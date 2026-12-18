import { Activity, BarChart3, History } from "lucide-react";
import Reveal from "../Reveal.jsx";

const highlights = [
  { icon: Activity, title: "Simple Daily Tracking", description: "A few clear steps to record readings." },
  { icon: History, title: "Organized Reading History", description: "Find past entries by date and time slot." },
  { icon: BarChart3, title: "Clear Health Reports", description: "Review personal summaries and trends." },
];

export default function TrustSection() {
  return (
    <section aria-label="Designed to make everyday glucose tracking easier" className="border-y border-sweety-border bg-sweety-surface px-4 py-8 sm:px-7 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-5 text-center">
          <h2 className="m-0 font-display text-base font-bold text-sweety-forest sm:text-lg">
            Designed to Make Everyday Glucose Tracking Easier
          </h2>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }) => (
            <Reveal key={title}>
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-transparent bg-white px-4 py-3 text-center shadow-[0_2px_10px_rgba(15,92,69,0.04)] transition hover:border-sweety-border sm:justify-start sm:text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-mint text-sweety-primary">
                  <Icon size={19} />
                </span>
                <span>
                  <span className="block text-xs font-bold text-sweety-forest">{title}</span>
                  <span className="mt-1 block text-[10px] leading-4 text-sweety-muted">{description}</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
