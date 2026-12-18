import { Activity, ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";

export default function AuthLayout({
  children,
  description,
  footer,
  eyebrow,
  title,
}) {
  return (
    <main className="theme-auth-background relative min-h-screen px-0 py-0 text-sweety-forest sm:px-6 sm:py-8">
      <ThemeToggle className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6" />
      <section className="mx-auto grid min-h-screen w-full max-w-[1110px] grid-cols-1 overflow-hidden bg-white shadow-[0_24px_72px_rgba(15,92,69,0.1)] lg:min-h-[min(760px,calc(100vh-64px))] lg:grid-cols-[minmax(340px,0.92fr)_minmax(440px,1.08fr)] lg:rounded-[26px] lg:border lg:border-sweety-border">
        <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0b4634] via-[#0f5c45] to-[#157256] px-11 py-10 text-white lg:flex">
          <div className="pointer-events-none absolute -right-[120px] top-[20%] size-[300px] rounded-full border border-white/10 shadow-[0_0_0_28px_rgba(255,255,255,0.025),0_0_0_64px_rgba(255,255,255,0.02)]" />
          <div className="pointer-events-none absolute -bottom-[170px] right-[18%] size-[300px] rounded-full border border-sweety-accent/25 bg-sweety-accent/10 blur-xl" />

          <Link className="relative z-10 inline-flex w-fit items-center gap-3 font-display text-[19px] font-extrabold tracking-[-0.8px] text-white no-underline" to="/" aria-label="SweetyCare home">
            <span className="relative grid size-[38px] place-items-center rounded-[13px] border border-white/25 bg-white/10 text-white">
              <Activity size={21} strokeWidth={2.4} />
              <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-sweety-accent ring-2 ring-[#0f5c45]" />
            </span>
            <span>Sweety<span className="font-semibold text-[#ffd1a3]">Care</span></span>
          </Link>

          <div className="relative z-10 my-12 max-w-[390px]">
            <span className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[1.25px] text-white/85">
              <span className="size-[7px] rounded-full bg-sweety-accent shadow-[0_0_0_4px_rgba(242,140,40,0.25)]" />
              A clearer picture of your health
            </span>
            <h2 className="mb-4 mt-5 font-display text-[clamp(38px,4.7vw,55px)] font-bold leading-[1.08] tracking-[-2.6px]">
              Small steps.<br />Stronger days.
            </h2>
            <p className="m-0 max-w-[335px] text-sm leading-[1.8] text-white/80">
              Keep your glucose journey organized with a private space made
              for your everyday wellbeing.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <span className="grid size-[37px] shrink-0 place-items-center rounded-xl bg-sweety-accent/20 text-[#ffd1a3]">
              <ShieldCheck size={18} />
            </span>
            <span>
              <strong className="mb-1 block text-xs">Your health, protected</strong>
              <small className="block text-[10px] text-white/75">
                Private by design. Only you can access your account.
              </small>
            </span>
            <ArrowUpRight size={17} className="ml-auto shrink-0 text-[#ffd1a3]" />
          </div>
        </aside>

        <section className="flex items-center justify-center bg-white px-6 py-10 sm:px-12 lg:px-[clamp(36px,6vw,78px)]">
          <div className="w-full max-w-[398px]">
            <div className="mb-8 inline-flex items-center gap-2.5 font-display text-[17px] font-extrabold lg:hidden">
              <span className="relative grid size-[38px] place-items-center rounded-[13px] bg-sweety-primary text-white shadow-sm">
                <Activity size={20} />
                <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-sweety-accent ring-2 ring-white" />
              </span>
              <span>Sweety<span className="font-semibold text-sweety-primary">Care</span></span>
            </div>
            <Link
              className="mb-6 inline-flex min-h-9 items-center gap-2 rounded-lg px-2 py-1 text-[13px] font-semibold text-sweety-primary transition hover:bg-sweety-mint hover:text-sweety-deep"
              to="/"
            >
              <ArrowLeft aria-hidden="true" size={16} />
              Back to Home
            </Link>
            <div className="mb-7">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[1.2px] text-sweety-accent">
                <span className="size-1.5 rounded-full bg-sweety-accent" />
                {eyebrow}
              </span>
              <h1 className="mb-2 mt-3 font-display text-[clamp(30px,3.2vw,38px)] font-extrabold leading-[1.16] tracking-[-1.6px] text-sweety-forest">
                {title}
              </h1>
              <p className="m-0 text-[13px] leading-[1.65] text-sweety-muted">{description}</p>
            </div>
            {children}
            <div className="mt-5 text-center text-xs text-sweety-muted [&_a]:ml-1 [&_a]:font-bold [&_a]:text-sweety-primary [&_a]:no-underline hover:[&_a]:text-sweety-accent hover:[&_a]:underline">
              {footer}
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-[10px] text-sweety-subtle">
              <ShieldCheck className="text-sweety-primary" size={15} />
              Your information is encrypted and kept private.
            </p>
          </div>
        </section>
      </section>
      <p className="mx-auto mt-4 text-center text-[10px] text-sweety-subtle">
        © {new Date().getFullYear()} SweetyCare
      </p>
    </main>
  );
}
