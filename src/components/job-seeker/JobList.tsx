import { JobCard } from "./JobCard";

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

interface JobListProps {
  jobs: Job[];
  isLoading: boolean;
  error: string | null;
}

export function JobList({ jobs, isLoading, error }: JobListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white border border-[#d0d7de] rounded-lg p-6 animate-pulse"
          >
            <div className="h-6 bg-[#d0d7de] rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-[#d0d7de] rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-[#d0d7de] rounded w-1/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-[#d0d7de] rounded-lg p-6 text-center">
        <p className="text-[#6e7681]">
          Error loading jobs. Please try again later.
        </p>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="bg-white border border-[#d0d7de] rounded-lg p-6 text-center">
        <p className="text-[#6e7681]">No jobs found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard key={job.job_id} job={job} />
      ))}
    </div>
  );
}
