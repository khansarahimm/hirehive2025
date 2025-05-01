import { useEffect, useState } from "react";
import { ApplicationsCard } from './ApplicationsCard';
import { SavedJobsCard } from './SavedJobsCard';
import { ProfileViewsCard } from './ProfileViewsCard';
import { RecentApplications } from './RecentApplications';
import { JobList } from "../JobList";

interface Job {
  job_id: number;
  title: string;
  location: string;
  job_type: string;
  salary_min: number;
  salary_max: number;
  expiry_date: Date;
  posted_date: Date;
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

export function JobSeekerDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch("/api/jobs");
        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }
        const data = await response.json();
        setJobs(data.slice(0, 3)); // Show only 3 most recent jobs on dashboard
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="mb-8 border-b border-[#d0d7de] pb-6">
          <h1 className="text-2xl font-semibold text-[#0d1117]">Dashboard</h1>
          <p className="mt-2 text-sm text-[#6e7681]">Welcome back! Here's an overview of your job search activity.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-[#d0d7de] rounded-lg p-6 hover:shadow-md transition-all duration-200">
            <ApplicationsCard />
          </div>
          <div className="bg-white border border-[#d0d7de] rounded-lg p-6 hover:shadow-md transition-all duration-200">
            <SavedJobsCard />
          </div>
          <div className="bg-white border border-[#d0d7de] rounded-lg p-6 hover:shadow-md transition-all duration-200">
            <ProfileViewsCard />
          </div>
        </div>

        {/* Recent Job Opportunities */}
        <div className="bg-white border border-[#d0d7de] rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-[#0d1117]">Recent Job Opportunities</h2>
            <a 
              href="/jobs" 
              className="text-sm font-medium text-[#1f6feb] hover:text-[#1f6feb]/80 transition-colors"
            >
              View all jobs →
            </a>
          </div>
          <JobList jobs={jobs} isLoading={isLoading} error={error} />
        </div>

        {/* Recent Applications */}
        <div className="bg-white border border-[#d0d7de] rounded-lg p-6">
          <h2 className="text-xl font-semibold text-[#0d1117] mb-6">Recent Applications</h2>
          <RecentApplications />
        </div>
      </div>
    </div>
  );
} 