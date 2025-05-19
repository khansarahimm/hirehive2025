"use client";

import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-seeker/JobCard";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { FiSearch, FiFilter, FiMapPin, FiBriefcase, FiDollarSign, FiCheckCircle } from "react-icons/fi";
import { JobSeekerNavbar } from "@/components/common/Navbar/JobSeekerNavbar";
import { Sidebar } from "@/components/common/DashboardLayout/Sidebar";
import { formatDistanceToNow } from "date-fns";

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

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [filters, setFilters] = useState({
    keyword: "",
    location: "",
    jobType: "",
    category: "",
    salaryMin: "",
    salaryMax: "",
  });
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && user && user.role !== "job_seeker") {
      router.replace("/");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!authLoading && user && user.role === "job_seeker") {
      const fetchJobs = async () => {
        try {
          const response = await fetch("/api/jobs");
          if (!response.ok) {
            throw new Error("Failed to fetch jobs");
          }
          const data = await response.json();
          setJobs(data);
          setCategories([
            ...new Set(
              data
                .map((job: Job) => job.jobcategories?.name)
                .filter((name: string | null): name is string => Boolean(name))
            ),
          ] as string[]);
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
          setIsLoading(false);
        }
      };
      fetchJobs();
    }
  }, [authLoading, user]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredJobs = jobs.filter((job) => {
    if (
      filters.keyword &&
      !(
        job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.users.vendorprofile.company_name
          .toLowerCase()
          .includes(filters.keyword.toLowerCase())
      )
    ) {
      return false;
    }
    if (
      filters.location &&
      !job.location.toLowerCase().includes(filters.location.toLowerCase())
    ) {
      return false;
    }
    if (filters.jobType && job.job_type !== filters.jobType) {
      return false;
    }
    if (filters.category && job.jobcategories?.name !== filters.category) {
      return false;
    }
    if (
      filters.salaryMin &&
      (isNaN(Number(filters.salaryMin)) ||
        job.salary_min < Number(filters.salaryMin))
    ) {
      return false;
    }
    if (
      filters.salaryMax &&
      (isNaN(Number(filters.salaryMax)) ||
        job.salary_max > Number(filters.salaryMax))
    ) {
      return false;
    }
    return true;
  });

  // Simulate applied jobs for demo (replace with real status logic)
  const isJobApplied = (job: Job) => false; // TODO: Replace with real check

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading...</div>;
  }

  if (user.role !== "job_seeker") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <JobSeekerNavbar />
      {/* Sidebar */}
      <Sidebar userRole="job_seeker" />
      <div className="pt-20 pl-0 sm:pl-64 transition-all duration-300">
        <div className="max-w-5xl mx-auto px-2 sm:px-4 py-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-8 bg-blue-600 rounded-full" />
            <h1 className="text-2xl font-bold text-gray-900">Find Jobs</h1>
          </div>

          {/* Filters Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-md mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  name="keyword"
                  placeholder="Search jobs or companies..."
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.keyword}
                  onChange={handleFilterChange}
                />
              </div>

              {/* Location */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMapPin className="text-gray-400" />
                </div>
                <input
                  type="text"
                  name="location"
                  placeholder="Location"
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.location}
                  onChange={handleFilterChange}
                />
              </div>

              {/* Job Type */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiBriefcase className="text-gray-400" />
                </div>
                <select
                  name="jobType"
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.jobType}
                  onChange={handleFilterChange}
                >
                  <option value="">All Job Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              {/* Category */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiFilter className="text-gray-400" />
                </div>
                <select
                  name="category"
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Salary Range */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiDollarSign className="text-gray-400" />
                </div>
                <input
                  type="number"
                  name="salaryMin"
                  placeholder="Min Salary"
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.salaryMin}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiDollarSign className="text-gray-400" />
                </div>
                <input
                  type="number"
                  name="salaryMax"
                  placeholder="Max Salary"
                  className="pl-10 pr-4 py-2 w-full bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  value={filters.salaryMax}
                  onChange={handleFilterChange}
                />
              </div>
            </div>
          </div>

          {/* Jobs List (modern row view) */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-xl border border-gray-100 shadow-md animate-pulse h-28" />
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
          ) : filteredJobs.length === 0 ? (
            <div className="text-center bg-white rounded-2xl p-6 border border-gray-100 shadow-md">
              <p className="text-gray-500">No jobs found matching your criteria.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.job_id}
                  className="flex flex-col md:flex-row md:items-center justify-between bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-200 px-6 py-5 gap-4 group"
                >
                  {/* Left: Logo and Info */}
                  <div className="flex items-center gap-5 min-w-0 flex-1">
                    {/* Logo */}
                    <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 shadow text-blue-700 text-2xl font-bold flex-shrink-0">
                      {job.users?.vendorprofile?.logo ? (
                        <img
                          src={job.users.vendorprofile.logo}
                          alt={job.users.vendorprofile.company_name || 'Company'}
                          className="w-10 h-10 object-contain rounded-full"
                        />
                      ) : (
                        job.users?.vendorprofile?.company_name?.[0] || 'C'
                      )}
                    </div>
                    {/* Main Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <h3 className="text-xl font-bold text-gray-900 break-words whitespace-normal leading-tight">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                            {job.job_type}
                          </span>
                          {job.jobcategories && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-700 border border-gray-100">
                              {job.jobcategories.name}
                            </span>
                          )}
                        </div>
                        {isJobApplied(job) && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200 ml-2">
                            <FiCheckCircle className="w-4 h-4 mr-1" /> Applied
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-6 mt-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <FiMapPin className="w-4 h-4 text-gray-400" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiDollarSign className="w-4 h-4 text-gray-400" />
                          ${job.salary_min?.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Posted {formatDistanceToNow(new Date(job.posted_date))} ago
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="text-gray-400">at</span>
                          <span className="font-medium text-gray-700">{job.users?.vendorprofile?.company_name || 'Company'}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Right: Actions */}
                  <div className="flex flex-row md:flex-col items-center gap-2 md:gap-3 mt-2 md:mt-0">
                    {/* Bookmark button (placeholder) */}
                    <button className="p-2 rounded-lg border border-gray-200 hover:bg-blue-50 text-blue-600 transition" aria-label="Bookmark">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5v14l7-5 7 5V5a2 2 0 00-2-2H7a2 2 0 00-2 2z" />
                      </svg>
                    </button>
                    {/* Apply button (placeholder) */}
                    <button className="px-5 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition text-sm shadow-sm">
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 