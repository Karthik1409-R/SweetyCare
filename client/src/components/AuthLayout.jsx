import { Activity, ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthLayout({
  children,
  description,
  footer,
  eyebrow,
  title,
}) {
  return (
    <main className="relative min-h-screen bg-[radial-gradient(circle_at_8%_12%,rgba(220,252,231,0.55),transparent_30%),#f8faf8] px-0 py-0 text-sweety-forest sm:px-6 sm:py-8">
      <section className="mx-auto grid min-h-screen w-full max-w-[1110px] grid-cols-1 overflow-hidden bg-white shadow-[0_28px_80px_rgba(22,58,42,0.1)] lg:min-h-[min(760px,calc(100vh-64px))] lg:grid-cols-[minmax(340px,0.92fr)_minmax(440px,1.08fr)] lg:rounded-[26px] lg:border lg:border-sweety-border">
        <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#126b33] via-[#15803d] to-[#245d38] px-11 py-10 text-white lg:flex">
          <div className="pointer-events-none absolute -right-[120px] top-[20%] size-[300px] rounded-full border border-white/10 shadow-[0_0_0_28px_rgba(255,255,255,0.025),0_0_0_64px_rgba(255,255,255,0.02)]" />
          <div className="pointer-events-none absolute -bottom-[180px] right-[20%] size-[310px] rounded-full border border-white/10 bg-emerald-100/10" />

          <Link className="relative z-10 inline-flex w-fit items-center gap-3 font-display text-[19px] font-extrabold tracking-[-0.8px] text-white no-underline" to="/" aria-label="Sweety home">
            <span className="grid size-[38px] place-items-center rounded-[13px] border border-white/25 bg-white/10 text-[#dcfce7]">
              <Activity size={21} strokeWidth={2.4} />
            </span>
            <span>Sweety<span className="font-medium opacity-80">Care</span></span>
          </Link>

          <div className="relative z-10 my-12 max-w-[390px]">
            <span className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[1.25px] text-emerald-50/85">
              <span className="size-[7px] rounded-full bg-[#dcfce7] shadow-[0_0_0_4px_rgba(220,252,231,0.14)]" />
              A clearer picture of your health
            </span>
            <h2 className="mb-4 mt-5 font-display text-[clamp(38px,4.7vw,55px)] font-bold leading-[1.08] tracking-[-2.6px]">
              Small steps.<br />Stronger days.
            </h2>
            <p className="m-0 max-w-[335px] text-sm leading-[1.8] text-emerald-50/80">
              Keep your glucose journey organized with a private space made
              for your everyday wellbeing.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <span className="grid size-[37px] shrink-0 place-items-center rounded-xl bg-white/10 text-[#dcfce7]">
              <ShieldCheck size={18} />
            </span>
            <span>
              <strong className="mb-1 block text-xs">Your health, protected</strong>
              <small className="block text-[10px] text-white/75">
                Private by design. Only you can access your account.
              </small>
            </span>
            <ArrowUpRight size={17} className="ml-auto shrink-0 text-white/75" />
          </div>
        </aside>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-[clamp(36px,6vw,78px)]">
          <div className="w-full max-w-[398px]">
            <div className="mb-8 inline-flex items-center gap-2.5 font-display text-[17px] font-extrabold lg:hidden">
              <span className="grid size-[38px] place-items-center rounded-[13px] border border-[#cce4d1] bg-sweety-mint text-sweety-primary">
                <Activity size={20} />
              </span>
              <span>Sweety<span className="font-medium text-sweety-muted">Care</span></span>
            </div>
            <Link
              className="mb-6 inline-flex min-h-9 items-center gap-2 rounded-lg px-2 py-1 text-[13px] font-semibold text-sweety-primary transition hover:bg-sweety-mint hover:text-sweety-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sweety-primary"
              to="/"
            >
              <ArrowLeft aria-hidden="true" size={16} />
              Back to Home
            </Link>
            <div className="mb-7">
              <span className="text-[11px] font-bold uppercase tracking-[1.2px] text-sweety-primary">
                {eyebrow}
              </span>
              <h1 className="mb-2 mt-3 font-display text-[clamp(30px,3.2vw,38px)] font-extrabold leading-[1.16] tracking-[-1.6px] text-sweety-forest">
                {title}
              </h1>
              <p className="m-0 text-[13px] leading-[1.65] text-sweety-muted">{description}</p>
            </div>
            {children}
            <div className="mt-5 text-center text-xs text-sweety-muted [&_a]:ml-1 [&_a]:font-bold [&_a]:text-sweety-primary [&_a]:no-underline hover:[&_a]:underline">
              {footer}
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-[10px] text-sweety-subtle">
              <ShieldCheck size={15} />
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
