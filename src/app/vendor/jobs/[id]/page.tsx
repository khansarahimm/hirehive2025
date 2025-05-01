import JobDetails from "@/components/vendor/jobs/JobDetails";

interface JobDetailsPageProps {
  params: {
    id: string;
  };
}

export const metadata = {
  title: "Job Details | HireHive",
  description: "View detailed information about your job posting",
};

export default function JobDetailsPage({ params }: JobDetailsPageProps) {
  const jobId = parseInt(params.id);

  return <JobDetails jobId={jobId} />;
}
