'use client';

import { useEffect, useState } from 'react';
import { use } from 'react';
import { DashboardLayout } from '@/components/common/DashboardLayout/DashboardLayout';
import { FiArrowLeft, FiMapPin, FiDollarSign, FiBriefcase, FiCalendar, FiFileText, FiLinkedin, FiUser, FiMail, FiEye, FiEyeOff } from 'react-icons/fi';
import Link from 'next/link';
import { ErrorBoundary } from 'react-error-boundary';
import { formatDistanceToNow } from '@/utils/dateUtils';

interface Application {
  application_id: number;
  job_id: number;
  job_seeker_id: number;
  application_date: string;
  status: 'pending' | 'accepted' | 'rejected';
  cover_letter: string | null;
  linkedin_url: string | null;
  resume_path: string | null;
  viewed_by_recruiter: boolean;
  viewed_at: string | null;
  users: {
    name: string;
    email: string;
  };
  jobpostings: {
    title: string;
    description: string;
    requirements: string | null;
    location: string;
    salary_min: number;
    salary_max: number;
    job_type: string;
    users: {
      vendorprofile: {
        company_name: string;
      };
    };
  };
}

interface PageProps {
  params: Promise<{ id: string }>;
}

function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <DashboardLayout>
      <div className="w-full px-4 sm:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <Link
            href="/dashboard/applications"
            className="inline-flex items-center text-blue-600 hover:text-blue-800"
          >
            <FiArrowLeft className="mr-2" />
            Back to Applications
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ApplicationContent({ id }: { id: string }) {
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResumePreviewOpen, setIsResumePreviewOpen] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await fetch(`/api/job-seeker/applications/${id}`, {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error('Failed to fetch application details');
        }
        const data = await response.json();
        setApplication(data);
      } catch (err) {
        throw err;
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplication();
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="w-full px-4 sm:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-100 rounded w-1/4"></div>
            <div className="h-4 bg-gray-100 rounded w-3/4"></div>
            <div className="h-4 bg-gray-100 rounded w-1/2"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!application) return null;

  return (
    <DashboardLayout>
      <div className="w-full px-4 sm:px-8 py-8">
        <div className="mb-8">
          <Link
            href="/dashboard/applications"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <FiArrowLeft className="mr-2" />
            Back to Applications
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Application Details</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Job Details Card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Job Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{application.jobpostings.title}</h3>
                <p className="text-gray-600">{application.jobpostings.users.vendorprofile.company_name}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <FiMapPin className="w-4 h-4 mr-1.5" />
                  <span>{application.jobpostings.location}</span>
                </div>
                <div className="flex items-center">
                  <FiDollarSign className="w-4 h-4 mr-1.5" />
                  <span>${application.jobpostings.salary_min.toLocaleString()} - ${application.jobpostings.salary_max.toLocaleString()}</span>
                </div>
                <div className="flex items-center">
                  <FiBriefcase className="w-4 h-4 mr-1.5" />
                  <span>{application.jobpostings.job_type}</span>
                </div>
                <div className="flex items-center">
                  <FiCalendar className="w-4 h-4 mr-1.5" />
                  <span>Applied {formatDistanceToNow(new Date(application.application_date))} ago</span>
                </div>
              </div>
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Job Description</h4>
                <p className="text-gray-700 whitespace-pre-wrap">{application.jobpostings.description}</p>
              </div>
              {application.jobpostings.requirements && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Requirements</h4>
                  <p className="text-gray-700 whitespace-pre-wrap">{application.jobpostings.requirements}</p>
                </div>
              )}
            </div>
          </div>

          {/* Application Details Card */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Application</h2>
            <div className="space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1">Application Status</h3>
                  <span className={`inline-flex px-3 py-1 text-sm rounded-full font-semibold shadow-sm ${
                    application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  {application.viewed_by_recruiter ? (
                    <>
                      <FiEye className="w-5 h-5 text-green-500" />
                      <span className="text-green-700 font-medium">Viewed</span>
                      <span className="text-gray-500">
                        {application.viewed_at ? formatDistanceToNow(new Date(application.viewed_at)) : ''} ago
                      </span>
                    </>
                  ) : (
                    <>
                      <FiEyeOff className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-500">Not viewed yet</span>
                    </>
                  )}
                </div>
              </div>

              {/* Personal Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <FiUser className="w-4 h-4 mr-2 text-gray-400" />
                  <div>
                    <dt className="text-xs text-gray-500">Full Name</dt>
                    <dd className="text-sm text-gray-900">{application.users?.name || <span className="italic text-gray-400">Unknown</span>}</dd>
                  </div>
                </div>
                <div className="flex items-center">
                  <FiMail className="w-4 h-4 mr-2 text-gray-400" />
                  <div>
                    <dt className="text-xs text-gray-500">Email</dt>
                    <dd className="text-sm text-gray-900">{application.users?.email || <span className="italic text-gray-400">Unknown</span>}</dd>
                  </div>
                </div>
                {application.linkedin_url && (
                  <div className="flex items-center">
                    <FiLinkedin className="w-4 h-4 mr-2 text-gray-400" />
                    <div>
                      <dt className="text-xs text-gray-500">LinkedIn</dt>
                      <dd className="text-sm">
                        <a 
                          href={application.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {application.linkedin_url}
                        </a>
                      </dd>
                    </div>
                  </div>
                )}
              </div>

              {/* Resume */}
              {application.resume_path && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Resume</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsResumePreviewOpen(true)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <FiFileText className="w-4 h-4" />
                      <span>Preview Resume</span>
                    </button>
                    <span className="text-gray-400">|</span>
                    <a 
                      href={`/api/resume/${application.resume_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <FiFileText className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Cover Letter */}
              {application.cover_letter && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Cover Letter</h3>
                  <div className="bg-gray-50 rounded-lg p-4 text-gray-700 whitespace-pre-wrap">
                    {application.cover_letter}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Resume Preview Modal */}
        {isResumePreviewOpen && application.resume_path && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setIsResumePreviewOpen(false)} />
            <div className="flex min-h-full items-center justify-center p-4">
              <div className="w-full max-w-4xl bg-white rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                    <FiFileText className="w-5 h-5 text-blue-600" />
                    Resume Preview
                  </h3>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-500"
                    onClick={() => setIsResumePreviewOpen(false)}
                  >
                    <FiArrowLeft className="w-6 h-6" />
                  </button>
                </div>
                <div className="mt-2">
                  <iframe
                    src={`/api/resume/${application.resume_path}`}
                    className="w-full h-[80vh] rounded-lg border border-gray-200"
                    title="Resume Preview"
                  />
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <a
                    href={`/api/resume/${application.resume_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Download Resume
                  </a>
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={() => setIsResumePreviewOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function ApplicationDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <ApplicationContent id={resolvedParams.id} />
    </ErrorBoundary>
  );
} 