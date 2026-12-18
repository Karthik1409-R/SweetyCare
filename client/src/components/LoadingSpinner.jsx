export default function LoadingSpinner({ label = "Loading your account..." }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-sm text-sweety-muted" role="status" aria-live="polite">
      <span className="size-8 animate-spin rounded-full border-[3px] border-sweety-mint border-t-sweety-primary border-r-sweety-accent" aria-hidden="true" />
      <span className="font-medium text-sweety-forest">{label}</span>
    </main>
  );
}
