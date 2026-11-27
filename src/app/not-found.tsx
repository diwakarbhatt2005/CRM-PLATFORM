import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="mono-label text-faint">404</p>
      <h1 className="mt-2 font-heading text-[30px] font-light text-ink">Page not found</h1>
      <p className="mt-1.5 max-w-sm text-[13px] text-muted-foreground">
        That record may have been deleted, or the link is wrong.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex h-10 items-center rounded-[11px] bg-ink px-4 text-sm font-medium text-[color:var(--color-background)]"
      >
        Back to Home
      </Link>
    </div>
  );
}
