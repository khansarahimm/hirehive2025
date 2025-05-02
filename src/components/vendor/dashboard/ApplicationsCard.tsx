import { StatCard } from '@/components/common/DashboardLayout/StatCard';

export function ApplicationsCard({ count }: { count: number }) {
  return (
    <StatCard
      title="Total Applications"
      value={count}
      description="Across all jobs"
    />
  );
}