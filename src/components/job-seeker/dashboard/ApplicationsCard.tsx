import { useEffect, useState } from 'react';
import { StatCard } from '@/components/common/DashboardLayout/StatCard';

export function ApplicationsCard() {
  const [count, setCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplicationsCount = async () => {
      try {
        const response = await fetch('/api/job-seeker/applications/count', {
          credentials: 'include',
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch applications count');
        }
        
        const data = await response.json();
        setCount(data.count);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplicationsCount();
  }, []);

  return (
    <StatCard
      title="Applications"
      value={isLoading ? '...' : error ? 'Error' : count}
      description="Total applications"
    />
  );
} 