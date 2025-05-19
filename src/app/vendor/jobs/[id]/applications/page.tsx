"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiMail, FiUser, FiCalendar, FiArrowLeft } from "react-icons/fi";

interface Application {
  application_id: number;
  application_date: string;
  status: string;
  users: {
    name: string;
    email: string;
  };
}

export default function VendorJobApplicationsPage({
  params,
}: {
  params: { id: string };
}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        console.log("Fetching applications for job_id:", params.id);
        const res = await fetch(`/api/vendor/jobs/${params.id}/applications`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          console.log("API response:", data);
          setApplications(data);
        } else {
          setError("Failed to fetch applications");
          const errData = await res.json().catch(() => null);
          if (errData && errData.message) setError(errData.message);
        }
      } catch (e) {
        setError("Failed to fetch applications");
        console.error("Error fetching applications:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [params.id]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        Loading...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => router.push("/vendor/dashboard")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 group"
        >
          <FiArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Jobs
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          Applications for This Job
        </h1>
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center">
          <div className="flex items-center gap-2">
            <label
              htmlFor="status"
              className="text-sm font-medium text-gray-700"
            >
              Status:
            </label>
            <select
              id="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              placeholder="Search applicant name or email..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {applications.length === 0 ? (
          <div className="text-gray-400">
            No applications found for this job.
            <br />
            <pre className="text-xs text-gray-400 bg-gray-100 rounded p-2 mt-2">
              {JSON.stringify(applications, null, 2)}
            </pre>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-2xl shadow border border-gray-100">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">
                    Applicant
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">
                    Applied On
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {applications
                  .filter(
                    (app) =>
                      statusFilter === "all" || app.status === statusFilter
                  )
                  .filter((app) => {
                    const q = search.toLowerCase();
                    return (
                      app.users.name.toLowerCase().includes(q) ||
                      app.users.email.toLowerCase().includes(q)
                    );
                  })
                  .map((app) => (
                    <tr
                      key={app.application_id}
                      className="border-t border-gray-100 hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                        <FiUser className="w-4 h-4 text-gray-500" />{" "}
                        {app.users.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                        <FiMail className="w-4 h-4 text-gray-500" />{" "}
                        {app.users.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                        <FiCalendar className="w-4 h-4 text-gray-500" />{" "}
                        {new Date(app.application_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                            app.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : app.status === "accepted"
                              ? "bg-green-100 text-green-800"
                              : app.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {app.status.charAt(0).toUpperCase() +
                            app.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={`/vendor/applications/${app.application_id}`}
                          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
                        >
                          View Details
                        </a>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
