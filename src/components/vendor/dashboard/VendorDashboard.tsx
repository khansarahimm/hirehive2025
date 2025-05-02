import { useEffect, useState } from "react";
import { ActiveJobsCard } from "./ActiveJobsCard";
import { ApplicationsCard } from "./ApplicationsCard";
import { ProfileViewsCard } from "./ProfileViewsCard";
import { RecentApplications } from "./RecentApplications";
import { ProfileProgress } from "../profile/ProfileProgress";
import { CompanyOverview } from "./CompanyOverview";
import { useAuth } from "@/contexts/AuthContext";
import { FiBriefcase } from "react-icons/fi";
import Link from "next/link";
import JobCard from "../jobs/JobCard";

export function VendorDashboard() {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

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

  return (
    <div className="space-y-6 px-4 py-4 md:px-6 text-black">
      {/* Heading */}
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {/* Profile Progress */}
      {!isLoading && <ProfileProgress profileData={profileData} />}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border rounded-md shadow-sm p-3 hover:shadow-md transition">
          <ActiveJobsCard />
        </div>
        <div className="bg-white border rounded-md shadow-sm p-3 hover:shadow-md transition">
          <ApplicationsCard />
        </div>
        <div className="bg-white border rounded-md shadow-sm p-3 hover:shadow-md transition">
          <ProfileViewsCard />
        </div>
      </div>

      {/* Company Overview */}
      {!isLoading && profileData && (
        <div className="bg-white border rounded-md shadow-sm p-4 hover:shadow-md transition">
          <CompanyOverview profileData={profileData} />
        </div>
      )}

      {/* Recent Applications */}
      <div className="bg-white border rounded-md shadow-sm p-4 hover:shadow-md transition">
        <RecentApplications />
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
