"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ProfileForm } from "@/components/vendor/profile/ProfileForm";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function VendorProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center text-sm text-gray-500 mb-6">
        <Link href="/dashboard" className="hover:text-blue-600">
          Dashboard
        </Link>
        <span className="mx-2">
          <FiChevronRight size={16} />
        </span>
        <span className="text-gray-700">Company Profile</span>
      </div>

      <ProfileForm initialData={profile} userId={user?.id} />
    </div>
  );
}
