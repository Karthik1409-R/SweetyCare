import { Activity, CalendarDays, ChevronDown } from "lucide-react";

const slots = ["Morning fasting", "After breakfast", "After lunch", "After dinner"];

export default function DashboardPreview() {
  return (
    <div aria-label="Illustrative SweetyCare dashboard preview with no sample readings" className="relative mx-auto w-full max-w-[530px]" role="img">
      <div aria-hidden="true" className="absolute -left-5 -top-5 size-28 rounded-full bg-[#dcfce7] blur-2xl" />
      <div className="relative rounded-[26px] border border-[#e2eee5] bg-white p-4 shadow-[0_25px_70px_rgba(22,58,42,0.12)] sm:p-6">
        <div className="flex items-center justify-between border-b border-[#eaf1eb] pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-emerald-800"><Activity size={17} /></span>
            <div>
              <p className="m-0 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">SweetyCare</p>
              <p className="mb-0 mt-1 font-display text-sm font-bold text-[#244734]">Your health overview</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-[#e2eee5] px-2 py-1 text-[9px] font-semibold text-[#55705f]">
            <CalendarDays size={12} /> Period <ChevronDown size={11} />
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {["Today's readings", "Average glucose"].map((label) => (
            <div className="rounded-2xl bg-[#f0f7f1] p-3.5" key={label}>
              <p className="m-0 text-[9px] font-semibold text-[#71877a]">{label}</p>
              <p className="mb-0 mt-2 font-display text-xl font-extrabold text-[#86a98c]">—</p>
              <p className="mb-0 mt-1 text-[8px] text-[#8ca092]">Your readings appear here</p>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-2xl border border-[#eaf1eb] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <p className="m-0 text-[10px] font-bold text-[#315241]">Glucose trend</p>
            <span className="rounded-full bg-[#e8f4ea] px-2 py-1 text-[8px] font-semibold text-emerald-800">Trend chart preview</span>
          </div>
          <div className="relative grid h-[104px] place-items-center overflow-hidden rounded-xl bg-[#f8faf8]">
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none" viewBox="0 0 420 104">
              <path d="M4 20H416M4 52H416M4 84H416" stroke="#E2EEE5" strokeDasharray="4 5" />
              <path d="M8 70C42 70 50 42 82 48C113 54 124 69 158 58C192 47 199 31 230 37C260 43 273 66 306 56C341 45 354 32 412 40" stroke="#86A98C" strokeDasharray="5 7" strokeLinecap="round" strokeWidth="2" />
            </svg>
            <span className="relative rounded-full border border-[#e2eee5] bg-white/90 px-3 py-1.5 text-[9px] font-semibold text-[#71877a]">Your readings will appear here</span>
          </div>
          <div className="mt-2 flex justify-between text-[8px] font-medium text-[#8ca092]">
            <span>Date</span><span>Glucose readings</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {slots.map((slot) => (
            <span className="rounded-full border border-[#e2eee5] bg-white px-2.5 py-1 text-[8px] font-semibold text-[#55705f]" key={slot}>{slot}</span>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-4 right-4 flex items-center gap-2 rounded-xl border border-[#d7e8da] bg-white px-3 py-2 text-[9px] font-semibold text-emerald-800 shadow-lg">
        Personal data, your own account
      </div>
    </div>
  );
}
