import { Activity, BarChart3, History } from "lucide-react";
import Reveal from "../Reveal.jsx";

const highlights = [
  { icon: Activity, title: "Simple Daily Tracking", description: "A few clear steps to record readings." },
  { icon: History, title: "Organized Reading History", description: "Find past entries by date and time slot." },
  { icon: BarChart3, title: "Clear Health Reports", description: "Review personal summaries and trends." },
];

export default function TrustSection() {
  return (
    <section aria-label="Designed to make everyday glucose tracking easier" className="border-y border-[#e2eee5] bg-white px-4 py-8 sm:px-7 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-5 text-center">
          <h2 className="m-0 font-display text-base font-bold text-[#163a2a] sm:text-lg">
            Designed to Make Everyday Glucose Tracking Easier
          </h2>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }) => (
            <Reveal key={title}>
              <div className="flex items-center justify-center gap-3 rounded-2xl px-3 py-2 text-center sm:text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e8f4ea] text-emerald-800"><Icon size={19} /></span>
                <span>
                  <span className="block text-xs font-bold text-[#315241]">{title}</span>
                  <span className="mt-1 block text-[10px] leading-4 text-[#71877a]">{description}</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
