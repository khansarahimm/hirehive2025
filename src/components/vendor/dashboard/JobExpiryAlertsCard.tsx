import { StatCard } from "@/components/common/DashboardLayout/StatCard";

export function JobExpiryAlertsCard({ count }: { count: number }) {
  return (
    <StatCard
      title="Jobs Expiring Soon"
      value={count}
      description="Expiring in next 7 days"
    />
  );
}
