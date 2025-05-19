import { formatDistanceToNow, formatDate } from "@/utils/dateUtils";
import { isJobClosed } from "../../utils/jobUtils";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FiBookmark, FiMapPin, FiDollarSign, FiClock, FiCheckCircle, FiTrash2, FiInfo } from "react-icons/fi";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { useRouter } from 'next/navigation';

interface Job {
  job_id: number;
  title: string;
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
}

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const { user } = useAuth();
  const isExpired = isJobClosed(job);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [appName, setAppName] = useState(user?.name || '');
  const [appEmail, setAppEmail] = useState(user?.email || '');
  const [appResume, setAppResume] = useState<File | null>(null);
  const [appCoverLetter, setAppCoverLetter] = useState('');
  const [appError, setAppError] = useState<string | null>(null);
  const [appLoading, setAppLoading] = useState(false);
  const router = useRouter();

  // Badge logic
  const now = new Date();
  const postedDate = new Date(job.posted_date);
  const expiryDate = new Date(job.expiry_date);
  const isNew = (now.getTime() - postedDate.getTime()) < 3 * 24 * 60 * 60 * 1000;
  const isClosingSoon = (expiryDate.getTime() - now.getTime()) < 3 * 24 * 60 * 60 * 1000 && expiryDate > now;

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/job-seeker/jobs/${job.job_id}/status`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setIsSaved(data.isSaved);
          setHasApplied(data.hasApplied);
        }
      } catch {}
    };
    fetchStatus();
  }, [job.job_id]);

  useEffect(() => {
    const checkApplicationStatus = async () => {
      if (!user) return;
      try {
        const response = await fetch(`/api/applications?jobId=${job.job_id}`);
        if (response.ok) {
          const data = await response.json();
          setApplicationStatus(data.status);
        }
      } catch (error) {
        console.error('Error checking application status:', error);
      }
    };

    checkApplicationStatus();
  }, [job.job_id, user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/job-seeker/jobs/${job.job_id}/save`, {
        method: isSaved ? "DELETE" : "POST",
        credentials: "include",
      });
      if (res.ok) setIsSaved(!isSaved);
    } catch {}
    setLoading(false);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppError(null);
    setAppLoading(true);
    try {
      const formData = new FormData();
      formData.append('jobId', String(job.job_id));
      formData.append('name', appName);
      formData.append('email', appEmail);
      if (appResume) formData.append('resume', appResume);
      if (appCoverLetter) formData.append('coverLetter', appCoverLetter);
      const response = await fetch('/api/applications', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!response.ok) {
        const data = await response.json();
        setAppError(data.error || 'Failed to apply for the job');
      } else {
        setApplicationStatus('applied');
        setIsApplyModalOpen(false);
      }
    } catch (error) {
      setAppError('Failed to apply for the job');
    } finally {
      setAppLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col md:flex-row items-center bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-100 p-6 pl-8 overflow-hidden hover:scale-[1.02] hover:shadow-2xl transition group">
      {/* Gradient Bar */}
      <div className="absolute left-0 top-4 bottom-4 w-2 rounded-full bg-gradient-to-b from-blue-500 to-purple-500" />
      {/* Logo */}
      <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold shadow mr-6 flex-shrink-0">
        {job.users?.vendorprofile?.logo ? (
          <img
            src={job.users.vendorprofile.logo}
            alt={job.users.vendorprofile.company_name || 'Company'}
            className="w-10 h-10 object-contain rounded-full"
          />
        ) : (
          job.users?.vendorprofile?.company_name?.[0] || 'C'
        )}
      </div>
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <h3 className="text-xl font-extrabold text-gray-900 break-words whitespace-normal leading-tight">
            <Link href={`/jobs/${job.job_id}`}>{job.title}</Link>
          </h3>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            {job.job_type}
          </span>
          {job.jobcategories && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-100">
              {job.jobcategories.name}
            </span>
          )}
          {/* Status badge */}
          {job.status && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold shadow-sm ml-2
                ${job.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  job.status === 'accepted' ? 'bg-green-100 text-green-800' :
                  job.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'}
              `}
              title={
                job.status === 'pending' ? 'Your application is pending review.' :
                job.status === 'accepted' ? 'Your application was accepted!' :
                job.status === 'rejected' ? 'Your application was rejected.' :
                job.status
              }
            >
              <FiInfo className="w-3.5 h-3.5 mr-1" />
              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
            </span>
          )}
          {/* New/Closing Soon badges */}
          {isNew && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 ml-2" title="New job posting!">
              New
            </span>
          )}
          {isClosingSoon && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200 ml-2" title="This job is closing soon!">
              Closing Soon
            </span>
          )}
          {hasApplied && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200 ml-2">
              <FiCheckCircle className="w-4 h-4 mr-1" /> Applied
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-6 mt-2 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <FiMapPin className="w-4 h-4 text-gray-400" />
            {job.location}
          </span>
          <span className="flex items-center gap-1">
            <FiDollarSign className="w-4 h-4 text-gray-400" />
            {typeof job.salary_min === 'number' && typeof job.salary_max === 'number'
              ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
              : 'N/A'}
          </span>
          <span className="flex items-center gap-1">
            <FiClock className="w-4 h-4 text-gray-400" />
            Posted {formatDistanceToNow(new Date(job.posted_date))} ago
          </span>
          <span className="flex items-center gap-1">
            <span className="text-gray-400">at</span>
            <span className="font-medium text-gray-700">{job.users?.vendorprofile?.company_name || 'Company'}</span>
          </span>
        </div>
      </div>
      {/* Actions */}
      <div className="flex flex-col items-end gap-2 ml-6">
        <div className="flex flex-row items-center gap-2">
          <button
            className={`p-2 rounded-lg border border-gray-200 hover:bg-blue-50 text-blue-600 transition ${isSaved ? 'bg-blue-50' : ''}`}
            aria-label="Bookmark"
            onClick={handleSave}
            disabled={loading}
          >
            <FiBookmark className={`w-5 h-5 ${isSaved ? 'fill-blue-600' : ''}`} />
          </button>
        </div>
        {hasApplied || applicationStatus === 'applied' ? (
          <span className="px-4 py-2 rounded-lg bg-green-100 text-green-700 font-semibold text-sm shadow-sm flex items-center gap-1">
            <FiCheckCircle className="w-4 h-4" /> Applied
          </span>
        ) : (
          <button
            onClick={() => router.push(`/jobs/${job.job_id}/apply`)}
            disabled={isApplying || isExpired}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition text-sm shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Apply Now
          </button>
        )}
      </div>
      {/* Apply Now Modal */}
      <Transition appear show={isApplyModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsApplyModalOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title as="h3" className="text-lg font-bold leading-6 text-gray-900 mb-4">
                    Apply for {job.title}
                  </Dialog.Title>
                  <form onSubmit={handleApplySubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input type="text" value={appName} onChange={e => setAppName(e.target.value)} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input type="email" value={appEmail} onChange={e => setAppEmail(e.target.value)} required className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Resume (PDF)</label>
                      <input type="file" accept="application/pdf" onChange={e => setAppResume(e.target.files?.[0] || null)} className="w-full" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cover Letter</label>
                      <textarea value={appCoverLetter} onChange={e => setAppCoverLetter(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} />
                    </div>
                    {appError && <div className="text-red-600 text-sm">{appError}</div>}
                    <div className="flex justify-end gap-2 mt-4">
                      <button type="button" onClick={() => setIsApplyModalOpen(false)} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                      <button type="submit" disabled={appLoading} className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed">{appLoading ? 'Submitting...' : 'Submit Application'}</button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
