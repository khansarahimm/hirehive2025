"use client";

import { useState } from "react";
import { JobData, JobStatus } from "@/types/job/jobTypes";
import Link from "next/link";
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiUsers,
  FiCalendar,
  FiMapPin,
  FiDollarSign,
  FiClock,
} from "react-icons/fi";
import DeleteJobModal from "./DeleteJobModal";
import { formatCurrency, formatDate, getJobTypeLabel } from "@/utils/jobUtils";

interface JobCardProps {
  job: JobData;
  onDelete: () => void;
}

export default function JobCard({ job, onDelete }: JobCardProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const getStatusBadgeClass = (status?: JobStatus) => {
    switch (status) {
      case JobStatus.ACTIVE:
        return "bg-green-100 text-green-800";
      case JobStatus.EXPIRED:
        return "bg-yellow-100 text-yellow-800";
      case JobStatus.CLOSED:
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <div className="relative bg-white rounded-xl p-3 sm:p-4 md:p-5 border border-gray-100 border-l-4 border-l-blue-600 shadow-sm hover:shadow-lg hover:bg-blue-50/30 transition-all group flex flex-col min-h-[220px] h-auto">
      {/* Action buttons at top right */}
      <div className="absolute top-2 right-2 sm:top-3 md:top-4 sm:right-3 md:right-4 flex flex-col lg:flex-row gap-1.5 sm:gap-2 z-10">
        <Link
          href={`/vendor/jobs/${job.job_id}`}
          className="inline-flex items-center justify-center p-1.5 sm:p-2 rounded-md bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
          title="View Job"
        >
          <FiEye className="w-[0.875rem] h-[0.875rem] sm:w-[1rem] sm:h-[1rem] md:w-[1.125rem] md:h-[1.125rem]" />
        </Link>
        <Link
          href={`/vendor/jobs/edit/${job.job_id}`}
          className="inline-flex items-center justify-center p-1.5 sm:p-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          title="Edit Job"
        >
          <FiEdit2 className="w-[0.875rem] h-[0.875rem] sm:w-[1rem] sm:h-[1rem] md:w-[1.125rem] md:h-[1.125rem]" />
        </Link>
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          className="inline-flex items-center justify-center p-1.5 sm:p-2 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          title="Delete Job"
        >
          <FiTrash2 className="w-[0.875rem] h-[0.875rem] sm:w-[1rem] sm:h-[1rem] md:w-[1.125rem] md:h-[1.125rem]" />
        </button>
      </div>

      {/* Card header */}
      <div className="mb-3 sm:mb-4 pr-14 sm:pr-16 md:pr-20 lg:pr-24">
        <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3 break-words">
          {job.title}
        </h3>
        <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
          {job.jobcategories && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 whitespace-nowrap">
              {job.jobcategories.name}
            </span>
          )}
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              job.status === "active"
                ? "bg-green-100 text-green-800"
                : job.status === "expired"
                ? "bg-yellow-100 text-yellow-800"
                : job.status === "closed"
                ? "bg-gray-100 text-gray-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {job.status
              ? job.status.charAt(0).toUpperCase() + job.status.slice(1)
              : ""}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 whitespace-nowrap">
            {getJobTypeLabel(job.job_type)}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-100 my-3 sm:my-4" />

      {/* Details grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-5 md:gap-x-6 gap-y-3 sm:gap-y-4 text-sm text-gray-700 flex-1">
        <div className="flex items-start gap-2 min-h-[28px]">
          <FiMapPin className="text-blue-600 flex-shrink-0 mt-1" />
          <span className="break-words w-full text-xs sm:text-sm">
            {job.location || "Location not specified"}
          </span>
        </div>
        <div className="flex items-start gap-2 min-h-[28px]">
          <FiDollarSign className="text-blue-600 flex-shrink-0 mt-1" />
          <span className="break-words w-full text-xs sm:text-sm">
            {job.salary_min && job.salary_max
              ? `${formatCurrency(job.salary_min)} - ${formatCurrency(
                  job.salary_max
                )}`
              : "Salary not specified"}
          </span>
        </div>
        <div className="flex items-start gap-2 min-h-[28px]">
          <FiCalendar className="text-blue-600 flex-shrink-0 mt-1" />
          <span className="break-words w-full text-xs sm:text-sm">
            Posted: {formatDate(job.posted_date)}
          </span>
        </div>
        <div className="flex items-start gap-2 min-h-[28px]">
          <FiUsers className="text-blue-600 flex-shrink-0 mt-1" />
          <span className="break-words w-full text-xs sm:text-sm">
            <strong>Applications:</strong>{" "}
            <Link
              href={`/vendor/jobs/${job.job_id}/applications`}
              className="text-blue-600 hover:underline font-semibold"
            >
              {job._count?.jobapplications ?? 0} Application
              {(job._count?.jobapplications ?? 0) === 1 ? "" : "s"}
            </Link>
          </span>
        </div>
      </div>

      {/* Expiry date as footer */}
      {job.expiry_date && (
        <div className="mt-4 sm:mt-5 flex items-start text-xs text-gray-500 relative sm:absolute sm:bottom-3 md:bottom-4 sm:right-3 md:right-6">
          <FiClock className="mr-1.5 text-blue-500 flex-shrink-0 mt-0.5" />
          <span className="break-words">
            Expires: {formatDate(job.expiry_date)}
          </span>
        </div>
      )}

      <DeleteJobModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          onDelete();
          setIsDeleteModalOpen(false);
        }}
        jobTitle={job.title}
      />
    </div>
  );
}
