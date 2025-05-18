import { useEffect, useState } from "react";
import { ApplicationsCard } from './ApplicationsCard';
import { ProfileViewsCard } from './ProfileViewsCard';
import { RecentApplications } from './RecentApplications';
import { JobList } from "../JobList";
import { StatCard } from '@/components/common/DashboardLayout/StatCard';
import { FiTrendingUp, FiCalendar, FiAward, FiUser, FiCheckCircle, FiBell } from 'react-icons/fi';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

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

export function JobSeekerDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Mock profile completion data - replace with actual data from your backend
  const profileCompletion = {
    percentage: 75,
    missingItems: [
      { label: "Add your skills", completed: false },
      { label: "Upload your resume", completed: true },
      { label: "Add work experience", completed: true },
      { label: "Add education details", completed: false },
    ]
  };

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
        setJobs(data.slice(0, 4)); // Show only 4 jobs in 2x2 grid
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center justify-between px-8 pt-8 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Welcome, {user?.name || "User"}!
          </h1>
          <p className="text-gray-600 text-base">
            Here's your personalized job search dashboard.
          </p>
        </div>
        {/* Notification Bell */}
        <div className="relative">
          <button
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors relative"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            aria-label="View notifications"
          >
            <FiBell className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {/* Notifications Dropdown */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                  <button className="text-sm text-blue-600 hover:text-blue-700">Mark all as read</button>
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notification.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        !notification.read ? 'bg-blue-600' : 'bg-gray-300'
                      }`} />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{notification.title}</div>
                        <div className="text-sm text-gray-600 mt-1">{notification.message}</div>
                        <div className="text-xs text-gray-400 mt-1">{notification.time}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-100">
                <a
                  href="/notifications"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium block text-center"
                >
                  View all notifications
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="space-y-8">
        {/* Welcome Section with Profile Completion */}
        <div className="space-y-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-3xl font-bold">
              {user?.name ? user.name[0] : <FiUser />}
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 mb-1">Welcome, {user?.name || 'User'}!</div>
              <div className="text-gray-600 text-base">Here's your personalized job search dashboard.</div>
            </div>
          </div>

          {/* Profile Completion Progress */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FiCheckCircle className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Profile Completion</h3>
              </div>
              <span className="text-sm font-medium text-blue-600">{profileCompletion.percentage}% Complete</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-100 rounded-full mb-4">
              <div 
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${profileCompletion.percentage}%` }}
              />
            </div>

            {/* Missing Items */}
            <div className="space-y-2">
              {profileCompletion.missingItems.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    item.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {item.completed ? (
                      <FiCheckCircle className="w-3 h-3" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                    )}
                  </div>
                  <span className={item.completed ? 'text-gray-600' : 'text-gray-900'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Insights Row */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-8 bg-blue-600 rounded-full" />
            <h2 className="text-2xl font-bold text-gray-900">Job Market Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl p-7 bg-white flex flex-col gap-2 hover:shadow-lg transition-all border border-gray-100">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center text-blue-600 text-2xl mb-2"><FiTrendingUp /></div>
              <div className="font-bold text-lg text-gray-900">Trending Skills</div>
              <div className="text-gray-600 text-base">Python, React, and Cloud skills are in high demand</div>
            </div>
            <div className="rounded-2xl p-7 bg-white flex flex-col gap-2 hover:shadow-lg transition-all border border-gray-100">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center text-blue-600 text-2xl mb-2"><FiAward /></div>
              <div className="font-bold text-lg text-gray-900">Salary Trends</div>
              <div className="text-gray-600 text-base">Developer salaries increased 12% this quarter</div>
            </div>
            <div className="rounded-2xl p-7 bg-white flex flex-col gap-2 hover:shadow-lg transition-all border border-gray-100">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center text-blue-600 text-2xl mb-2"><FiTrendingUp /></div>
              <div className="font-bold text-lg text-gray-900">Top Companies Hiring</div>
              <div className="text-gray-600 text-base">Google, Microsoft, Amazon are actively hiring this month</div>
            </div>
          </div>
        </div>

        {/* Featured Job Opportunities Grid */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 bg-blue-600 rounded-full" />
            <h2 className="text-2xl font-bold text-gray-900">Featured Opportunities</h2>
            <a href="/jobs" className="ml-auto text-base font-semibold text-blue-600 hover:text-blue-700 transition-colors">View all jobs →</a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading ? (
              <div className="col-span-2 text-center text-gray-600">Loading jobs...</div>
            ) : error ? (
              <div className="col-span-2 text-center text-red-600">{error}</div>
            ) : (
              jobs.map((job) => (
                <div key={job.job_id} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                        {job.users?.vendorprofile?.logo ? (
                          <img 
                            src={job.users.vendorprofile.logo} 
                            alt={job.users.vendorprofile.company_name || 'Company'} 
                            className="w-8 h-8" 
                          />
                        ) : (
                          <span className="text-xl font-bold text-gray-400">
                            {job.users?.vendorprofile?.company_name?.[0] || 'C'}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{job.title}</h3>
                        <p className="text-gray-600">{job.users?.vendorprofile?.company_name || 'Company'}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700">
                      {job.job_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <span>{job.location}</span>
                    <span>•</span>
                    <span>${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Posted {new Date(job.posted_date).toLocaleDateString()}
                    </span>
                    <Link
                      href={`/jobs/${job.job_id}/apply`}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-8 bg-blue-600 rounded-full" />
            <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
            <a href="/dashboard/applications" className="ml-auto text-base font-semibold text-blue-600 hover:text-blue-700 transition-colors">View all activity →</a>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <RecentApplications />
          </div>
        </div>
      </div>
    </div>
  );
} 