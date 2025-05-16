import { useEffect, useState } from "react";
import { ActiveJobsCard } from "./ActiveJobsCard";
import { ApplicationsCard } from "./ApplicationsCard";
import { JobExpiryAlertsCard } from "./JobExpiryAlertsCard";
import { RecentApplications } from "./RecentApplications";
import { ProfileProgress } from "../profile/ProfileProgress";
import { CompanyOverview } from "./CompanyOverview";
import { useAuth } from "@/contexts/AuthContext";
import { FiBriefcase, FiUser, FiTrendingUp, FiClock, FiArrowUpRight, FiArrowDownRight, FiPlus, FiMail, FiEye, FiDownload, FiBell } from "react-icons/fi";
import Link from "next/link";
import JobCard from "../jobs/JobCard";
import { JobData } from "@/types/job/jobTypes";
import { StatCard } from "@/components/common/DashboardLayout/StatCard";
import { RecentActivityFeed } from "./RecentActivityFeed";

// Add this type above the component
interface VendorProfileData {
  logo?: string | null;
  company_name?: string | null;
  // Add other fields as needed
}

export function VendorDashboard() {
  const [profileData, setProfileData] = useState<VendorProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const [allJobs, setAllJobs] = useState<JobData[]>([]);
  const [activeJobsCount, setActiveJobsCount] = useState(0);
  const [applications, setApplications] = useState<any[]>([]);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [expiringJobsCount, setExpiringJobsCount] = useState(0);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await fetch("/api/vendor/profile", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setProfileData(data);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (user) {
      fetchProfileData();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const fetchAllJobs = async () => {
      try {
        const response = await fetch("/api/vendor/jobs");
        if (response.ok) {
          const data: JobData[] = await response.json();
          setAllJobs(data);
          setActiveJobsCount(data.filter((job) => job.status === "active").length);
          // Expiring jobs
          const now = new Date();
          const in7Days = new Date();
          in7Days.setDate(now.getDate() + 7);
          setExpiringJobsCount(
            data.filter((job) => {
              if (!job.expiry_date) return false;
              const expiry = new Date(job.expiry_date);
              return expiry > now && expiry <= in7Days;
            }).length
          );
        } else {
          setAllJobs([]);
          setActiveJobsCount(0);
        }
      } catch (error) {
        setAllJobs([]);
        setActiveJobsCount(0);
        setExpiringJobsCount(0);
        console.error("Error fetching all jobs:", error);
      }
    };
    if (user) {
      fetchAllJobs();
    }
  }, [user]);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch("/api/vendor/applications");
        if (response.ok) {
          const data = await response.json();
          setApplications(data);
          setApplicationsCount(data.length);
        } else {
          setApplications([]);
          setApplicationsCount(0);
        }
      } catch (error) {
        setApplications([]);
        setApplicationsCount(0);
        console.error("Error fetching applications:", error);
      }
    };
    fetchApplications();
  }, []);

  // Stat cards with real data
  const statCards = [
    {
      title: "Active Jobs",
      value: activeJobsCount,
      icon: <FiBriefcase className="w-6 h-6 text-[#b191fa]" />,
      trend: "+12.4%",
      trendColor: "text-green-400",
      trendIcon: <FiArrowUpRight className="inline w-4 h-4" />,
      sub: "from previous month",
    },
    {
      title: "New Applications",
      value: applicationsCount,
      icon: <FiUser className="w-6 h-6 text-[#5f6cff]" />,
      trend: "+8.5%",
      trendColor: "text-green-400",
      trendIcon: <FiArrowUpRight className="inline w-4 h-4" />,
      sub: "from previous month",
    },
    {
      title: "Interviews Scheduled",
      value: 0, // Placeholder, replace with real data if available
      icon: <FiTrendingUp className="w-6 h-6 text-[#b191fa]" />,
      trend: "+0%",
      trendColor: "text-green-400",
      trendIcon: <FiArrowUpRight className="inline w-4 h-4" />,
      sub: "from previous month",
    },
    {
      title: "Time to Fill",
      value: "-",
      icon: <FiClock className="w-6 h-6 text-[#5f6cff]" />,
      trend: "+0d",
      trendColor: "text-red-400",
      trendIcon: <FiArrowDownRight className="inline w-4 h-4" />,
      sub: "from previous month",
    },
  ];

  return (
    <div className="space-y-8 px-4 py-8 md:px-8 bg-gray-50 min-h-screen text-gray-900 font-sans">
      {/* Header: Welcome Card and Post Job Button */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl shadow p-6 w-full md:w-auto">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">
            {profileData?.logo ? (
              <img src={profileData.logo} alt="Company Logo" className="w-12 h-12 rounded-full object-cover" />
            ) : (
              profileData?.company_name ? profileData.company_name[0] : 'C'
            )}
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">Welcome{profileData?.company_name ? `, ${profileData.company_name}` : ''}!</div>
            <div className="text-gray-500 text-sm">Manage your hiring and company profile in one place.</div>
          </div>
        </div>
        {/* Notification Bell */}
        <div className="relative">
          <button
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors relative"
            aria-label="View notifications"
          >
            <FiBell className="h-6 w-6" />
            {/* Add badge if you have unread notifications */}
            {/* <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span> */}
          </button>
        </div>
      </div>

      {/* Profile Progress Card (full width, top) */}
      <div className="mb-8">
        <ProfileProgress profileData={profileData} />
      </div>

      {/* Your Posted Jobs - now full width, no right column */}
      <div className="flex flex-col gap-8">
        <div className="bg-white border border-gray-100 rounded-2xl shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Posted Jobs</h2>
            <Link href="/vendor/jobs/create" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium shadow hover:bg-blue-700 transition text-sm">
              + Post Job
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-base">
              <thead>
                <tr className="text-gray-600 border-b border-gray-100 text-base font-normal">
                  <th className="py-3 px-3 text-left">Job Title</th>
                  <th className="py-3 px-3 text-left">Location</th>
                  <th className="py-3 px-3 text-left">Applications</th>
                  <th className="py-3 px-3 text-left">Status</th>
                  <th className="py-3 px-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allJobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400 text-base">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-4xl">📄</span>
                        <span>You haven't posted any jobs yet.</span>
                        <Link href="/vendor/jobs/create" className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium shadow hover:bg-blue-700 transition text-base">
                          + Post your first job
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  allJobs.map((job) => (
                    <tr key={job.job_id} className="border-b border-gray-100 hover:bg-gray-50 transition text-base">
                      <td className="py-3 px-3 text-gray-900">{job.title}</td>
                      <td className="py-3 px-3 text-gray-700">{job.location || '-'}</td>
                      <td className="py-3 px-3 text-gray-700">
                        <a
                          href={`/vendor/jobs/${job.job_id}/applications`}
                          className="text-blue-600 hover:underline font-semibold"
                        >
                          {job._count?.jobapplications ?? 0} Application{(job._count?.jobapplications ?? 0) === 1 ? '' : 's'}
                        </a>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-3 py-1 rounded-full text-sm
                          ${job.status === 'active' ? 'bg-green-100 text-green-700' :
                            job.status === 'expired' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'}`}
                        >
                          {job.status ? job.status.charAt(0).toUpperCase() + job.status.slice(1) : 'Unknown'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Link href={`/vendor/jobs/edit/${job.job_id}`} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg font-medium hover:bg-blue-100 transition text-sm mr-2">Edit</Link>
                        <Link href={`/jobs/${job.job_id}`} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition text-sm">View</Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <RecentActivityFeed />
    </div>
  );
}
