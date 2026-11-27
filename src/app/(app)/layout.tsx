import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { getShellData } from "@/server/shell";
import { AppShell } from "@/components/features/shell/app-shell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const data = await getShellData();

  return (
    <Suspense fallback={null}>
      <AppShell data={data}>{children}</AppShell>
    </Suspense>
  );
}
