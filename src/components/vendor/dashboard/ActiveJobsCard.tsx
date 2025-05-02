import { StatCard } from '@/components/common/DashboardLayout/StatCard';

export function ActiveJobsCard({ count }: { count: number }) {
  return (
    <StatCard
      title="Active Jobs"
      value={count}
      description="Currently posted"
    />
  );
}