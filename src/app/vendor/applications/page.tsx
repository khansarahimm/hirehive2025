'use client';

import { useEffect, useState } from 'react';
import { FiMail, FiUser, FiBriefcase, FiCalendar } from 'react-icons/fi';

interface Application {
  application_id: number;
  application_date: string;
  status: string;
  users: {
    name: string;
    email: string;
  };
  jobpostings: {
    title: string;
  };
}

export default function VendorApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/vendor/applications', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setApplications(data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Applications to Your Jobs</h1>
        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : applications.length === 0 ? (
          <div className="text-gray-400">No applications found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-2xl shadow border border-gray-100">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Job Title</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Applicant</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Applied On</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.application_id} className="border-t border-gray-100 hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 flex items-center gap-2">
                      <FiBriefcase className="w-4 h-4 text-blue-600" /> {app.jobpostings.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                      <FiUser className="w-4 h-4 text-gray-500" /> {app.users.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                      <FiMail className="w-4 h-4 text-gray-500" /> {app.users.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap flex items-center gap-2">
                      <FiCalendar className="w-4 h-4 text-gray-500" /> {new Date(app.application_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                        app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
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