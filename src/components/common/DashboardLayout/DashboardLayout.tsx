"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "../Navbar/Navbar";
import { Sidebar } from "./Sidebar";


export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Only show Navbar for job seekers */}
      {user?.role !== "vendor" && <Navbar />}
      <div className="flex">
        <Sidebar userRole={user?.role as "job_seeker" | "vendor"} />
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
