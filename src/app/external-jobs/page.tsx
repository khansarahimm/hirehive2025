"use client";

import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-seeker/JobCard";

interface ExternalJob {
  Title: string;
  Description: string;
  Location: string;
  Type: string;
  "Posted On": string;
  "Expiry Date": string;
  Salary: string | null;
  Catagory: string;
  "Company Name": string;
  "Job URL": string;
  Domain: string;
}

function parseDate(dateStr: string): Date {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

const PAGE_SIZE = 10;

export default function ExternalJobsPage() {
  const [jobs, setJobs] = useState<ExternalJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const totalJobs = jobs.length;
  const totalPages = Math.ceil(totalJobs / PAGE_SIZE) || 1;
  const paginatedJobs = jobs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch("/api/external-jobs");
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch jobs");
        }
        setJobs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page if jobs change
  }, [jobs]);

  const handlePrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const handleNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">External Jobs</h1>
      <div className="mb-4 text-gray-700 font-semibold">
        Total Jobs: {totalJobs} | Total Pages: {totalPages} | Page {currentPage} of {totalPages}
      </div>
      {isLoading && <div>Loading external jobs...</div>}
      {error && <div className="text-red-500">{error}</div>}
      {!isLoading && !error && totalJobs === 0 && (
        <div className="text-gray-500 text-center py-8">No external jobs found.</div>
      )}
      <div className="grid gap-6">
        {paginatedJobs.length === 0 ? (
          <div className="text-gray-500 text-center py-8">No external jobs found.</div>
        ) : (
          paginatedJobs.map((job, idx) => (
            <JobCard
              key={idx}
              job={{
                job_id: idx,
                title: job.Title,
                description: job.Description,
                location: job.Location,
                job_type: job.Type,
                posted_date: parseDate(job["Posted On"]),
                expiry_date: parseDate(job["Expiry Date"]),
                salary_min: job.Salary ? Number(job.Salary) : 0,
                salary_max: 0,
                status: "",
                jobcategories: { name: job.Catagory },
                users: { vendorprofile: { company_name: job["Company Name"], logo: null } },
                job_url: job["Job URL"],
                domain: job.Domain,
              }}
              source="external"
            />
          ))
        )}
      </div>
      {/* Pagination Controls */}
      <div className="flex justify-center items-center gap-4 mt-8">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1 || totalJobs === 0}
          className="px-4 py-2 rounded bg-gray-200 text-gray-700 disabled:opacity-50"
        >
          Prev
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages || totalJobs === 0}
          className="px-4 py-2 rounded bg-gray-200 text-gray-700 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
} 