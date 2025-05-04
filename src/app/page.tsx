"use client";
import { Navbar } from "@/components/common/Navbar/Navbar";
import { SearchBar } from "@/components/home/SearchBar/SearchBar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-seeker/JobCard";
import { FiBriefcase, FiCode, FiGlobe, FiTrendingUp, FiUsers } from "react-icons/fi";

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

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/jobs");
        if (!response.ok) throw new Error("Failed to fetch jobs");
        const data = await response.json();
        setJobs(data);
        // Extract unique categories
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
  }, []);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredJobs = jobs.filter((job) => {
    if (
      filters.keyword &&
      !(
        job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.users.vendorprofile.company_name.toLowerCase().includes(filters.keyword.toLowerCase())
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
      (isNaN(Number(filters.salaryMin)) || job.salary_min < Number(filters.salaryMin))
    ) {
      return false;
    }
    if (
      filters.salaryMax &&
      (isNaN(Number(filters.salaryMax)) || job.salary_max > Number(filters.salaryMax))
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <section className="text-center py-12 mb-10 bg-gradient-to-br from-blue-50 to-white rounded-2xl shadow-sm">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 font-sora">Find Your Next Opportunity</h1>
          <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">Discover thousands of jobs from top companies. Search, filter, and apply to your dream job in minutes.</p>
          <Link href="#jobs" className="inline-block px-8 py-3 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 transition">Browse Jobs</Link>
        </section>

        <div className="space-y-8" id="jobs">
          <SearchBar />

          {/* Advanced Filters */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
            <form className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <input
                type="text"
                name="keyword"
                value={filters.keyword}
                onChange={handleFilterChange}
                placeholder="Keyword or company"
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                name="location"
                value={filters.location}
                onChange={handleFilterChange}
                placeholder="Location"
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                name="jobType"
                value={filters.jobType}
                onChange={handleFilterChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Job Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Temporary">Temporary</option>
              </select>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="number"
                name="salaryMin"
                value={filters.salaryMin}
                onChange={handleFilterChange}
                placeholder="Min Salary"
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={0}
              />
              <input
                type="number"
                name="salaryMax"
                value={filters.salaryMax}
                onChange={handleFilterChange}
                placeholder="Max Salary"
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={0}
              />
            </form>
          </div>

          {/* Job List */}
          <div>
            {isLoading ? (
              <div className="text-center py-12 text-gray-500">Loading jobs...</div>
            ) : error ? (
              <div className="text-center py-12 text-red-500">{error}</div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No jobs found.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((job) => (
                  <JobCard key={job.job_id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap gap-6 text-sm text-gray-500">
            <Link href="/browse/jobs" className="hover:text-gray-900">
              Browse jobs
            </Link>
            <Link href="/browse/companies" className="hover:text-gray-900">
              Browse companies
            </Link>
            <Link href="/countries" className="hover:text-gray-900">
              Countries
            </Link>
            <Link href="/about" className="hover:text-gray-900">
              About
            </Link>
            <Link href="/help" className="hover:text-gray-900">
              Help
            </Link>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            © {new Date().getFullYear()} HireHive
          </div>
        </div>
      </footer>
    </div>
  );
}
