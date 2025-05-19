import { useEffect, useState } from "react";
import { formatDistanceToNow } from "@/utils/dateUtils";
import { FiMapPin, FiDollarSign, FiBriefcase, FiEye, FiUsers, FiClock } from "react-icons/fi";
import Link from "next/link";
import { JobCard } from "../JobCard";

type Application = {
  application_id: number;
  application_date: string;
  status: string;
  jobpostings: {
    job_id: number;
    title: string;
    location: string;
    job_type: string;
    salary_min: number;
    salary_max: number;
    users: {
      vendorprofile: {
        company_name: string;
        logo: string | null;
      };
    };
    posted_date?: Date;
    expiry_date?: Date;
    jobcategories?: string[];
  };
};

export function RecentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [jobMeta, setJobMeta] = useState<Record<number, { status: string; applicants: number }> >({});

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/job-seeker/applications", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setApplications(data);
        }
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  useEffect(() => {
    const fetchJobMeta = async () => {
      const meta: Record<number, { status: string; applicants: number }> = {};
      await Promise.all(
        applications.slice(0, 5).map(async (app) => {
          try {
            const res = await fetch(`/api/jobs/${app.jobpostings.job_id}`);
            if (res.ok) {
              const data = await res.json();
              meta[app.jobpostings.job_id] = {
                status: data.status || (data.expiry_date && new Date(data.expiry_date) < new Date() ? 'closed' : 'active'),
                applicants: data._count?.jobapplications ?? 0,
              };
            }
          } catch {}
        })
      );
      setJobMeta(meta);
    };
    if (applications.length > 0) fetchJobMeta();
  }, [applications]);

  return (
    <div className="w-full">
      <h3 className="text-lg font-bold text-blue-700 mb-4 flex items-center gap-2 tracking-tight">
        <FiClock className="w-6 h-6 text-blue-600" />
        Recent Activity
      </h3>
      <div className="flex flex-col gap-4 w-full">
        {applications.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No recent activity yet.</div>
        ) : (
          <ul className="flex flex-col gap-4 w-full">
            {applications.map((app) => (
              <li key={app.application_id} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 bg-white border border-gray-100 rounded-xl p-4 shadow-sm w-full">
                <span className="absolute -left-2.5 flex items-center justify-center w-3 h-3 bg-blue-500 rounded-full ring-2 ring-white group-hover:ring-blue-300 transition" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <Link href={`/dashboard/applications/${app.application_id}`} className="font-semibold text-blue-700 hover:underline">
                    {app.jobpostings.title}
                  </Link>
                  <span className="text-gray-500 text-sm truncate max-w-[120px]">@ {app.jobpostings.users.vendorprofile.company_name}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold shadow-sm ${
                    app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {formatDistanceToNow(new Date(app.application_date))} ago
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {applications.length > 0 && !loading && (
        <div className="flex justify-end mt-2">
          <Link href="/dashboard/applications" className="text-sm text-blue-600 hover:underline font-medium">View all activity →</Link>
        </div>
      )}
    </div>
  );
}
