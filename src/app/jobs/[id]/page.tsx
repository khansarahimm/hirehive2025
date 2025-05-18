'use client';

import { useEffect, useState } from 'react';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiCalendar, FiClock, FiBriefcase, FiBookmark } from 'react-icons/fi';
import { ApplyJobModal } from '@/components/job-seeker/ApplyJobModal';
import { toast } from 'react-hot-toast';
import { isJobClosed } from '@/utils/jobUtils';

interface JobDetails {
  job_id: number;
  title: string;
  description: string;
  requirements: string | null;
  who_should_apply: string | null;
  location: string;
  job_type: string;
  salary_min: number;
  salary_max: number;
  expiry_date: Date;
  posted_date: Date;
  status: string;
  jobcategories: {
    name: string;
  } | null;
  users: {
    vendorprofile: {
      company_name: string;
      logo: string | null;
    };
  };
  _count?: {
    jobapplications: number;
  };
}

interface JobStatus {
  hasApplied: boolean;
  isSaved: boolean;
}

export default function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [job, setJob] = useState<JobDetails | null>(null);
  const [status, setStatus] = useState<JobStatus>({ hasApplied: false, isSaved: false });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const resolvedParams = use(params);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await fetch(`/api/jobs/${resolvedParams.id}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch job details');
        }
        const data = await response.json();
        setJob(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchJobStatus = async () => {
      try {
        const response = await fetch(`/api/job-seeker/jobs/${resolvedParams.id}/status`, {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setStatus(data);
        }
      } catch (err) {
        console.error('Error fetching job status:', err);
      }
    };

    if (resolvedParams.id) {
      fetchJobDetails();
      fetchJobStatus();
    }
  }, [resolvedParams.id]);

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/job-seeker/jobs/${resolvedParams.id}/save`, {
        method: status.isSaved ? 'DELETE' : 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save job');
      }

      setStatus(prev => ({ ...prev, isSaved: !prev.isSaved }));
    } catch (err) {
      console.error('Error saving job:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">{error || 'Job not found'}</p>
          <button
            onClick={() => router.push('/jobs')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex items-center space-x-4 text-gray-600">
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  {job.users.vendorprofile.company_name}
                </span>
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </span>
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {job.job_type}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {!status.hasApplied ? (
                <button
                  onClick={() => router.push(`/jobs/${job.job_id}/apply`)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium shadow-sm"
                >
                  Apply Now
                </button>
              ) : (
                <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-medium">
                  Applied
                </span>
              )}
              <button
                onClick={handleSave}
                className={`p-3 rounded-xl border transition-colors ${
                  status.isSaved
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'border-gray-200 text-gray-400 hover:border-blue-200 hover:text-blue-600'
                }`}
              >
                <svg className="w-6 h-6" fill={status.isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
            <div className="text-gray-700 whitespace-pre-wrap">{job.description}</div>
          </div>

          {job.requirements && (
            <div className="prose max-w-none mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Requirements</h2>
              <div className="text-gray-700 whitespace-pre-wrap">{job.requirements}</div>
            </div>
          )}

          {job.who_should_apply && (
            <div className="prose max-w-none mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Who Should Apply</h2>
              <div className="text-gray-700 whitespace-pre-wrap">{job.who_should_apply}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 