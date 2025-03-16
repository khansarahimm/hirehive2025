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

export function VendorDashboard() {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Fetch vendor profile data
    const fetchProfileData = async () => {
      try {
        const response = await fetch("/api/vendor/profile", {
          credentials: "include", // Include cookies in the request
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
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {!isLoading && <ProfileProgress profileData={profileData} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ActiveJobsCard />
        <ApplicationsCard />
        <ProfileViewsCard />
      </div>

      {!isLoading && profileData && (
        <CompanyOverview profileData={profileData} />
      )}

      <RecentApplications />

      <Link
        href="/vendor/jobs"
        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
      >
        <FiBriefcase className="mr-2" />
        <span>Manage Jobs</span>
      </Link>
    </div>
  );
}
