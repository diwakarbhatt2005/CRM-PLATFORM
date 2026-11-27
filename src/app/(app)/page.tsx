import { auth } from "@/auth";
import { getDashboardData } from "@/server/dashboard";
import type { Role } from "@/lib/constants";
import { DashboardHeader } from "@/components/features/dashboard/dashboard-header";
import { KpiCards } from "@/components/features/dashboard/kpi-cards";
import { ActivityTraffic } from "@/components/features/dashboard/activity-traffic";
import { PipelineDonut } from "@/components/features/dashboard/pipeline-donut";
import { NeedsAttention } from "@/components/features/dashboard/needs-attention";
import { RecentDeals } from "@/components/features/dashboard/recent-deals";

export const metadata = { title: "Dashboard" };

export default async function HomePage() {
  const [session, data] = await Promise.all([auth(), getDashboardData()]);

  return (
    <div className="min-h-dvh bg-surface pb-10">
      <DashboardHeader
        user={{
          name: session?.user?.name ?? "User",
          role: (session?.user?.role ?? "SALESPERSON") as Role,
          title: session?.user?.title ?? null,
        }}
      />

      <div className="space-y-4 px-4 py-5 sm:px-6 lg:px-8">
        <KpiCards kpis={data.kpis} />

        <div className="grid gap-4 lg:grid-cols-3">
          <ActivityTraffic data={data.activitySeries} className="lg:col-span-2" />
          <PipelineDonut data={data.pipelineByIndustry} total={data.kpis.pipelineValue} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <NeedsAttention items={data.attention} />
          <RecentDeals deals={data.recentDeals} className="lg:col-span-2" />
        </div>
      </div>
    </div>
  );
}
