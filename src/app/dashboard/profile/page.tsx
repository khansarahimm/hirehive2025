'use client';

import { JobSeekerProfile } from '@/components/job-seeker/dashboard/JobSeekerProfile';
import { DashboardLayout } from '@/components/common/DashboardLayout/DashboardLayout';

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="w-full px-4 sm:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-2 text-sm text-gray-600">
            Manage your profile information and increase your chances of getting hired.
          </p>
        </div>
        <JobSeekerProfile />
      </div>
    </DashboardLayout>
  );
} 