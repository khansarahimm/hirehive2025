import { ActiveJobsCard } from "./ActiveJobsCard";
import { ApplicationsCard } from "./ApplicationsCard";
import { ProfileViewsCard } from "./ProfileViewsCard";
import { RecentApplications } from "./RecentApplications";

export function VendorDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ActiveJobsCard />
        <ApplicationsCard />
        <ProfileViewsCard />
      </div>
      <RecentApplications />
    </div>
  );
}
