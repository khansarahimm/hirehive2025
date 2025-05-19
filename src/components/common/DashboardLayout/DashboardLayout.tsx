// src/components/common/DashboardLayout/DashboardLayout.tsx
"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Sidebar } from "./Sidebar";
import { useState } from "react";
import { FiMenu } from "react-icons/fi";
import { VendorNavbar } from "../../../components/vendor/navbar/VendorNavbar"; // ✅ import
import { JobSeekerNavbar } from "../../../components/common/Navbar/JobSeekerNavbar"; // Add this import

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top bar for small screens */}
      <header className="sm:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600"
          aria-label="Open sidebar menu"
        >
          <FiMenu className="w-6 h-6" />
        </button>
        <span className="ml-4 text-lg font-semibold text-gray-900">
          Dashboard
        </span>
      </header>

      {/* Show appropriate navbar based on user role */}
      {user?.role === "vendor" && <VendorNavbar />}
      {user?.role === "job_seeker" && <JobSeekerNavbar />}

      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="hidden sm:block">
          <Sidebar
            userRole={user?.role as "job_seeker" | "vendor"}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            // Sidebar will be fixed, so no need for sticky here
          />
        </div>

        {/* Main content */}
        <main className="flex-1 bg-gray-50 pt-16 pl-0 sm:pl-64">
          <div className="px-4 sm:px-6 py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
