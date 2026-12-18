import { Activity } from "lucide-react";

export default function Brand({ onClick, light = false }) {
  return (
    <a
      aria-label="SweetyCare home"
      className={`inline-flex shrink-0 items-center gap-2.5 font-display text-lg font-extrabold tracking-tight ${
        light ? "text-white" : "text-sweety-forest"
      }`}
      href="#hero"
      onClick={onClick}
    >
      <span
        className={`relative grid size-10 place-items-center rounded-[14px] ${
          light
            ? "border border-white/20 bg-white/10 text-white"
            : "bg-sweety-primary text-white shadow-sm shadow-[#0f5c45]/20"
        }`}
      >
        <Activity size={20} strokeWidth={2.4} />
        <span
          className={`absolute -right-1 -top-1 size-2.5 rounded-full bg-sweety-accent ring-2 ${
            light ? "ring-[#0f5c45]" : "ring-white"
          }`}
        />
      </span>
      <span>
        Sweety
        <span className={`font-semibold ${light ? "text-[#ffd1a3]" : "text-sweety-primary"}`}>
          Care
        </span>
      </span>
    </a>
  );
}
