import { useEffect, useState } from "react";
import { formatDistanceToNow } from "@/utils/dateUtils";
import { FiMapPin, FiDollarSign, FiBriefcase, FiEye, FiUsers } from "react-icons/fi";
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
    <section className="mt-8">
      {loading ? (
        <div className="text-gray-400 pl-4">Loading...</div>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10">
          <FiUsers className="w-16 h-16 text-blue-200 mb-4" aria-hidden="true" />
          <p className="text-gray-700 text-lg font-semibold mb-2 text-center">No recent applications</p>
          <p className="text-gray-500 text-base mb-4 text-center max-w-xs">You haven't applied to any jobs yet. Start exploring opportunities and apply to kickstart your career journey!</p>
          <Link
            href="/jobs"
            className="mt-2 inline-flex items-center px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 font-semibold shadow"
            aria-label="Browse jobs and apply"
          >
            Browse jobs and apply
          </Link>
        </div>
      ) : (
        <ol className="relative border-l-2 border-blue-100 ml-2">
          {applications.slice(0, 5).map((app, idx) => {
            const jp = app.jobpostings;
            const job = {
              ...jp,
              users: {
                vendorprofile: {
                  company_name: jp.users.vendorprofile.company_name,
                  logo: jp.users.vendorprofile.logo || null,
                },
              },
              posted_date: jp.posted_date || new Date(),
              expiry_date: jp.expiry_date || new Date(),
            };
            // meta fetching logic omitted for brevity, restore as needed
            return (
              <li key={app.application_id} className="mb-6 ml-4 flex items-center group">
                <span className="absolute -left-2.5 flex items-center justify-center w-3 h-3 bg-blue-500 rounded-full ring-2 ring-white group-hover:ring-blue-300 transition" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <Link href={`/dashboard/applications/${app.application_id}`} className="font-semibold text-blue-700 hover:underline">
                    {app.jobpostings.title}
                  </Link>
                  <span className="text-gray-500 text-sm truncate max-w-[120px]">@ {app.jobpostings.users.vendorprofile.company_name}</span>
                  {/* Job status badge, application status badge, applicant count, and time ago can be restored here as before */}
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
            );
          })}
        </ol>
      )}
      {applications.length > 0 && !loading && (
        <div className="flex justify-end mt-2">
          <Link href="/dashboard/applications" className="text-sm text-blue-600 hover:underline font-medium">View all activity →</Link>
        </div>
      )}
    </section>
  );
}
