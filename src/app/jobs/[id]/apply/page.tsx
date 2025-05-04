"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function JobApplyPage({ params }: { params: { id: string } }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [job, setJob] = useState<any>(null);
  const [jobLoading, setJobLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Fetch job details for preview
    const fetchJob = async () => {
      setJobLoading(true);
      try {
        const res = await fetch(`/api/jobs/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setJob(data);
        }
      } catch {}
      setJobLoading(false);
    };
    fetchJob();
  }, [params.id]);

  useEffect(() => {
    // Optionally fetch user info to prefill name/email
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/job-seeker/profile", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setName(data.users?.name || "");
          setEmail(data.users?.email || "");
        }
      } catch {}
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      if (resume) formData.append("resume", resume);
      formData.append("coverLetter", coverLetter);
      const res = await fetch(`/api/job-seeker/jobs/${params.id}/apply`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to apply");
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard/applications"), 1500);
    } catch (err: any) {
      setError(err.message || "Failed to apply");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4">
      <div className="w-full max-w-lg bg-white rounded-lg shadow p-8">
        {jobLoading ? (
          <div className="mb-6 text-center text-gray-500">Loading job details...</div>
        ) : job ? (
          <div className="mb-6 p-4 rounded bg-gray-50 border border-gray-200">
            <h2 className="text-xl font-bold mb-1">{job.title}</h2>
            <div className="text-gray-700 mb-1">{job.users?.vendorprofile?.company_name}</div>
            <div className="text-gray-500 text-sm mb-1">{job.location} | {job.job_type}</div>
            <div className="text-gray-500 text-sm">
              ${job.salary_min?.toLocaleString?.() ?? job.salary_min} - ${job.salary_max?.toLocaleString?.() ?? job.salary_max}
            </div>
          </div>
        ) : (
          <div className="mb-6 text-center text-red-500">Job not found.</div>
        )}
        <h1 className="text-2xl font-bold mb-6 text-center">Apply for this Job</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Resume (PDF, max 5MB)</label>
            <input
              type="file"
              accept=".pdf"
              ref={fileInputRef}
              onChange={e => setResume(e.target.files?.[0] || null)}
              className="w-full"
            />
            {resume && <p className="text-xs text-green-700 mt-1">{resume.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Cover Letter / Message</label>
            <textarea
              value={coverLetter}
              onChange={e => setCoverLetter(e.target.value)}
              rows={5}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Write a brief message or cover letter..."
            />
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          {success && <div className="text-green-600 text-sm">Application submitted!</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-black text-white font-semibold rounded-md hover:bg-gray-900 transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
} 