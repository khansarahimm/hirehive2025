"use client";

import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/common/DashboardLayout/DashboardLayout";
import { JobSeekerDashboard } from "@/components/job-seeker/dashboard/JobSeekerDashboard";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user?.role === "vendor") {
      router.push("/vendor/dashboard");
    }
  }, [user, router]);

  if (isLoading) return <div>Loading...</div>;
  if (!user) return <div>Please log in to view your dashboard.</div>;
  if (user.role === "vendor") return null; // or a loading spinner

  return (
    <DashboardLayout>
      <JobSeekerDashboard />
    </DashboardLayout>
  );
}
