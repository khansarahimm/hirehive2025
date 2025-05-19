import React from "react";
import Link from "next/link";
import { JobData } from "@/types/job/jobTypes";

interface PostedJobsProps {
  allJobs: JobData[];
}

export default function PostedJobs({ allJobs }: PostedJobsProps) {
  return (
    <div className="bg-white border-l-4 border-blue-600 relative p-4 sm:p-6 rounded-2xl shadow max-w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-0">
          Your Posted Jobs
        </h2>
        <Link
          href="/vendor/jobs/create"
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm text-center"
        >
          + Post Job
        </Link>
      </div>

      {allJobs.length === 0 ? (
        <div className="text-center py-12 sm:py-20 text-gray-500">
          <div className="text-3xl sm:text-4xl mb-4">📄</div>
          <div className="text-sm sm:text-base">
            You haven't posted any jobs yet.
          </div>
          <Link
            href="/vendor/jobs/create"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
          >
            + Post your first job
          </Link>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {/* Header for large screens */}
          <div className="hidden lg:grid grid-cols-12 gap-4 text-gray-600 font-semibold border-b border-gray-300 pb-2 text-sm">
            <div className="col-span-4">Job Title</div>
            <div className="col-span-2">Location</div>
            <div className="col-span-2">Applications</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Actions</div>
          </div>

          {/* Job cards / rows */}
          {allJobs.map((job) => (
            <div
              key={job.job_id}
              className="border-l-4 border-blue-600 rounded-lg p-4 sm:p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start lg:items-center shadow-sm
                transition-all duration-200 hover:shadow-md bg-white"
            >
              {/* Job Title */}
              <div className="lg:col-span-4">
                <span className="lg:hidden font-semibold block mb-1 text-sm">
                  Job Title:
                </span>
                <div className="text-sm sm:text-base break-words line-clamp-2">
                  {job.title}
                </div>
              </div>

              {/* Location */}
              <div className="lg:col-span-2">
                <span className="lg:hidden font-semibold block mb-1 text-sm">
                  Location:
                </span>
                <div className="text-sm sm:text-base break-words line-clamp-1">
                  {job.location || "-"}
                </div>
              </div>

              {/* Applications */}
              <div className="lg:col-span-2">
                <span className="lg:hidden font-semibold block mb-1 text-sm">
                  Applications:
                </span>
                <Link
                  href={`/vendor/jobs/${job.job_id}/applications`}
                  className="text-blue-600 hover:underline font-semibold text-sm sm:text-base whitespace-nowrap"
                >
                  {job._count?.jobapplications ?? 0} Application
                  {(job._count?.jobapplications ?? 0) === 1 ? "" : "s"}
                </Link>
              </div>

              {/* Status */}
              <div className="lg:col-span-2">
                <span className="lg:hidden font-semibold block mb-1 text-sm">
                  Status:
                </span>
                <span
                  className={`inline-block px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm whitespace-nowrap
                    ${
                      job.status === "active"
                        ? "bg-green-100 text-green-700"
                        : job.status === "expired"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                >
                  {job.status
                    ? job.status.charAt(0).toUpperCase() + job.status.slice(1)
                    : "Unknown"}
                </span>
              </div>

              {/* Actions */}
              <div className="lg:col-span-2 flex flex-wrap gap-2 justify-start lg:justify-end mt-2 lg:mt-0">
                <Link
                  href={`/vendor/jobs/edit/${job.job_id}`}
                  className="flex-1 lg:flex-none px-3 py-1.5 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition text-sm text-center"
                >
                  Edit
                </Link>
                <Link
                  href={`/jobs/${job.job_id}`}
                  className="flex-1 lg:flex-none px-3 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition text-sm text-center"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
