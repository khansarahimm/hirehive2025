'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiTrash2, FiClock } from 'react-icons/fi';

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-semibold text-[#0d1117] mb-6">Saved Jobs</h1>
          <div className="animate-pulse space-y-4">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-semibold text-[#0d1117] mb-6">Saved Jobs</h1>
          <p className="text-[#6e7681]">{error}</p>
        </div>
      </div>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-semibold text-[#0d1117] mb-6">Saved Jobs</h1>
          <div className="text-center py-12">
            <p className="text-[#6e7681] mb-4">You haven't saved any jobs yet</p>
            <Link
              href="/jobs"
              className="inline-block px-4 py-2 bg-[#1f6feb] text-white rounded-md hover:bg-[#1f6feb]/90"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold text-[#0d1117] mb-6">Saved Jobs</h1>
        <div className="space-y-4">
          {savedJobs.map((savedJob) => (
            <div
              key={savedJob.saved_job_id}
              className="border border-[#d0d7de] rounded-md p-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    href={`/jobs/${savedJob.jobpostings.job_id}`}
                    className="block"
                  >
                    <h2 className="text-lg font-medium text-[#0d1117] mb-1">
                      {savedJob.jobpostings.title}
                    </h2>
                    <p className="text-sm text-[#6e7681] mb-2">
                      {savedJob.jobpostings.users.vendorprofile.company_name}
                    </p>
                  </Link>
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
                </div>
                <div className="flex items-start space-x-2">
                  {savedJob.jobpostings.jobcategories && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ddf4ff] text-[#0969da]">
                      {savedJob.jobpostings.jobcategories.name}
                    </span>
                  )}
                  <button
                    onClick={() => handleUnsave(savedJob.jobpostings.job_id)}
                    className="p-2 text-[#6e7681] hover:text-[#cf222e] transition-colors"
                    title="Remove from saved jobs"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
