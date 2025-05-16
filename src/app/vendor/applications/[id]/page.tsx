'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiMail, FiUser, FiBriefcase, FiCalendar, FiArrowLeft } from 'react-icons/fi';
import { useState as useReactState } from 'react';

interface Application {
  application_id: number;
  application_date: string;
  status: string;
  resume_path?: string;
  cover_letter?: string;
  users: {
    name: string;
    email: string;
  };
  jobpostings: {
    title: string;
  };
}

export default function VendorApplicationDetailsPage({ params }: { params: { id: string } }) {
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [status, setStatus] = useReactState<string>('');
  const [saving, setSaving] = useReactState(false);
  const [success, setSuccess] = useReactState<string | null>(null);
  const [updateError, setUpdateError] = useReactState<string | null>(null);

  useEffect(() => {
    const fetchApplication = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/vendor/applications/${params.id}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setApplication(data);
          setStatus(data.status);
        } else {
          setError('Application not found');
        }
      } catch {
        setError('Failed to load application');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [params.id]);

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value);
    setSuccess(null);
    setUpdateError(null);
  };

  const handleUpdateStatus = async () => {
    if (!application) return;
    setSaving(true);
    setSuccess(null);
    setUpdateError(null);
    try {
      const res = await fetch(`/api/vendor/applications/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setSuccess('Status updated successfully!');
        setApplication({ ...application, status });
      } else {
        const data = await res.json();
        setUpdateError(data.message || 'Failed to update status');
      }
    } catch {
      setUpdateError('Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>;
  if (error || !application) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
        <p className="text-gray-600">{error || 'Application not found'}</p>
        <button
          onClick={() => router.push('/vendor/applications')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Applications
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 group"
        >
          <FiArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Applications
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Application Details</h1>
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <FiBriefcase className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-900">{application.jobpostings.title}</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <FiUser className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">{application.users.name}</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <FiMail className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">{application.users.email}</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <FiCalendar className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">{new Date(application.application_date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <select
                value={status}
                onChange={handleStatusChange}
                className="px-3 py-1 rounded-full text-xs font-semibold shadow-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                disabled={saving}
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
              <button
                onClick={handleUpdateStatus}
                disabled={saving || status === application.status}
                className={`ml-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${saving || status === application.status ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {saving ? 'Saving...' : 'Update Status'}
              </button>
            </div>
            {success && <div className="mt-2 text-green-600 text-xs font-medium">{success}</div>}
            {updateError && <div className="mt-2 text-red-600 text-xs font-medium">{updateError}</div>}
          </div>
          {application.resume_path && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Resume</h2>
              <a
                href={application.resume_path}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                View Resume
              </a>
            </div>
          )}
          {application.cover_letter && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Cover Letter</h2>
              <div className="bg-gray-50 rounded-lg p-4 text-gray-700 whitespace-pre-wrap">
                {application.cover_letter}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 