import { useEffect, useState } from "react";
import { ApplicationsCard } from './ApplicationsCard';
import { ProfileViewsCard } from './ProfileViewsCard';
import { RecentApplications } from './RecentApplications';
import { JobCard } from "../JobCard";
import { StatCard } from '@/components/common/DashboardLayout/StatCard';
import { FiTrendingUp, FiCalendar, FiAward, FiUser, FiCheckCircle, FiBell, FiDollarSign, FiGlobe, FiBriefcase } from 'react-icons/fi';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface Job {
  job_id: number;
  title: string;
  location: string;
  job_type: string;
  salary_min: number;
  salary_max: number;
  expiry_date: Date;
  posted_date: Date;
  status: string;
  jobcategories: {
    name: string;
  } | null;
  users: {
    vendorprofile: {
      company_name: string;
      logo: string | null;
    };
  };
}

interface Profile {
  education: string | null;
  experience: string | null;
  resume: string | null;
  photo: string | null;
  phone: string | null;
  linkedin: string | null;
  website: string | null;
  skills: string | null;
  location: string | null;
  bio: string | null;
  users: {
    name: string;
    email: string;
  };
}

export function JobSeekerDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Profile completion state
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Mock notifications data - replace with actual data from your backend
  const notifications = [
    { id: 1, title: "New job match", message: "Senior Developer position at Google matches your profile", time: "2h ago", read: false },
    { id: 2, title: "Application viewed", message: "Your application for Frontend Developer was viewed", time: "5h ago", read: false },
    { id: 3, title: "Profile update", message: "Your profile was viewed 5 times this week", time: "1d ago", read: true },
  ];
  const unreadCount = notifications.filter(n => !n.read).length;
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch("/api/jobs");
        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }
        const data = await response.json();
        setJobs(data.slice(0, 6)); // Show 6 jobs in 3x2 grid
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/jobseeker/profile', {
          credentials: 'include',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
          },
        });
        if (!response.ok) return;
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        // ignore
      } finally {
        setProfileLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Real profile completion calculation
  const PROFILE_FIELDS = [
    { key: 'education', label: 'Education' },
    { key: 'experience', label: 'Experience' },
    { key: 'resume', label: 'Resume' },
    { key: 'photo', label: 'Profile Photo' },
    { key: 'phone', label: 'Phone Number' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'website', label: 'Website' },
    { key: 'skills', label: 'Skills' },
    { key: 'location', label: 'Location' },
    { key: 'bio', label: 'Bio' },
  ];
  const getProfileCompletion = (profile: Profile | null) => {
    if (!profile) return { percent: 0, completed: [], missing: PROFILE_FIELDS };
    const completed = PROFILE_FIELDS.filter(f => profile[f.key as keyof Profile] && String(profile[f.key as keyof Profile]).trim() !== '');
    const missing = PROFILE_FIELDS.filter(f => !profile[f.key as keyof Profile] || String(profile[f.key as keyof Profile]).trim() === '');
    const percent = Math.round((completed.length / PROFILE_FIELDS.length) * 100);
    return { percent, completed, missing };
  };
  const { percent: completionPercentage, completed: completedFields, missing: missingFields } = getProfileCompletion(profile);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Personalized Greeting */}
      <div className="px-6 pt-8 pb-2">
        <h1 className="text-2xl font-bold text-gray-900">
          {profile?.users?.name ? `Welcome back, ${profile.users.name}!` : 'Welcome to your dashboard!'}
        </h1>
        <p className="text-gray-600 mt-1 text-base">Here's a snapshot of your job search journey.</p>
      </div>
      <div className="space-y-10">
        {/* Welcome Section with Profile Completion */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-7 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Profile Completion</h2>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-md hover:shadow-lg transition-shadow duration-300">
            {/* Concise, strong profile completion */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FiCheckCircle className={`w-6 h-6 ${completionPercentage === 100 ? 'text-green-500' : 'text-blue-600'} flex-shrink-0`} />
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">Profile Progress</h3>
                {completionPercentage === 100 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-green-600 text-white text-xs font-bold flex items-center gap-1 animate-pulse">
                    <FiAward className="w-4 h-4" /> 100%
                  </span>
                )}
              </div>
              <span className={`text-base font-bold ${completionPercentage === 100 ? 'text-green-600' : 'text-blue-600'} whitespace-nowrap`}>
                {profileLoading ? '...' : `${completedFields.length}/${PROFILE_FIELDS.length} steps`}
              </span>
            </div>
            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-gradient-to-r from-blue-600 via-purple-500 to-green-400 rounded-full transition-all duration-700"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            {completionPercentage < 100 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {missingFields.map((field) => (
                  <span key={field.key} className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium border border-gray-200">
                    <FiUser className="w-3.5 h-3.5 mr-1 text-gray-400" /> {field.label}
                  </span>
                ))}
                <Link
                  href="/dashboard/profile"
                  className="ml-auto text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1 rounded shadow transition whitespace-nowrap"
                >
                  Complete Now
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Insights Row */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-7 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Job Market Insights</h2>
          </div>
          <div className="w-full flex flex-row gap-4 overflow-x-auto py-4 px-2">
            {/* Pill 1: Trending Jobs */}
            <div className="bg-blue-600 flex items-center gap-3 rounded-2xl px-6 py-4 min-w-[220px] text-white font-bold transition-transform duration-500 hover:scale-105 cursor-pointer">
              <span className="text-3xl"><FiTrendingUp /></span>
              <div>
                <div className="text-lg font-bold leading-tight">12,000+</div>
                <div className="text-sm font-medium opacity-80">React jobs</div>
              </div>
            </div>
            {/* Pill 2: Salary */}
            <div className="bg-green-600 flex items-center gap-3 rounded-2xl px-6 py-4 min-w-[220px] text-white font-bold transition-transform duration-500 hover:scale-105 cursor-pointer">
              <span className="text-3xl"><FiDollarSign /></span>
              <div>
                <div className="text-lg font-bold leading-tight">$92k</div>
                <div className="text-sm font-medium opacity-80">Avg. salary</div>
              </div>
            </div>
            {/* Pill 3: Remote Jobs */}
            <div className="bg-purple-600 flex items-center gap-3 rounded-2xl px-6 py-4 min-w-[220px] text-white font-bold transition-transform duration-500 hover:scale-105 cursor-pointer">
              <span className="text-3xl"><FiGlobe /></span>
              <div>
                <div className="text-lg font-bold leading-tight">38%</div>
                <div className="text-sm font-medium opacity-80">Remote jobs</div>
              </div>
            </div>
            {/* Pill 4: Top Companies */}
            <div className="bg-yellow-500 flex items-center gap-3 rounded-2xl px-6 py-4 min-w-[220px] text-white font-bold transition-transform duration-500 hover:scale-105 cursor-pointer">
              <span className="text-3xl"><FiAward /></span>
              <div>
                <div className="text-lg font-bold leading-tight">Google, Meta, IBM</div>
                <div className="text-sm font-medium opacity-80">Top hiring</div>
              </div>
            </div>
            {/* Pill 5: Most Applied Role */}
            <div className="bg-red-500 flex items-center gap-3 rounded-2xl px-6 py-4 min-w-[220px] text-white font-bold transition-transform duration-500 hover:scale-105 cursor-pointer">
              <span className="text-3xl"><FiBriefcase /></span>
              <div>
                <div className="text-lg font-bold leading-tight">Product Manager</div>
                <div className="text-sm font-medium opacity-80">Most applied role</div>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Job Opportunities List */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-7 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Featured Opportunities</h2>
            <Link 
              href="/jobs" 
              className="ml-auto text-base font-semibold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
            >
              View all jobs
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-md animate-pulse h-24" />
                ))}
              </div>
            ) : error ? (
              <div className="text-center text-red-600 bg-red-50 rounded-2xl p-6 border border-red-100">
                <p className="font-medium">{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="mt-4 text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Try again
                </button>
              </div>
            ) : (
              jobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <FiBriefcase className="w-16 h-16 text-blue-200 mb-4" />
                  <p className="text-gray-500 text-lg font-medium mb-2">No featured jobs available right now.</p>
                  <Link
                    href="/jobs"
                    className="mt-2 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 font-semibold"
                  >
                    Browse all jobs
                  </Link>
                </div>
              ) : (
                jobs.map((job) => (
                  <JobCard key={job.job_id} job={job} />
                ))
              )
            )}
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-7 bg-blue-600 rounded-full" />
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Recent Activity</h2>
          </div>
          <RecentApplications />
        </div>
      </div>
    </div>
  );
} 