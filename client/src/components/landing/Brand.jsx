import { Activity } from "lucide-react";

export default function Brand({ onClick, light = false }) {
  return (
    <a
      aria-label="SweetyCare home"
      className={`inline-flex shrink-0 items-center gap-2.5 font-display text-lg font-extrabold tracking-tight ${
        light ? "text-white" : "text-[#163a2a]"
      }`}
      href="#hero"
      onClick={onClick}
    >
      <span className={`grid size-10 place-items-center rounded-[14px] ${light ? "bg-white/10 text-emerald-100" : "bg-emerald-100 text-emerald-700"}`}>
        <Activity size={21} strokeWidth={2.4} />
      </span>
      <span>Sweety<span className={`font-semibold ${light ? "text-emerald-100/80" : "text-emerald-700"}`}>Care</span></span>
    </a>
  );
}
