import { useEffect, useState } from "react";
import { formatDistanceToNow } from "@/utils/dateUtils";
import { FiMapPin, FiDollarSign, FiBriefcase } from "react-icons/fi";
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
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium">Recent Applications</h2>
        <Link 
          href="/dashboard/applications"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View all →
        </Link>
      </div>
      <div className="space-y-4">
        {loading ? (
          <div>Loading...</div>
        ) : applications.length === 0 ? (
          <div className="text-gray-500">No applications found.</div>
        ) : (
          applications.slice(0, 5).map((app) => (
            <div key={app.application_id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{app.jobpostings.title}</h3>
                  <p className="text-sm text-gray-600">{app.jobpostings.users.vendorprofile.company_name}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                  app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <FiMapPin className="w-4 h-4 mr-1" />
                  <span>{app.jobpostings.location}</span>
                </div>
                <div className="flex items-center">
                  <FiDollarSign className="w-4 h-4 mr-1" />
                  <span>
                    ${app.jobpostings.salary_min.toLocaleString()} - ${app.jobpostings.salary_max.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center">
                  <FiBriefcase className="w-4 h-4 mr-1" />
                  <span>{app.jobpostings.job_type}</span>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                Applied {formatDistanceToNow(new Date(app.application_date))} ago
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
