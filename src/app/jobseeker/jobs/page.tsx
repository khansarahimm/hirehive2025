"use client";

import { useEffect, useState } from "react";
import { JobList } from "@/components/job-seeker/JobList";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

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

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && user && user.role !== "job_seeker") {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!authLoading && user && user.role === "job_seeker") {
      const fetchJobs = async () => {
        try {
          const response = await fetch("/api/jobs");
          if (!response.ok) {
            throw new Error("Failed to fetch jobs");
          }
          const data = await response.json();
          setJobs(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
          setIsLoading(false);
        }
      };
      fetchJobs();
    }
  }, [authLoading, user]);

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading...</div>;
  }

  if (user.role !== "job_seeker") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-8">Find Jobs</h1>
        <JobList jobs={jobs} isLoading={isLoading} error={error} />
      </div>
    </div>
  );
} 