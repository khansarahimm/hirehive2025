'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiClock } from 'react-icons/fi';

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
      };
    };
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
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Saved Jobs</h2>
        <div className="animate-pulse space-y-4">
          <div className="h-20 bg-gray-200 rounded"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Saved Jobs</h2>
        <p className="text-[#6e7681]">{error}</p>
      </div>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Saved Jobs</h2>
        <p className="text-[#6e7681]">No saved jobs yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-[#0d1117]">Saved Jobs</h2>
        <Link
          href="/saved-jobs"
          className="text-sm text-[#0969da] hover:text-[#0969da]/80"
        >
          View All
        </Link>
      </div>
      <div className="space-y-4">
        {savedJobs.slice(0, 3).map((savedJob) => (
          <Link
            key={savedJob.saved_job_id}
            href={`/jobs/${savedJob.jobpostings.job_id}`}
            className="block p-4 border border-[#d0d7de] rounded-md hover:border-[#0969da] transition-colors"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-medium text-[#0d1117] mb-1">
                  {savedJob.jobpostings.title}
                </h3>
                <p className="text-sm text-[#6e7681] mb-2">
                  {savedJob.jobpostings.users.vendorprofile.company_name}
                </p>
              </div>
              {savedJob.jobpostings.jobcategories && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ddf4ff] text-[#0969da]">
                  {savedJob.jobpostings.jobcategories.name}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-[#6e7681]">
              <div className="flex items-center">
                <FiMapPin className="w-4 h-4 mr-1" />
                <span>{savedJob.jobpostings.location}</span>
              </div>
              <div className="flex items-center">
                <FiDollarSign className="w-4 h-4 mr-1" />
                <span>
                  ${savedJob.jobpostings.salary_min.toLocaleString()} - $
                  {savedJob.jobpostings.salary_max.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center">
                <FiBriefcase className="w-4 h-4 mr-1" />
                <span>{savedJob.jobpostings.job_type}</span>
              </div>
              <div className="flex items-center">
                <FiClock className="w-4 h-4 mr-1" />
                <span>Expires {formatDate(savedJob.jobpostings.expiry_date)}</span>
              </div>
            </div>
            <div className="mt-2 text-xs text-[#6e7681]">
              Saved {formatDistanceToNow(new Date(savedJob.saved_date))} ago
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
} 