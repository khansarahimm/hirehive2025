 "use client";

 import { useAuth } from "@/contexts/AuthContext";
 import { DashboardLayout } from "@/components/common/DashboardLayout/DashboardLayout";
 import { JobSeekerDashboard } from "@/components/job-seeker/dashboard/JobSeekerDashboard";
 import { VendorDashboard } from "@/components/vendor/dashboard/VendorDashboard";

 export default function DashboardPage() {
   const { user } = useAuth();

   console.log("Current user role:", user?.role);

   return (
     <DashboardLayout>
       {user?.role === "job_seeker" ? (
         <JobSeekerDashboard />
       ) : user?.role === "vendor" ? (
         <VendorDashboard />
       ) : (
         <div>Loading...</div>
       )}
     </DashboardLayout>
   );
 }