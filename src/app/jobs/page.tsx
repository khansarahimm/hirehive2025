"use client";

import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-seeker/JobCard";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { FiSearch, FiBriefcase, FiTag, FiDollarSign, FiMapPin, FiHome } from "react-icons/fi";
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

const PAGE_SIZE = 10;

const JOB_TYPES = ["Full-time", "Part-time", "Remote", "Contract", "Internship"];

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  // Advanced filter state
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("");
  const [category, setCategory] = useState("");
  const [salaryMin, setSalaryMin] = useState(0);
  const [salaryMax, setSalaryMax] = useState(0);
  const [location, setLocation] = useState("");
  const [company, setCompany] = useState("");

  // Compute salary range from jobs
  const allSalaries = jobs.map(j => j.salary_min || 0).filter(Boolean);
  const minSalary = allSalaries.length ? Math.min(...allSalaries) : 0;
  const maxSalary = allSalaries.length ? Math.max(...allSalaries) : 0;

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
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
          setIsLoading(false);
        }
      };
      fetchJobs();
    }
  }, [authLoading, user]);

  useEffect(() => {
    // Apply advanced filters
    let result = jobs.filter((job) => {
      // Full-text search
      const searchText = search.toLowerCase();
      if (searchText &&
        !(
          job.title.toLowerCase().includes(searchText) ||
          job.users.vendorprofile.company_name.toLowerCase().includes(searchText) ||
          (job.location && job.location.toLowerCase().includes(searchText))
        )
      ) {
        return false;
      }
      // Job type
      if (jobType && job.job_type !== jobType) return false;
      // Category/domain
      if (category && job.jobcategories?.name !== category) return false;
      // Salary range
      if (salaryMin && (job.salary_min === undefined || job.salary_min < salaryMin)) return false;
      if (salaryMax && (job.salary_min === undefined || job.salary_min > salaryMax)) return false;
      // Location
      if (location && (!job.location || !job.location.toLowerCase().includes(location.toLowerCase()))) return false;
      // Company name
      if (company && !job.users.vendorprofile.company_name.toLowerCase().includes(company.toLowerCase())) return false;
      return true;
    });
    setFilteredJobs(result);
    setCurrentPage(1); // Reset to first page on filter change
  }, [jobs, search, jobType, category, salaryMin, salaryMax, location, company]);

  // For category dropdown
  const uniqueCategories = Array.from(new Set(jobs.map(j => j.jobcategories?.name).filter(Boolean)));

  const totalJobs = filteredJobs.length;
  const totalPages = Math.ceil(totalJobs / PAGE_SIZE) || 1;
  const paginatedJobs = filteredJobs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handlePrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const handleNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  // Salary slider logic
  const handleSalaryMin = (e: React.ChangeEvent<HTMLInputElement>) => setSalaryMin(Number(e.target.value));
  const handleSalaryMax = (e: React.ChangeEvent<HTMLInputElement>) => setSalaryMax(Number(e.target.value));

  // Simulate applied jobs for demo (replace with real status logic)
  const isJobApplied = (job: Job) => false; // TODO: Replace with real check

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-600">Loading...</div>;
  }

  if (user.role !== "job_seeker") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Top Navbar */}
      <JobSeekerNavbar />
      {/* Sidebar */}
      <Sidebar userRole="job_seeker" />
      <div className="pt-20 pl-0 sm:pl-64 transition-all duration-300">
        <div className="max-w-7xl mx-auto py-10 px-4 flex flex-col lg:flex-row gap-8">
          {/* Left: Job List */}
          <div className="flex-1">
            <h1 className="text-4xl font-extrabold mb-2 text-blue-900 tracking-tight">Job Listings</h1>
            <p className="mb-6 text-gray-600 text-lg">Find your next opportunity from our curated list of jobs.</p>
            <div className="mb-4 text-blue-700 font-semibold text-sm">
              Total Jobs: {totalJobs} | Total Pages: {totalPages} | Page {currentPage} of {totalPages}
            </div>
            <div className="grid gap-8">
              {paginatedJobs.length === 0 ? (
                <div className="text-gray-500 text-center py-8">No jobs found.</div>
              ) : (
                paginatedJobs.map((job, idx) => (
                  <div
                    key={job.job_id || idx}
                    className="transition-transform duration-200 hover:scale-[1.01] hover:shadow-2xl bg-white/90 rounded-2xl shadow-lg border border-blue-100 p-8 group"
                  >
                    <JobCard job={{ ...job, description: "" }} source="vendor" />
                  </div>
                ))
              )}
            </div>
            {/* Pagination Controls */}
            <div className="flex justify-center items-center gap-4 mt-10">
              <button
                onClick={handlePrev}
                disabled={currentPage === 1 || totalJobs === 0}
                className="px-5 py-2 rounded-lg bg-blue-100 text-blue-700 font-semibold hover:bg-blue-200 transition disabled:opacity-50"
              >
                Prev
              </button>
              <span className="text-blue-900 font-bold">Page {currentPage} of {totalPages}</span>
              <button
                onClick={handleNext}
                disabled={currentPage === totalPages || totalJobs === 0}
                className="px-5 py-2 rounded-lg bg-blue-100 text-blue-700 font-semibold hover:bg-blue-200 transition disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
          {/* Right: Filters */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl shadow border border-gray-200 p-6 mb-6 max-h-screen overflow-y-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Filter Jobs</h2>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Keyword</label>
                    <input
                      type="text"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Title, company, location..."
                      className="border border-gray-200 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition text-base bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Job Type</label>
                    <select
                      value={jobType}
                      onChange={e => setJobType(e.target.value)}
                      className="border border-gray-200 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition text-base bg-white"
                    >
                      <option value="">All</option>
                      {JOB_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Category</label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="border border-gray-200 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition text-base bg-white"
                    >
                      <option value="">All</option>
                      {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Salary Min</label>
                    <input
                      type="range"
                      min={minSalary}
                      max={maxSalary}
                      value={salaryMin}
                      onChange={handleSalaryMin}
                      className="w-full accent-blue-500"
                    />
                    <span className="text-xs text-gray-600">{salaryMin}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Salary Max</label>
                    <input
                      type="range"
                      min={minSalary}
                      max={maxSalary}
                      value={salaryMax || maxSalary}
                      onChange={handleSalaryMax}
                      className="w-full accent-blue-500"
                    />
                    <span className="text-xs text-gray-600">{salaryMax || maxSalary}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      placeholder="City, state, country"
                      className="border border-gray-200 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition text-base bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm font-medium text-gray-700">Company</label>
                    <input
                      type="text"
                      value={company}
                      onChange={e => setCompany(e.target.value)}
                      placeholder="Company name"
                      className="border border-gray-200 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition text-base bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
} 