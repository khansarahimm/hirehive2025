'use client';

import { useEffect, useState } from 'react';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiCalendar, FiClock, FiBriefcase } from 'react-icons/fi';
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
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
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

  const handleApplySuccess = () => {
    setStatus(prev => ({ ...prev, hasApplied: true }));
    toast.success('Application submitted successfully!');
  };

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
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-[#0d1117] mb-4">Error</h1>
            <p className="text-[#6e7681]">{error || 'Job not found'}</p>
            <button
              onClick={() => router.back()}
              className="mt-4 px-4 py-2 bg-[#1f6feb] text-white rounded-md hover:bg-[#1f6feb]/90"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-[#0d1117] mb-2">{job.title}</h1>
              <p className="text-lg text-[#6e7681]">{job.users.vendorprofile.company_name}</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={handleSave}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  status.isSaved
                    ? 'bg-[#ddf4ff] text-[#0969da] hover:bg-[#b6e3ff]'
                    : 'bg-white border border-[#d0d7de] text-[#0d1117] hover:bg-[#f6f8fa]'
                }`}
              >
                {status.isSaved ? 'Saved' : 'Save for Later'}
              </button>
              <button
                onClick={() => setIsApplyModalOpen(true)}
                disabled={status.hasApplied || isJobClosed(job)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  status.hasApplied
                    ? 'bg-[#238636] text-white cursor-not-allowed'
                    : isJobClosed(job)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#1f6feb] text-white hover:bg-[#1f6feb]/90'
                }`}
              >
                {status.hasApplied
                  ? 'Applied ✓'
                  : isJobClosed(job)
                  ? 'Job Closed'
                  : 'Apply Now'}
              </button>
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="flex items-center text-[#6e7681]">
            <FiMapPin className="w-5 h-5 mr-2" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center text-[#6e7681]">
            <FiDollarSign className="w-5 h-5 mr-2" />
            <span>${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}</span>
          </div>
          <div className="flex items-center text-[#6e7681]">
            <FiBriefcase className="w-5 h-5 mr-2" />
            <span>{job.job_type}</span>
          </div>
          <div className="flex items-center text-[#6e7681]">
            <FiCalendar className="w-5 h-5 mr-2" />
            <span>Posted {formatDistanceToNow(new Date(job.posted_date))}</span>
          </div>
          <div className="flex items-center text-[#6e7681]">
            <FiClock className="w-5 h-5 mr-2" />
            <span>Expires {formatDate(job.expiry_date)}</span>
          </div>
          {job.jobcategories && (
            <div className="flex items-center">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ddf4ff] text-[#0969da]">
                {job.jobcategories.name}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="prose max-w-none mb-8">
          <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Description</h2>
          <div className="text-[#0d1117] whitespace-pre-wrap">{job.description}</div>
        </div>

        {/* Requirements */}
        {job.requirements && (
          <div className="prose max-w-none mb-8">
            <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Requirements</h2>
            <div className="text-[#0d1117] whitespace-pre-wrap">{job.requirements}</div>
          </div>
        )}

        {/* Who Should Apply */}
        {job.who_should_apply && (
          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-[#0d1117] mb-4">Who Should Apply</h2>
            <div className="text-[#0d1117] whitespace-pre-wrap">{job.who_should_apply}</div>
          </div>
        )}
      </div>

      <ApplyJobModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        jobId={job.job_id}
        jobTitle={job.title}
        companyName={job.users.vendorprofile.company_name}
        onSuccess={handleApplySuccess}
      />
    </div>
  );
} 