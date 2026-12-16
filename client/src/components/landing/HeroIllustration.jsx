import { Activity, CheckCircle2, Droplet, Smartphone } from "lucide-react";

export default function HeroIllustration() {
  return (
    <div aria-label="Illustrative glucose meter and smartphone interface" className="relative mx-auto aspect-[1.05/1] w-full max-w-[570px]" role="img">
      <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-gradient-to-br from-emerald-100 via-[#e5f1e7] to-[#e6f1e8] blur-2xl" />
      <div aria-hidden="true" className="absolute left-[12%] top-[15%] size-[72%] rounded-full border border-emerald-200/70" />
      <div aria-hidden="true" className="absolute left-[18%] top-[21%] size-[60%] rounded-full border border-dashed border-[#b8d2bd]" />

      <div className="absolute left-[35%] top-[7%] z-10 h-[84%] w-[47%] max-w-[250px] rounded-[38px] border-[7px] border-[#203b2c] bg-[#203b2c] p-[4px] shadow-[0_35px_80px_rgba(22,58,42,0.2)] [transform:rotate(5deg)]">
        <div className="relative h-full overflow-hidden rounded-[29px] bg-white px-4 pb-4 pt-7">
          <div className="absolute left-1/2 top-2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-[#203b2c]" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#163a2a]">
              <span className="grid size-5 place-items-center rounded-md bg-emerald-100 text-emerald-700"><Activity size={12} /></span>
              SweetyCare
            </div>
            <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
          </div>
          <p className="mb-1 mt-6 text-[9px] font-bold uppercase tracking-[0.13em] text-emerald-700">Product preview</p>
          <p className="m-0 text-[11px] font-semibold text-sweety-muted">Your glucose readings</p>
          <div className="mt-1 flex items-end gap-1">
            <span className="font-display text-[32px] font-extrabold leading-none tracking-tight text-[#163a2a]">—</span>
            <span className="mb-0.5 text-[9px] font-semibold text-sweety-subtle">mg/dL</span>
          </div>
          <div className="mt-4 rounded-xl bg-[#f0f7f1] p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[9px] font-bold text-sweety-forest">Glucose trend</span>
              <span className="rounded-full bg-white px-1.5 py-0.5 text-[8px] font-semibold text-emerald-700">Trend view</span>
            </div>
            <svg aria-hidden="true" className="h-[68px] w-full" fill="none" viewBox="0 0 180 68">
              <path d="M3 52H177M3 34H177M3 16H177" stroke="#DDEBE0" strokeDasharray="3 4" />
              <path d="M5 48C19 46 21 29 38 32C52 35 58 48 72 41C87 34 92 20 108 24C124 28 129 42 143 34C155 27 161 18 175 20" stroke="#4E9561" strokeDasharray="4 5" strokeLinecap="round" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="mt-3 space-y-2">
            {["Morning fasting", "After breakfast", "After lunch"].map((item, index) => (
              <div className="flex items-center justify-between rounded-lg border border-[#e7efe8] px-2.5 py-2" key={item}>
                <span className="text-[8px] font-medium text-sweety-muted">{item}</span>
                <span className={`size-1.5 rounded-full ${index === 0 ? "bg-emerald-500" : "bg-sweety-border"}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-[16%] left-[5%] z-20 w-[34%] max-w-[172px] rounded-[22px] border border-[#e2eee5] bg-white p-4 shadow-[0_20px_50px_rgba(22,58,42,0.15)] [transform:rotate(-5deg)]">
        <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-sweety-border" />
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold text-sweety-muted">GLUCOSE METER</span>
          <Droplet className="text-emerald-600" size={14} />
        </div>
        <div className="my-3 rounded-xl bg-[#f0f5eb] px-2 py-3 text-center shadow-inner">
          <span className="font-display text-[23px] font-extrabold tracking-tight text-[#315241]">—</span>
          <span className="ml-1 text-[8px] font-semibold text-sweety-muted">mg/dL</span>
        </div>
        <div className="mx-auto size-5 rounded-full border-[5px] border-sweety-soft bg-[#86a98c]" />
      </div>

      <div className="absolute right-[1%] top-[18%] z-20 w-[37%] max-w-[190px] rounded-2xl border border-white bg-white/95 p-3.5 shadow-[0_16px_44px_rgba(22,58,42,0.12)] backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Smartphone size={16} /></span>
          <span>
            <span className="block text-[8px] font-semibold text-sweety-subtle">TRACK YOUR WAY</span>
            <span className="block text-[10px] font-bold text-sweety-forest">At a glance</span>
          </span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold text-emerald-700">
          <CheckCircle2 size={12} /> Personal readings
        </div>
      </div>

      <div aria-hidden="true" className="absolute right-[9%] bottom-[14%] grid size-11 place-items-center rounded-2xl border border-white bg-white/90 text-emerald-600 shadow-lg [animation:float_5s_ease-in-out_infinite] motion-reduce:animate-none">
        <Activity size={20} />
      </div>
      <div aria-hidden="true" className="absolute left-[18%] top-[12%] size-3 rounded-full bg-[#86a98c] shadow-[0_0_0_8px_rgba(134,169,140,0.15)]" />
      <span className="absolute bottom-[3%] left-[37%] rounded-full border border-[#e2eee5] bg-white/90 px-3 py-1.5 text-[9px] font-bold text-sweety-muted shadow-sm">
        Interface preview — no sample readings
      </span>
    </div>
  );
}
