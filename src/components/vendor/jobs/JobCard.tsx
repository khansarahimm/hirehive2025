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
    <div className="relative bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-lg hover:bg-blue-50/30 transition-all group flex flex-col min-h-[220px]">
      {/* Action buttons at top right */}
      <div className="absolute top-4 right-4 flex gap-2 z-10">
        <Link
          href={`/vendor/jobs/${job.job_id}`}
          className="inline-flex items-center justify-center p-2 rounded-md bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
          title="View Job"
        >
          <FiEye size={18} />
        </Link>
        <Link
          href={`/vendor/jobs/edit/${job.job_id}`}
          className="inline-flex items-center justify-center p-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          title="Edit Job"
        >
          <FiEdit2 size={18} />
        </Link>
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          className="inline-flex items-center justify-center p-2 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          title="Delete Job"
        >
          <FiTrash2 size={18} />
        </button>
      </div>

      {/* Card header */}
      <div className="mb-2 pr-24">
        <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">
          {job.title}
        </h3>
        <div className="flex flex-wrap gap-2 items-center">
          {job.jobcategories && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {job.jobcategories.name}
            </span>
          )}
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${job.status === 'active' ? 'bg-green-100 text-green-800' : job.status === 'expired' ? 'bg-yellow-100 text-yellow-800' : job.status === 'closed' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'}`}
          >
            {job.status ? job.status.charAt(0).toUpperCase() + job.status.slice(1) : ''}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
            {getJobTypeLabel(job.job_type)}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-100 my-3" />

      {/* Details grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm text-gray-700 flex-1">
        <div className="flex items-center gap-2">
          <FiMapPin className="text-blue-600" />
          <span>{job.location || "Location not specified"}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiDollarSign className="text-blue-600" />
          <span>
            {job.salary_min && job.salary_max
              ? `${formatCurrency(job.salary_min)} - ${formatCurrency(job.salary_max)}`
              : "Salary not specified"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <FiCalendar className="text-blue-600" />
          <span>Posted: {formatDate(job.posted_date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FiUsers className="text-blue-600" />
          <span>{job._count?.jobapplications || 0} Applications</span>
        </div>
      </div>

      {/* Expiry date as footer */}
      {job.expiry_date && (
        <div className="mt-4 flex items-center text-xs text-gray-500 absolute bottom-4 right-6">
          <FiClock className="mr-1 text-blue-500" />
          <span>Expires: {formatDate(job.expiry_date)}</span>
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
