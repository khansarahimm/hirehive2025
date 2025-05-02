"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { VendorProfileView } from "@/components/vendor/profile/VendorProfileView";
import { Sidebar } from "@/components/common/DashboardLayout/Sidebar";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { VendorProfileFormData } from "@/types/vendor/vendorTypes";

export default function VendorProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<VendorProfileFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Redirect if not logged in or not a vendor
    if (!user) {
      router.push("/login");
      return;
    }

    if (user.role !== "vendor") {
      router.push("/dashboard");
      return;
    }

    // Fetch vendor profile
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/vendor/profile");
        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        } else {
          throw new Error("Failed to fetch profile");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        setError("Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, router]);

  const handleUpdateProfile = async (
    updatedData: Partial<VendorProfileFormData>
  ) => {
    try {
      const response = await fetch("/api/vendor/updateProfile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...updatedData,
          user_id: user?.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedProfile = await response.json();
      setProfile(updatedProfile);
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar userRole="vendor" />

      <main className="flex-1 overflow-y-auto">
        <div className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center text-sm text-gray-500 mb-6">
            <Link href="/dashboard" className="hover:text-blue-600">
              Dashboard
            </Link>
            <span className="mx-2">
              <FiChevronRight size={16} />
            </span>
            <span className="text-gray-700">Company Profile</span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
              role="alert"
            >
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          ) : profile ? (
            <VendorProfileView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}
