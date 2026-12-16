export default function LoadingSpinner({ label = "Loading your account..." }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-sweety-background text-sm text-sweety-muted" role="status" aria-live="polite">
      <span className="size-7 animate-spin rounded-full border-2 border-sweety-primary/20 border-t-sweety-primary" aria-hidden="true" />
      <span>{label}</span>
    </main>
  );
}
