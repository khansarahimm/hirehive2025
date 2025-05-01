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
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="p-5">
        <div className="flex flex-col sm:flex-row justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {job.title}
            </h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {job.jobcategories && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {job.jobcategories.name}
                </span>
              )}
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                  job.status as JobStatus
                )}`}
              >
                {job.status}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {getJobTypeLabel(job.job_type)}
              </span>
            </div>
          </div>
          <div className="flex items-start gap-2 mt-2 sm:mt-0">
            <Link
              href={`/vendor/jobs/${job.job_id}`}
              className="inline-flex items-center p-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <FiEye size={16} />
            </Link>
            <Link
              href={`/vendor/jobs/edit/${job.job_id}`}
              className="inline-flex items-center p-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <FiEdit2 size={16} />
            </Link>
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center p-2 border border-gray-300 rounded-md text-sm font-medium text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <div className="flex items-center text-sm text-gray-500">
            <FiMapPin className="mr-1.5 text-gray-400 flex-shrink-0" />
            <span>{job.location || "Location not specified"}</span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <FiDollarSign className="mr-1.5 text-gray-400 flex-shrink-0" />
            <span>
              {job.salary_min && job.salary_max
                ? `${formatCurrency(job.salary_min)} - ${formatCurrency(
                    job.salary_max
                  )}`
                : "Salary not specified"}
            </span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <FiCalendar className="mr-1.5 text-gray-400 flex-shrink-0" />
            <span>Posted: {formatDate(job.posted_date)}</span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <FiUsers className="mr-1.5 text-gray-400 flex-shrink-0" />
            <span>{job._count?.jobapplications || 0} Applications</span>
          </div>
        </div>

        {job.expiry_date && (
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiClock className="mr-1.5 text-gray-400 flex-shrink-0" />
            <span>Expires: {formatDate(job.expiry_date)}</span>
          </div>
        )}
      </div>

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
