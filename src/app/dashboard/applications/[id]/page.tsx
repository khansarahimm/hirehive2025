'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiCalendar, FiClock, FiBriefcase, FiEye, FiEyeOff, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface Application {
  application_id: number;
  status: string;
  application_date: Date;
  viewed_by_recruiter: boolean;
  viewed_at: Date | null;
  resume_path: string;
  cover_letter: string | null;
  jobpostings: {
    job_id: number;
    title: string;
    description: string;
    requirements: string | null;
    location: string;
    job_type: string;
    salary_min: number;
    salary_max: number;
    posted_date: Date;
    expiry_date: Date;
    users: {
      vendorprofile: {
        company_name: string;
        logo: string | null;
      };
    };
  };
}

export default function ApplicationDetailsPage({ params }: { params: { id: string } }) {
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await fetch(`/api/job-seeker/applications/${params.id}`, {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error('Failed to fetch application details');
        }
        const data = await response.json();
        setApplication(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        toast.error('Failed to load application details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplication();
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">{error || 'Application not found'}</p>
          <button
            onClick={() => router.push('/dashboard/applications')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Applications
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 group"
        >
          <FiArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Applications
        </button>

        {/* Responsive grid for cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {/* Job Details Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{application.jobpostings.title}</h1>
                <div className="flex items-center space-x-4 text-gray-600">
                  <span className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    {application.jobpostings.users.vendorprofile.company_name}
                  </span>
                  <span className="flex items-center">
                    <FiMapPin className="w-5 h-5 mr-2" />
                    {application.jobpostings.location}
                  </span>
                  <span className="flex items-center">
                    <FiBriefcase className="w-5 h-5 mr-2" />
                    {application.jobpostings.job_type}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-6">
              <div className="flex items-center gap-2 text-gray-600">
                <FiDollarSign className="w-5 h-5 text-blue-600" />
                <span>${application.jobpostings.salary_min.toLocaleString()} - ${application.jobpostings.salary_max.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <FiCalendar className="w-5 h-5 text-blue-600" />
                <span>Applied {formatDistanceToNow(new Date(application.application_date))} ago</span>
              </div>
            </div>

            <div className="prose max-w-none">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
              <div className="text-gray-700 whitespace-pre-wrap">{application.jobpostings.description}</div>
            </div>

            {application.jobpostings.requirements && (
              <div className="prose max-w-none mt-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Requirements</h2>
                <div className="text-gray-700 whitespace-pre-wrap">{application.jobpostings.requirements}</div>
              </div>
            )}
          </div>

          {/* Application Details Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col h-full w-full">
            <div className="flex items-center gap-4 mb-6">
              <span className={`px-4 py-2 rounded-lg font-medium ${
                application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
              </span>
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
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Application</h2>
            <div className="space-y-6 flex-1">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Resume</h3>
                <a
                  href={application.resume_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View Resume
                </a>
              </div>

              {application.cover_letter && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Cover Letter</h3>
                  <div className="bg-gray-50 rounded-lg p-4 text-gray-700 whitespace-pre-wrap">
                    {application.cover_letter}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Application Timeline</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                      <FiCalendar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Application Submitted</div>
                      <div className="text-sm text-gray-500">{formatDate(application.application_date)}</div>
                    </div>
                  </div>
                  {application.viewed_at && (
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                        <FiEye className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Application Viewed</div>
                        <div className="text-sm text-gray-500">{formatDate(application.viewed_at)}</div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      application.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                      application.status === 'accepted' ? 'bg-green-100 text-green-600' :
                      application.status === 'rejected' ? 'bg-red-100 text-red-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <FiCheckCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Status Updated</div>
                      <div className="text-sm text-gray-500">
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 