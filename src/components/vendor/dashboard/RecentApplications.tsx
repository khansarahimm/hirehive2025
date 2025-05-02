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
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-medium mb-4">Recent Applications</h2>
      <div className="space-y-4">
        {loading ? (
          <div>Loading...</div>
        ) : applications.length === 0 ? (
          <div className="text-gray-500">No applications found.</div>
        ) : (
          applications.slice(0, 5).map((app) => (
            <div key={app.application_id} className="p-3 border rounded">
              <div className="font-semibold">
                {app.users.name} ({app.users.email})
              </div>
              <div className="text-sm text-gray-600">
                Applied for: {app.jobpostings.title}
              </div>
              <div className="text-xs text-gray-400">
                On: {new Date(app.applied_at).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
