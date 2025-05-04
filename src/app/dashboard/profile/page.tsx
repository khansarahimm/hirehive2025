'use client';

import { JobSeekerProfile } from '@/components/job-seeker/dashboard/JobSeekerProfile';

export default function ProfilePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#0d1117]">My Profile</h1>
        <p className="mt-2 text-sm text-[#6e7681]">
          Manage your profile information and increase your chances of getting hired.
        </p>
      </div>
      <JobSeekerProfile />
    </div>
  );
} 