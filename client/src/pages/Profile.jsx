import { Mail, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext.js";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">Account</p>
        <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">Your profile</h1>
        <p className="m-0 text-sm text-sweety-muted">Your account information from SweetyCare.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-sweety-border bg-white shadow-[0_3px_14px_rgba(22,58,42,0.04)]">
        <div className="bg-gradient-to-r from-[#e7f4e9] to-[#eef6ef] px-6 py-8 sm:px-8">
          <span className="grid size-16 place-items-center rounded-2xl bg-white text-sweety-primary shadow-sm">
            <UserRound size={30} />
          </span>
          <h2 className="mb-1 mt-4 font-display text-xl font-extrabold text-sweety-forest">{user?.name}</h2>
          <p className="m-0 text-sm text-sweety-muted">SweetyCare member</p>
        </div>
        <div className="space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3 rounded-xl bg-sweety-background p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-sweety-mint text-sweety-primary"><UserRound size={17} /></span>
            <div>
              <p className="m-0 text-[10px] font-semibold uppercase tracking-wide text-sweety-subtle">Name</p>
              <p className="mb-0 mt-0.5 text-sm font-semibold text-sweety-forest">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-sweety-background p-4">
            <span className="grid size-9 place-items-center rounded-xl bg-sweety-soft text-sweety-deep"><Mail size={17} /></span>
            <div>
              <p className="m-0 text-[10px] font-semibold uppercase tracking-wide text-sweety-subtle">Registered email</p>
              <p className="mb-0 mt-0.5 break-all text-sm font-semibold text-sweety-forest">{user?.email}</p>
            </div>
          </div>
          <Link className="inline-flex min-h-10 items-center text-xs font-bold text-sweety-primary transition hover:text-sweety-deep" to="/settings">
            View account settings
          </Link>
        </div>
      </section>
    </div>
  );
}
