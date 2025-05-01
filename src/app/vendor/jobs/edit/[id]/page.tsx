"use client";

import { useState, useEffect } from "react";
import JobForm from "@/components/vendor/jobs/JobForm";
import { JobFormData } from "@/types/job/jobTypes";
import { useRouter } from "next/navigation";

interface EditJobPageProps {
  params: {
    id: string;
  };
}

export default function EditJobPage({ params }: EditJobPageProps) {
  const router = useRouter();
  const jobId = parseInt(params.id);
  const [jobData, setJobData] = useState<JobFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/vendor/jobs/${jobId}`);

        if (!response.ok) {
          throw new Error("Failed to fetch job data");
        }

        const data = await response.json();
        setJobData(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "An error occurred");
        console.error("Error fetching job data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isNaN(jobId)) {
      setError("Invalid job ID");
      setIsLoading(false);
      return;
    }

    fetchJobData();
  }, [jobId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !jobData) {
    return (
      <div
        className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
        role="alert"
      >
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{error || "Job not found"}</span>
      </div>
    );
  }

  return <JobForm initialData={jobData} jobId={jobId} isEditing={true} />;
}
