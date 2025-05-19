"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { DashboardLayout } from '@/components/common/DashboardLayout/DashboardLayout';

export default function JobApplyClient({ id }: { id: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [job, setJob] = useState<any>(null);
  const [jobLoading, setJobLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Fetch job details for preview
    const fetchJob = async () => {
      setJobLoading(true);
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (res.ok) {
          const data = await res.json();
          setJob(data);
        } else {
          throw new Error('Failed to fetch job details');
        }
      } catch (error) {
        toast.error('Failed to load job details');
        router.push('/jobs');
      }
      setJobLoading(false);
    };
    fetchJob();
  }, [id, router]);

  useEffect(() => {
    // Fetch user info to prefill name/email
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/job-seeker/profile", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setName(data.users?.name || "");
          setEmail(data.users?.email || "");
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const validateForm = () => {
    if (!name.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!email.trim()) {
      toast.error('Please enter your email');
      return false;
    }
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!resume) {
      toast.error('Please upload your resume');
      return false;
    }
    if (resume.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return false;
    }
    if (resume.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('File size should be less than 5MB');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      formData.append('fullName', name);
      formData.append('email', email);
      formData.append('coverLetter', coverLetter);
      if (resume) {
        formData.append('resume', resume);
      }

      const res = await fetch('/api/applications', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to submit application');
      }

      setSuccess(true);
      toast.success('Application submitted successfully!');
      setTimeout(() => router.push('/dashboard/applications'), 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit application');
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (jobLoading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
            <button
              onClick={() => router.push('/jobs')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full py-8 px-0">
        {/* Job Preview Card */}
        {job && (
          <div className="mb-8 p-6 rounded-2xl bg-gray-50 border border-gray-100 shadow-sm w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{job.title}</h2>
            <div className="text-gray-600 font-medium mb-1">{job.users?.vendorprofile?.company_name}</div>
            <div className="text-blue-600 text-sm font-medium">
              {job.location} | {job.job_type}
            </div>
          </div>
        )}

        {/* Minimal Application Form Card */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 w-full">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Apply for this Position</h1>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="you@email.com"
                />
              </div>
              <div>
                <label htmlFor="resume" className="block text-sm font-medium text-gray-700 mb-2">Resume (PDF) <span className="text-red-500">*</span></label>
                <input
                  type="file"
                  id="resume"
                  accept=".pdf"
                  onChange={(e) => setResume(e.target.files?.[0] || null)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 file:bg-blue-50 file:text-blue-700 file:font-medium file:rounded-lg file:px-4 file:py-2 file:border-0 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                />
                {resume && (
                  <p className="mt-2 text-sm text-blue-600 font-medium">Selected file: {resume.name}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">PDF only, max 5MB</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700 mb-2">Cover Letter</label>
                <textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="Write a brief cover letter (optional)"
                />
              </div>
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
                  Application submitted successfully! Redirecting...
                </div>
              )}
              <div className="flex flex-col md:flex-row justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 transition focus:outline-none focus:ring-2 focus:ring-blue-200 w-full md:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-8 py-2 text-base font-semibold rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700 transition focus:outline-none focus:ring-2 focus:ring-blue-200 w-full md:w-auto ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
} 