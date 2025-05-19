"use client";
import { Navbar } from "@/components/common/Navbar/Navbar";
import { SearchBar } from "@/components/home/SearchBar/SearchBar";
import Link from "next/link";
import { useEffect, useState } from "react";
import { JobCard } from "@/components/job-seeker/JobCard";
import {
  FiBriefcase,
  FiCode,
  FiGlobe,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import Image from "next/image";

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

  // Dynamic adjectives for the animated hero headline
  const adjectives = [
    "Inspiring",
    "AI-Driven",
    "Limitless",
    "Rewarding",
    "Global",
  ];
  const [adjIndex, setAdjIndex] = useState(0);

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

  useEffect(() => {
    const interval = setInterval(() => {
      setAdjIndex((prev) => (prev + 1) % adjectives.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [adjectives.length]);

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

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <Navbar />

      <main className="w-full max-w-[100%] mx-auto">
        {/* Hero Section - Improved Responsiveness */}
        <section className="relative w-full bg-gradient-to-br from-blue-100 via-white to-blue-50 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 min-h-[90vh] sm:min-h-screen border-b border-gray-100 overflow-hidden">
          {/* SVG Background Pattern */}
          <svg
            className="absolute left-0 top-0 w-full h-full opacity-20 pointer-events-none"
            viewBox="0 0 1440 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="#3b82f6"
              fillOpacity="0.08"
              d="M0,160L60,170.7C120,181,240,203,360,197.3C480,192,600,160,720,133.3C840,107,960,85,1080,101.3C1200,117,1320,171,1380,197.3L1440,224L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
            />
          </svg>
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center relative z-10 pt-12 sm:pt-16 md:pt-24 pb-8 sm:pb-10">
            {/* Value Prop */}
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-blue-50 text-blue-700 text-xs sm:text-sm md:text-base font-semibold mb-3 sm:mb-4 md:mb-6 shadow-sm">
              Thousands of jobs. One search.
            </span>

            {/* Dynamic Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4 tracking-tight leading-tight px-2">
              Find your next{" "}
              <span className="text-blue-600 transition-all duration-500">
                {["Tech", "Design", "Marketing", "Remote"][adjIndex]}
              </span>{" "}
              opportunity
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-3xl text-gray-700 mb-4 sm:mb-6 md:mb-10 max-w-3xl px-2">
              Search jobs, connect with top companies, and take the next step in
              your career.
            </p>

            {/* Search Form - Improved Mobile Layout */}
            <form className="w-full bg-white border border-gray-200 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-2xl px-3 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8 flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-6 items-center justify-center">
              <input
                type="text"
                placeholder="Job title, keywords, or company"
                className="w-full sm:flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-400 text-sm sm:text-base md:text-xl px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-5 rounded-lg sm:rounded-xl border border-gray-100 focus:border-blue-400 transition"
                required
              />
              <input
                type="text"
                placeholder="Location"
                className="w-full sm:flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-400 text-sm sm:text-base md:text-xl px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-5 rounded-lg sm:rounded-xl border border-gray-100 focus:border-blue-400 transition"
                required
              />
              <button
                className="w-full sm:w-auto flex items-center justify-center px-6 sm:px-8 md:px-12 py-2 sm:py-3 md:py-5 bg-blue-600 text-white text-sm sm:text-base md:text-xl font-semibold rounded-lg sm:rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg"
                type="submit"
              >
                Search
              </button>
            </form>

            {/* Trending Searches - Improved Mobile Layout */}
            <div className="mt-4 sm:mt-6 md:mt-8 flex flex-wrap gap-2 sm:gap-3 justify-center px-2">
              {["React", "Remote", "Product Manager", "UI/UX", "Python"].map(
                (trend) => (
                  <button
                    key={trend}
                    className="px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-full bg-blue-50 text-blue-700 font-medium text-xs sm:text-sm md:text-base hover:bg-blue-100 transition shadow-sm border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    {trend}
                  </button>
                )
              )}
            </div>
          </div>
        </section>

        {/* Job Listings Section - Improved Responsiveness */}
        <section className="py-8 sm:py-12 md:py-20 bg-white">
          <div className="w-full max-w-[100%] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-12 md:mb-16">
              <span className="inline-block px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 rounded-full bg-gray-100 text-gray-900 text-sm sm:text-base md:text-lg font-medium mb-2 sm:mb-3 md:mb-4">
                Featured Opportunities
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4">
                Discover Your Next Career Move
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed px-2">
                Explore opportunities that align with your skills and career
                goals
              </p>
            </div>

            {/* Job Grid - Improved Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
              {filteredJobs.slice(0, 6).map((job) => (
                <div key={job.job_id} className="h-full">
                  <JobCard job={job} />
                </div>
              ))}
            </div>

            {/* View All Button - Improved Responsiveness */}
            {filteredJobs.length > 6 && (
              <div className="flex justify-center mt-8 sm:mt-12 md:mt-16">
                <Link
                  href="/login"
                  className="inline-flex items-center px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 bg-gray-900 text-white text-sm sm:text-base md:text-lg rounded-lg sm:rounded-xl font-semibold hover:bg-gray-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <span>View All Opportunities</span>
                  <svg
                    className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 ml-2 transform group-hover:translate-x-1 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Why Choose Us Section - Improved Responsiveness */}
        <section className="py-8 sm:py-12 md:py-20 bg-gradient-to-b from-gray-50 to-white">
          <div className="w-full max-w-[100%] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-12 md:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 md:mb-4">
                Why Choose Us
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-2">
                Your trusted partner in finding the perfect job opportunity
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
              {/* Verified Jobs Card */}
              <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  Verified Jobs
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
                  Every job posting is thoroughly verified to ensure
                  authenticity and quality opportunities.
                </p>
              </div>

              {/* Secure Platform Card */}
              <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  Secure Platform
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
                  Your data is protected with enterprise-grade security measures
                  and privacy controls.
                </p>
              </div>

              {/* Fast Application Card */}
              <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  Fast Application
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
                  Apply to multiple jobs quickly with our streamlined
                  application process.
                </p>
              </div>

              {/* 24/7 Support Card */}
              <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 md:mb-6">
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  24/7 Support
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
                  Get help whenever you need it with our dedicated support team.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section - Improved Responsiveness */}
        <section className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="w-full max-w-[100%] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
                Ready to Advance Your Career?
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8">
                Join our platform and discover opportunities that match your
                skills and aspirations
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-2 sm:py-3 md:py-4 bg-gray-900 text-white text-sm sm:text-base md:text-lg rounded-lg sm:rounded-xl font-semibold hover:bg-gray-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-2 sm:py-3 md:py-4 bg-white text-gray-900 text-sm sm:text-base md:text-lg rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 border border-gray-200"
                >
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer - Improved Responsiveness */}
      <footer className="bg-gradient-to-b from-white to-gray-50 border-t border-gray-100">
        <div className="w-full max-w-[100%] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                About Us
              </h3>
              <p className="text-gray-600 leading-relaxed">
                We're dedicated to connecting talented professionals with their
                dream jobs through our innovative platform.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Links
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/jobs"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Browse Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/companies"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Companies
                  </Link>
                </li>
                <li>
                  <Link
                    href="/resources"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Resources
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                For Employers
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/employers/post-job"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Post a Job
                  </Link>
                </li>
                <li>
                  <Link
                    href="/employers/pricing"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/employers/resources"
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Resources
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Contact Us
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-600">
                  <svg
                    className="w-5 h-5 mr-3 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  support@hirehive.com
                </li>
                <li className="flex items-center text-gray-600">
                  <svg
                    className="w-5 h-5 mr-3 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  +1 (555) 123-4567
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-6 sm:pt-8 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-xs sm:text-sm text-gray-600">
                © {new Date().getFullYear()} HireHive. All rights reserved.
              </p>
              <div className="flex flex-wrap gap-4 sm:gap-6">
                <Link
                  href="/privacy"
                  className="text-xs sm:text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  className="text-xs sm:text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Terms of Service
                </Link>
                <Link
                  href="/cookies"
                  className="text-xs sm:text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Cookie Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
