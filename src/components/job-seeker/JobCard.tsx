import { formatDistanceToNow, formatDate } from "@/utils/dateUtils";
import { isJobClosed } from "../../utils/jobUtils";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FiBookmark } from "react-icons/fi";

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

  return (
    <div className="relative bg-white border border-gray-100 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 ease-in-out group">
      <div className="flex flex-col-reverse md:flex-row justify-between gap-4 sm:gap-6 md:gap-4">
        {/* Left Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 sm:space-x-4 mb-4 sm:mb-6">
            {job.users.vendorprofile.logo && (
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded-lg sm:rounded-xl overflow-hidden shadow-sm border border-gray-100 bg-white p-1.5 flex-shrink-0">
                <Image
                  src={job.users.vendorprofile.logo}
                  alt={`${job.users.vendorprofile.company_name} logo`}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors mb-1 sm:mb-2 truncate">
                <Link href={`/jobs/${job.job_id}`}>{job.title}</Link>
              </h3>
              <p className="text-sm sm:text-base text-gray-600 font-medium truncate">
                {job.users.vendorprofile.company_name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-3 sm:mb-4 lg:mb-6">
            <span className="inline-flex items-center px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border border-blue-100 shadow-sm">
              {job.job_type}
            </span>
            {job.jobcategories && (
              <span className="inline-flex items-center px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 border border-gray-100 shadow-sm">
                {job.jobcategories.name}
              </span>
            )}
          </div>

          <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm lg:text-base text-gray-600 mb-3 sm:mb-4 lg:mb-6">
            <p className="flex items-center">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </span>
              <span className="truncate">{job.location}</span>
            </p>
            <p className="flex items-center">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </span>
              <span className="truncate">
                ${job.salary_min.toLocaleString()} - $
                {job.salary_max.toLocaleString()}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
            <span className="flex items-center">
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 text-blue-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Posted {formatDistanceToNow(new Date(job.posted_date))}
            </span>
            <span className="flex items-center">
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 text-blue-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Expires {formatDate(job.expiry_date)}
            </span>
          </div>
        </div>

        {/* Right Buttons */}
        <div className="flex flex-col items-start md:items-end gap-3 sm:gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={handleSave}
              aria-label={isSaved ? "Unsave job" : "Save job for later"}
              className={`p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-200 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={loading}
            >
              <FiBookmark
                className={`w-5 h-5 sm:w-6 sm:h-6 ${
                  isSaved ? "fill-blue-600 text-blue-600" : "text-blue-500"
                } transition-colors`}
                fill={isSaved ? "currentColor" : "none"}
              />
            </button>
            {hasApplied ? (
              <button
                disabled
                className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-gray-50 to-gray-100 text-gray-400 cursor-not-allowed shadow-sm border border-gray-100 w-full sm:w-auto"
              >
                Applied ✓
              </button>
            ) : (
              <Link
                href={`/jobs/${job.job_id}/apply`}
                className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-200 shadow-sm w-full sm:w-auto text-center"
              >
                Apply Now
              </Link>
            )}
          </div>
          {isJobClosed(job) && (
            <span className="inline-flex items-center px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-gray-50 to-gray-100 text-gray-400 border border-gray-100 shadow-sm">
              Job Closed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
