import { formatDistanceToNow, formatDate } from '@/utils/dateUtils';
import { isJobClosed } from '../../utils/jobUtils';
import Image from 'next/image';
import Link from 'next/link';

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
  return (
    <div className="bg-white border border-[#d0d7de] rounded-lg p-6 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            {job.users.vendorprofile.logo && (
              <div className="relative w-10 h-10 rounded-md overflow-hidden">
                <Image
                  src={job.users.vendorprofile.logo}
                  alt={`${job.users.vendorprofile.company_name} logo`}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <h3 className="text-lg font-semibold text-[#0d1117] hover:text-[#1f6feb] transition-colors">
                <Link href={`/jobs/${job.job_id}`}>{job.title}</Link>
              </h3>
              <p className="text-sm text-[#6e7681]">{job.users.vendorprofile.company_name}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ddf4ff] text-[#0969da]">
              {job.job_type}
            </span>
            {job.jobcategories && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ddf4ff] text-[#0969da]">
                {job.jobcategories.name}
              </span>
            )}
          </div>

          <div className="space-y-2 text-sm text-[#6e7681]">
            <p className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {job.location}
            </p>
            <p className="flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="text-right text-sm text-[#6e7681]">
          <p>Posted {formatDistanceToNow(new Date(job.posted_date))}</p>
          <p>Expires {formatDate(job.expiry_date)}</p>
          {isJobClosed(job) && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 mt-2">
              Job Closed
            </span>
          )}
        </div>
      </div>
    </div>
  );
} 