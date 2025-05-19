// src/app/vendor/dashboard/page.tsx
"use client";
import { VendorDashboard } from "@/components/vendor/dashboard/VendorDashboard";
import { DashboardLayout } from "@/components/common/DashboardLayout/DashboardLayout";

export default function VendorDashboardPage() {

  return (
    <DashboardLayout>

      <VendorDashboard />
    </DashboardLayout>
  );
}
