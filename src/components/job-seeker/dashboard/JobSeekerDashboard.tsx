import { ApplicationsCard } from './ApplicationsCard';
import { SavedJobsCard } from './SavedJobsCard';
import { ProfileViewsCard } from './ProfileViewsCard';
import { RecentApplications } from './RecentApplications';

export function JobSeekerDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ApplicationsCard />
        <SavedJobsCard />
        <ProfileViewsCard />
      </div>
      <RecentApplications />
    </div>
  );
} 