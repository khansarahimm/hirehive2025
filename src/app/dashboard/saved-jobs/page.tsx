'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiTrash2, FiClock } from 'react-icons/fi';
import { DashboardLayout } from '@/components/common/DashboardLayout/DashboardLayout';
import { JobCard } from '@/components/job-seeker/JobCard';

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
        logo: string | null;
      };
    };
    status?: string;
  };
}

export default function SavedJobsPage() {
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

  const handleUnsave = async (jobId: number) => {
    try {
      const response = await fetch(`/api/job-seeker/jobs/${jobId}/save`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to unsave job');
      }

      setSavedJobs(prev => prev.filter(job => job.jobpostings.job_id !== jobId));
    } catch (err) {
      console.error('Error unsaving job:', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full py-8 px-0">
        <div className="mb-8 px-6">
          <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
          <p className="mt-2 text-sm text-gray-600">
            Your saved job listings
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4 px-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-100 rounded-2xl border border-gray-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 px-6">
            <p className="text-red-600">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
            >
              Try again
            </button>
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="text-center py-12 px-6">
            <p className="text-gray-400">You haven't saved any jobs yet</p>
            <Link 
              href="/jobs" 
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
            >
              Browse available jobs →
            </Link>
          </div>
        ) : (
          <div className="space-y-4 px-6">
            {savedJobs.map((savedJob) => {
              const job = {
                ...savedJob.jobpostings,
                status: savedJob.jobpostings.status || 'active',
                jobcategories: savedJob.jobpostings.jobcategories || null,
                users: {
                  vendorprofile: {
                    company_name: savedJob.jobpostings.users.vendorprofile.company_name,
                    logo: savedJob.jobpostings.users.vendorprofile.logo || null,
                  },
                },
                posted_date: savedJob.jobpostings.posted_date ? new Date(savedJob.jobpostings.posted_date) : new Date(savedJob.saved_date),
                expiry_date: savedJob.jobpostings.expiry_date ? new Date(savedJob.jobpostings.expiry_date) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
              };
              return <JobCard key={savedJob.saved_job_id} job={job} />;
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
