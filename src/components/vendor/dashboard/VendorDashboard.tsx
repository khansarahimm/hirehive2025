import { useEffect, useState } from "react";
import { ActiveJobsCard } from "./ActiveJobsCard";
import { ApplicationsCard } from "./ApplicationsCard";
import { JobExpiryAlertsCard } from "./JobExpiryAlertsCard";
import { RecentApplications } from "./RecentApplications";
import { ProfileProgress } from "../profile/ProfileProgress";

import { CompanyOverview } from "./CompanyOverview";
import { useAuth } from "@/contexts/AuthContext";
import {
  FiBriefcase,
  FiUser,
  FiTrendingUp,
  FiClock,
  FiArrowUpRight,
  FiArrowDownRight,
  FiPlus,
  FiMail,
  FiEye,
  FiDownload,
  FiBell,
} from "react-icons/fi";
import Link from "next/link";
import JobCard from "../jobs/JobCard";
import { JobData } from "@/types/job/jobTypes";
import { StatCard } from "@/components/common/DashboardLayout/StatCard";
import { RecentActivityFeed } from "./RecentActivityFeed";
import WelcomeCard from "../dashboard/WelcomeCard";
import PostedJobs from "./PostedJobs";

// Add this type above the component
interface VendorProfileData {
  logo?: string | null;
  company_name?: string | null;
  // Add other fields as needed
}

export function VendorDashboard() {
  const [profileData, setProfileData] = useState<VendorProfileData | null>(
    null
  );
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
          setActiveJobsCount(
            data.filter((job) => job.status === "active").length
          );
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

  return (
    <div className="space-y-8 px-4 py-8 md:px-8 bg-gray-50 min-h-screen text-gray-900 font-sans">
      {/* Header: Welcome Card and Post Job Button */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl shadow p-6 w-full md:w-auto">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">
            {profileData?.logo ? (
              <img
                src={profileData.logo}
                alt="Company Logo"
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : profileData?.company_name ? (
              profileData.company_name[0]
            ) : (
              "C"
            )}
          </div>
          <div>
            <div className="text-xl font-bold text-gray-900">
              Welcome
              {profileData?.company_name ? `, ${profileData.company_name}` : ""}
              !
            </div>
            <div className="text-gray-500 text-sm">
              Manage your hiring and company profile in one place.
            </div>
          </div>
        </div>
      </div>

      {/* Profile Progress Card (full width, top) */}
      <div className="mb-8 border-l-4 border-blue-600 rounded-2xl hover:shadow-lg transition-all duration-400 cursor-pointer">
        <ProfileProgress profileData={profileData} />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        <ActiveJobsCard count={activeJobsCount} />

        <ApplicationsCard count={applicationsCount} />

        <JobExpiryAlertsCard count={expiringJobsCount} />
      </div>

      {/* Recent Applications */}
      
      
        <RecentApplications />
      

      {/* Your Posted Jobs */}
      <div className="flex flex-col gap-8">
        <PostedJobs allJobs={allJobs} />
      </div>

      {/* Recent Activity Feed */}
      <RecentActivityFeed />
    </div>
  );
}
