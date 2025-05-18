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
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
          <div className="animate-pulse space-y-4">
            <div className="h-24 bg-gray-100 rounded"></div>
            <div className="h-24 bg-gray-100 rounded"></div>
            <div className="h-24 bg-gray-100 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">You haven't saved any jobs yet</p>
            <Link
              href="/jobs"
              className="inline-block px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-md"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Saved Jobs</h1>
        <div className="space-y-4">
          {savedJobs.map((savedJob) => (
            <div
              key={savedJob.saved_job_id}
              className="bg-white border border-gray-100 rounded-2xl p-4 shadow hover:shadow-lg transition-all"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    href={`/jobs/${savedJob.jobpostings.job_id}`}
                    className="block"
                  >
                    <h2 className="text-lg font-semibold text-gray-900 mb-1">
                      {savedJob.jobpostings.title}
                    </h2>
                    <p className="text-sm text-gray-600 mb-2">
                      {savedJob.jobpostings.users.vendorprofile.company_name}
                    </p>
                  </Link>
                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                    <div className="flex items-center">
                      <FiMapPin className="w-4 h-4 mr-1 text-blue-600" />
                      <span>{savedJob.jobpostings.location}</span>
                    </div>
                    <div className="flex items-center">
                      <FiDollarSign className="w-4 h-4 mr-1 text-blue-500" />
                      <span>
                        ${savedJob.jobpostings.salary_min.toLocaleString()} - $
                        {savedJob.jobpostings.salary_max.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiBriefcase className="w-4 h-4 mr-1 text-blue-600" />
                      <span>{savedJob.jobpostings.job_type}</span>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="w-4 h-4 mr-1 text-gray-400" />
                      <span>Expires {formatDate(savedJob.jobpostings.expiry_date)}</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-400">
                    Saved {formatDistanceToNow(new Date(savedJob.saved_date))} ago
                  </div>
                </div>
                <div className="flex items-start space-x-2">
                  {savedJob.jobpostings.jobcategories && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {savedJob.jobpostings.jobcategories.name}
                    </span>
                  )}
                  <button
                    onClick={() => handleUnsave(savedJob.jobpostings.job_id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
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
