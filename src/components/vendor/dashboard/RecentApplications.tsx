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
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl p-0">
      <div className="px-6 pt-6 pb-2 border-b border-white/10">
        <h2 className="text-xl font-bold text-white tracking-wide">Recent Applications</h2>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {loading ? (
            <div className="text-[#b3b6d4]">Loading...</div>
          ) : applications.length === 0 ? (
            <div className="text-[#b3b6d4]">No applications found.</div>
          ) : (
            applications.slice(0, 5).map((app) => (
              <div key={app.application_id} className="p-4 bg-white/10 border border-white/10 rounded-xl shadow flex flex-col gap-1">
                <div className="font-semibold text-white">
                  {app.users.name} <span className="text-[#b191fa]">({app.users.email})</span>
                </div>
                <div className="text-sm text-[#b3b6d4]">
                  Applied for: <span className="text-white">{app.jobpostings.title}</span>
                </div>
                <div className="text-xs text-[#b3b6d4]">
                  On: {new Date(app.applied_at).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
