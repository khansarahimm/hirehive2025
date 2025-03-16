"use client";

import { useState, useEffect } from "react";
import { JobData, JobStatus } from "@/types/job/jobTypes";
import Link from "next/link";
import {
  FiEdit2,
  FiArrowLeft,
  FiMapPin,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiClock,
  FiTag,
  FiBriefcase,
} from "react-icons/fi";
import { formatCurrency, formatDate, getJobTypeLabel } from "@/utils/jobUtils";

interface JobDetailsProps {
  jobId: number;
}

export default function JobDetails({ jobId }: JobDetailsProps) {
  const [job, setJob] = useState<JobData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/vendor/jobs/${jobId}`);

        if (!response.ok) {
          throw new Error("Failed to fetch job details");
        }

        const data = await response.json();
        setJob(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "An error occurred");
        console.error("Error fetching job details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobDetails();
  }, [jobId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !job) {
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Link
            href="/vendor/jobs"
            className="mr-4 text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold">Job Details</h1>
        </div>
        <Link
          href={`/vendor/jobs/edit/${jobId}`}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <FiEdit2 className="mr-2" />
          Edit Job
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {job.title}
          </h2>

          <div className="flex flex-wrap gap-2 mb-4">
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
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
              <FiBriefcase className="mr-1.5 text-gray-400 flex-shrink-0" />
              <span>
                {job.experience_min && job.experience_max
                  ? `${job.experience_min} - ${job.experience_max} years`
                  : job.experience_min
                  ? `Min ${job.experience_min} years`
                  : "Experience not specified"}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <FiCalendar className="mr-1.5 text-gray-400 flex-shrink-0" />
              <span>Posted: {formatDate(job.posted_date)}</span>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <FiClock className="mr-1.5 text-gray-400 flex-shrink-0" />
              <span>
                {job.expiry_date
                  ? `Expires: ${formatDate(job.expiry_date)}`
                  : "No expiry date"}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <FiUsers className="mr-1.5 text-gray-400 flex-shrink-0" />
              <span>{job._count?.jobapplications || 0} Applications</span>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Job Description
            </h3>
            <div className="prose max-w-none text-gray-500">
              <p>{job.description}</p>
            </div>
          </div>

          {job.requirements && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Requirements
              </h3>
              <div className="prose max-w-none text-gray-500">
                <p>{job.requirements}</p>
              </div>
            </div>
          )}

          {job.who_should_apply && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Who Should Apply
              </h3>
              <div className="prose max-w-none text-gray-500">
                <p>{job.who_should_apply}</p>
              </div>
            </div>
          )}

          {job.jobskills && job.jobskills.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.jobskills.map((skill) => (
                  <span
                    key={skill.skill_id}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
                  >
                    <FiTag className="mr-1.5 text-gray-400 flex-shrink-0" />
                    {skill.skills.skill_name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
