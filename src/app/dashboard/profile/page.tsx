'use client';

import { JobSeekerProfile } from '@/components/job-seeker/dashboard/JobSeekerProfile';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-2 text-sm text-gray-600">
            Manage your profile information and increase your chances of getting hired.
          </p>
        </div>
        <JobSeekerProfile />
      </div>
    </div>
  );
} 