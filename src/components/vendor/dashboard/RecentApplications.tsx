import { useEffect, useState } from "react";

type Application = {
  application_id: number;
  applied_at: string;
  users: { name: string; email: string };
  jobpostings: { title: string };
};

export function RecentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      const res = await fetch("/api/vendor/applications");
      if (res.ok) {
        setApplications(await res.json());
      }
      setLoading(false);
    };
    fetchApplications();
  }, []);

  return (
    <div className="bg-white border-l-4 border-blue-600 relative p-4 sm:p-6 rounded-2xl shadow w-full overflow-hidden">
      <div className="border-b pb-3 sm:pb-4 mb-3 sm:mb-4">
        <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
          Recent Applications
        </h2>
      </div>
      <div className="space-y-3 sm:space-y-4">
        {loading ? (
          <div className="text-gray-500 text-sm">Loading...</div>
        ) : applications.length === 0 ? (
          <div className="text-gray-500 text-sm">No applications found.</div>
        ) : (
          applications.slice(0, 5).map((app) => (
            <div
              key={app.application_id}
              className="p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                  <div className="text-sm sm:text-base font-semibold text-gray-900 break-words line-clamp-1">
                    {app.users.name}
                  </div>
                  <div className="text-xs sm:text-sm text-blue-600 break-words line-clamp-1">
                    ({app.users.email})
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">
                  {new Date(app.applied_at).toLocaleString()}
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-700">
                Applied for:{" "}
                <span className="font-medium text-gray-900 break-words line-clamp-2">
                  {app.jobpostings.title}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
