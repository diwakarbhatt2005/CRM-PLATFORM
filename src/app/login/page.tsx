import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-surface px-5 py-10">
      <div className="pointer-events-none absolute inset-0 card-texture opacity-70" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-[0.10] blur-3xl"
        style={{ background: "radial-gradient(closest-side, #02856e, transparent)" }}
        aria-hidden
      />

      <div className="relative w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/brand/Crescent_Gear_and_Sparkle_Logo-removebg-preview.svg"
            alt="TCG Digital"
            width={56}
            height={56}
            className="size-14"
            priority
            unoptimized
          />
          <p className="mt-3 font-heading text-[18px] tracking-[-0.03em] text-ink">TCG Digital</p>
        </div>

        <div className="rounded-[20px] border border-border bg-background p-7 shadow-[0_20px_60px_-32px_rgba(29,35,101,0.28)] sm:p-8">
          <div className="text-center">
            <p className="mono-label text-accent">Sales workspace</p>
            <h1 className="mt-2 font-heading text-[28px] font-light leading-tight tracking-[-0.04em] text-ink">
              Sign in
            </h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Clients, conversations and the deal that&apos;s open.
            </p>
          </div>

          <LoginForm />

          <div className="mt-7 rounded-[12px] border border-border bg-surface p-3.5">
            <p className="mono-label text-faint">Demo · password123</p>
            <ul className="mt-2 space-y-1.5 text-[12.5px] text-muted-foreground">
              <li className="flex justify-between gap-3"><span>Salesperson</span><span className="nums text-foreground">sales@tcgdigital.com</span></li>
              <li className="flex justify-between gap-3"><span>Manager</span><span className="nums text-foreground">manager@tcgdigital.com</span></li>
              <li className="flex justify-between gap-3"><span>Admin</span><span className="nums text-foreground">admin@tcgdigital.com</span></li>
            </ul>
          </div>
        </div>

        <p className="mt-6 text-center text-[11.5px] text-faint">
          © {new Date().getFullYear()} TCG Digital · Internal use only
        </p>
      </div>
    </main>
  );
}
