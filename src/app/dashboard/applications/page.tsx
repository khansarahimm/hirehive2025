'use client';

import { useEffect, useState } from 'react';
import { formatDistanceToNow } from '@/utils/dateUtils';
import { FiMapPin, FiDollarSign, FiBriefcase, FiEye } from 'react-icons/fi';
import Link from 'next/link';
import { DashboardLayout } from '@/components/common/DashboardLayout/DashboardLayout';
import { JobCard } from '@/components/job-seeker/JobCard';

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
    posted_date?: Date;
    expiry_date?: Date;
    jobcategories?: {
      name: string;
    } | null;
  };
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected' | 'withdrawn'>('all');

  const filteredApplications = statusFilter === 'all'
    ? applications
    : applications.filter(app => app.status === statusFilter);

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

  // Update withdraw handler to PATCH status
  const handleWithdraw = async (applicationId: number) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      const res = await fetch(`/api/job-seeker/applications/${applicationId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'withdrawn' }),
      });
      if (res.ok) {
        setApplications((prev) => prev.map((a) =>
          a.application_id === applicationId ? { ...a, status: 'withdrawn' } : a
        ));
      } else {
        alert('Failed to withdraw application.');
      }
    } catch (err) {
      alert('Failed to withdraw application.');
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full py-8 px-0">
        <div className="mb-8 px-6">
          <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track the status of all your job applications
          </p>
        </div>

        {loading ? (
          <div className="space-y-4 px-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-100 rounded-2xl border border-gray-100" />
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-12 px-6">
            <p className="text-gray-400">No applications found.</p>
            <Link 
              href="/jobs" 
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
            >
              Browse available jobs →
            </Link>
          </div>
        ) : (
          <div className="mb-6 flex gap-2 px-6">
            {['all', 'pending', 'accepted', 'rejected', 'withdrawn'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status as any)}
                className={`px-4 py-2 rounded-full font-semibold border transition-all duration-150 text-sm
                  ${statusFilter === status
                    ? 'bg-blue-600 text-white border-blue-600 shadow'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50'}
                `}
              >
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-4 px-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-100 rounded-2xl border border-gray-100" />
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-12 px-6">
            <p className="text-gray-400">No applications found.</p>
            <Link 
              href="/jobs" 
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
            >
              Browse available jobs →
            </Link>
          </div>
        ) : (
          <div className="space-y-4 px-6">
            {filteredApplications.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">No applications found for this status.</p>
              </div>
            ) : (
              filteredApplications.map((app) => {
                const job = {
                  ...app.jobpostings,
                  status: app.status,
                  jobcategories: app.jobpostings.jobcategories || null,
                  users: {
                    vendorprofile: {
                      company_name: app.jobpostings.users.vendorprofile.company_name,
                      logo: app.jobpostings.users.vendorprofile.logo || null,
                    },
                  },
                  posted_date: app.jobpostings.posted_date ? new Date(app.jobpostings.posted_date) : new Date(app.application_date),
                  expiry_date: app.jobpostings.expiry_date ? new Date(app.jobpostings.expiry_date) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                };
                return <JobCard key={app.application_id} job={job} />;
              })
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
} 