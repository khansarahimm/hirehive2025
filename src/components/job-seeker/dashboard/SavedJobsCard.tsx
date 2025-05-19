'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiClock } from 'react-icons/fi';
import { JobCard } from '../JobCard';

interface SavedJob {
  saved_job_id: number;
  saved_date: Date;
  jobpostings: {
    job_id: number;
    title: string;
    location: string;
    job_type: string;
    salary_min: number;
    salary_max: number;
    posted_date: Date;
    expiry_date: Date;
    jobcategories: {
      name: string;
    } | null;
    users: {
      vendorprofile: {
        company_name: string;
        logo?: string;
      };
    };
    status?: string;
  };
}

export function SavedJobsCard() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const response = await fetch('/api/job-seeker/saved-jobs', {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error('Failed to fetch saved jobs');
        }
        const data = await response.json();
        setSavedJobs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSavedJobs();
  }, []);

  if (isLoading) {
    return (
      <div className="text-gray-400 w-full">Loading...</div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 w-full">{error}</div>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <div className="text-gray-400 w-full">No saved jobs yet</div>
    );
  }

  return (
    <section className="w-full mt-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-7 bg-blue-600 rounded-full" />
        <h2 className="text-xl font-bold text-gray-900 tracking-tight">Saved Jobs</h2>
        <Link
          href="/saved-jobs"
          className="ml-auto text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          View All
        </Link>
      </div>
      <div className="space-y-4 w-full">
        {savedJobs.slice(0, 3).map((savedJob) => {
          const jp = savedJob.jobpostings;
          const job = {
            ...jp,
            status: jp.status || 'active',
            jobcategories: jp.jobcategories || null,
            users: {
              vendorprofile: {
                company_name: jp.users.vendorprofile.company_name,
                logo: jp.users.vendorprofile.logo || null,
              },
            },
            posted_date: jp.posted_date || new Date(),
            expiry_date: jp.expiry_date || new Date(),
          };
          return <JobCard key={savedJob.saved_job_id} job={job} />;
        })}
      </div>
    </section>
  );
} 