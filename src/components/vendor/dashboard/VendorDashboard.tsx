import { useEffect, useState } from "react";
import { ActiveJobsCard } from "./ActiveJobsCard";
import { ApplicationsCard } from "./ApplicationsCard";
import { JobExpiryAlertsCard } from "./JobExpiryAlertsCard";
import { RecentApplications } from "./RecentApplications";
import { ProfileProgress } from "../profile/ProfileProgress";
import { CompanyOverview } from "./CompanyOverview";
import { useAuth } from "@/contexts/AuthContext";
import { FiBriefcase } from "react-icons/fi";
import Link from "next/link";
import JobCard from "../jobs/JobCard";
import { JobData } from "@/types/job/jobTypes";


export function VendorDashboard() {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const [recentJobs, setRecentJobs] = useState<JobData[]>([]);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [expiringJobsCount, setExpiringJobsCount] = useState(0);
  const [allJobs, setAllJobs] = useState<JobData[]>([]);
  const [activeJobsCount, setActiveJobsCount] = useState(0);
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
    const fetchRecentJobs = async () => {
      try {
        const response = await fetch("/api/vendor/jobs");
        if (response.ok) {
          const data: JobData[] = await response.json();

          // Sort by job created_at or job_id DESC to get latest first
          const sorted = data.sort((a, b) => b.job_id - a.job_id); // assuming job_id increases with new jobs
          setRecentJobs(sorted.slice(0, 3)); // Show latest 3 jobs
        } else {
          console.error("Failed to fetch jobs");
        }
      } catch (error) {
        console.error("Error fetching recent jobs:", error);
      }
    };

    fetchRecentJobs();
  }, []);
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
          setApplicationsCount(
            data.reduce(
              (sum, job) => sum + (job._count?.jobapplications || 0),
              0
            )
          );

          // Handle expiring jobs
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
          setApplicationsCount(0);
        }
      } catch (error) {
        setAllJobs([]);
        console.error("Error fetching all jobs:", error);
        setActiveJobsCount(0);
        setApplicationsCount(0);
         setExpiringJobsCount(0);
        
      }
    };

    fetchAllJobs();
  }, []);

  return (
    <div className="space-y-6 px-4 py-4 md:px-6 text-black">
      {/* Heading */}
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {/* Profile Progress */}
      {!isLoading && <ProfileProgress profileData={profileData} />}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
          <ActiveJobsCard count={activeJobsCount} />
        </div>
        <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
          <ApplicationsCard count={applicationsCount} />
        </div>
        <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
          {" "}
          <JobExpiryAlertsCard count={expiringJobsCount} />
        </div>
      </div>

      {/* Company Overview */}
      {!isLoading && profileData && (
        <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
          <CompanyOverview profileData={profileData} />
        </div>
      )}

      {/* Recent Applications */}
      <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
        {" "}
        <RecentApplications />
      </div>
      {/* Recent Jobs Section */}
      <div className="bg-white border border-gray-300 rounded-xl shadow-lg p-4 transition">
        <h2 className="text-lg font-semibold mb-4">Recent Jobs</h2>

        {recentJobs.length === 0 ? (
          <p className="text-gray-500">No recent jobs found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentJobs.map((job) => (
              <JobCard key={job.job_id} job={job} onDelete={() => {}} />
            ))}
          </div>
        )}
      </div>

      {/* Manage Jobs Link */}
      <Link
        href="/vendor/jobs"
        className="flex items-center text-base font-medium text-black hover:underline mt-2"
      >
        <FiBriefcase className="mr-2" />
        <span>Manage Jobs</span>
      </Link>
    </div>
  );
}
