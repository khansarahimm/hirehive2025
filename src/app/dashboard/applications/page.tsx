'use client';

import { useEffect, useState } from 'react';
import { formatDistanceToNow } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiEye } from 'react-icons/fi';
import Link from 'next/link';
import { ApplicationDetailsModal } from '@/components/job-seeker/ApplicationDetailsModal';

type Application = {
  application_id: number;
  application_date: string;
  status: string;
  resume_path: string | null;
  cover_letter: string | null;
  linkedin_url: string | null;
  jobpostings: {
    job_id: number;
    title: string;
    location: string;
    job_type: string;
    salary_min: number;
    salary_max: number;
    description: string;
    requirements: string | null;
    users: {
      vendorprofile: {
        company_name: string;
        logo: string | null;
      };
    };
  };
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/job-seeker/applications", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setApplications(data);
        }
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">My Applications</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track the status of all your job applications
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No applications found.</p>
            <Link 
              href="/jobs" 
              className="mt-4 inline-block text-blue-600 hover:text-blue-800"
            >
              Browse available jobs →
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((app) => (
              <div 
                key={app.application_id} 
                className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {app.jobpostings.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {app.jobpostings.users.vendorprofile.company_name}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 text-sm rounded-full ${
                        app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                      <button
                        onClick={() => setSelectedApplication(app)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <FiEye className="w-4 h-4 mr-2" />
                        View Details
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-6 text-sm text-gray-500">
                    <div className="flex items-center">
                      <FiMapPin className="w-4 h-4 mr-1.5" />
                      <span>{app.jobpostings.location}</span>
                    </div>
                    <div className="flex items-center">
                      <FiDollarSign className="w-4 h-4 mr-1.5" />
                      <span>
                        ${app.jobpostings.salary_min.toLocaleString()} - ${app.jobpostings.salary_max.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiBriefcase className="w-4 h-4 mr-1.5" />
                      <span>{app.jobpostings.job_type}</span>
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-gray-400">
                    Applied {formatDistanceToNow(new Date(app.application_date))} ago
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ApplicationDetailsModal
        application={selectedApplication}
        isOpen={!!selectedApplication}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  );
} 