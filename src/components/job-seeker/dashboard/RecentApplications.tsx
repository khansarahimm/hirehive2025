import { useEffect, useState } from "react";
import { formatDistanceToNow } from "@/utils/dateUtils";
import { FiMapPin, FiDollarSign, FiBriefcase, FiEye } from "react-icons/fi";
import Link from "next/link";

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
  };
};

export function RecentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Recent Applications</h2>
        <Link 
          href="/dashboard/applications"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View all →
        </Link>
      </div>
      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : applications.length === 0 ? (
        <div className="text-gray-400">No applications found.</div>
      ) : (
        <div className="space-y-4">
          {applications.slice(0, 5).map((app) => (
            <div key={app.application_id} className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between hover:shadow transition-shadow">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-blue-700 font-semibold flex items-center gap-1">
                    <FiMapPin className="inline w-4 h-4" />
                    {app.jobpostings.location}
                  </span>
                  <span className="text-blue-500 font-semibold flex items-center gap-1">
                    <FiDollarSign className="inline w-4 h-4" />
                    ${app.jobpostings.salary_min.toLocaleString()} - ${app.jobpostings.salary_max.toLocaleString()}
                  </span>
                  <span className="text-blue-700 font-semibold flex items-center gap-1">
                    <FiBriefcase className="inline w-4 h-4" />
                    {app.jobpostings.job_type}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Applied {formatDistanceToNow(new Date(app.application_date))} ago
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${app.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      app.status === 'accepted' ? 'bg-green-100 text-green-700' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'}`}
                >
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
                <Link
                  href={`/dashboard/applications/${app.application_id}`}
                  className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <FiEye className="w-4 h-4 mr-1.5" />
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
