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

  // Dynamic adjectives for the animated hero headline
  const adjectives = [
    "Inspiring",
    "AI-Driven",
    "Limitless",
    "Rewarding",
    "Global"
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

      <main className="max-w-7xl mx-auto px-0 sm:px-0 lg:px-0 py-0">
        {/* Hero Section - Redesigned */}
        <section className="relative w-full bg-gradient-to-br from-black via-gray-900 to-gray-800 min-h-[650px] flex flex-col items-center justify-center text-center px-4 py-32 mb-0 mt-12 rounded-2xl shadow-2xl overflow-hidden">
          {/* Subtle overlay for extra focus */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-none rounded-2xl" />
          <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center">
            <h1 className="text-6xl md:text-7xl font-extrabold text-white mb-8 font-sora leading-tight">
              Redefining Careers with
              <span className="inline-block mx-2 text-blue-400 animate-fade-in-out">
                {adjectives[adjIndex]}
              </span>
              Insights
            </h1>
            <p className="text-2xl text-gray-200 mb-14 max-w-3xl mx-auto">Discover your next opportunity with intelligent job matching</p>
            <div className="w-full max-w-3xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                <div className="flex-1 flex items-center bg-gray-800 rounded-lg px-4 py-4">
                  <svg className="w-6 h-6 text-gray-400 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7v4a1 1 0 001 1h3m10 0h3a1 1 0 001-1V7m-1-4H5a2 2 0 00-2 2v2a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z" /></svg>
                  <input type="text" placeholder="Job Title or Keywords" className="bg-transparent outline-none text-white flex-1 placeholder-gray-400 text-lg" />
                </div>
                <div className="flex-1 flex items-center bg-gray-800 rounded-lg px-4 py-4">
                  <svg className="w-6 h-6 text-gray-400 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <input type="text" placeholder="Location" className="bg-transparent outline-none text-white flex-1 placeholder-gray-400 text-lg" />
                </div>
                <button className="flex items-center px-8 py-4 bg-white text-black text-lg font-semibold rounded-lg hover:bg-gray-100 transition shadow">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" /></svg>
                  Search
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Add heading gap and dynamic quote before job cards */}
        <div className="py-8" />
        <h2 className="text-2xl font-bold text-center mb-8" id="jobs">Latest Jobs</h2>

        <div className="space-y-8">
          {/* Job List */}
          <div>
            {isLoading ? (
              <div className="text-center py-12 text-gray-500">Loading jobs...</div>
            ) : error ? (
              <div className="text-center py-12 text-red-500">{error}</div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No jobs found.</div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredJobs.slice(0, 6).map((job) => (
                    <JobCard key={job.job_id} job={job} />
                  ))}
                </div>
                {filteredJobs.length > 6 && (
                  <div className="flex justify-center mt-8">
                    <Link href="/login" className="inline-block px-6 py-3 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 transition shadow-md">Sign in to load more jobs</Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Core Features Section (horizontal timeline/stepper style) */}
      <section className="bg-gray-50 py-16 mt-16 mb-12 rounded-2xl">
        <h2 className="text-2xl font-bold text-center mb-14">Core Features</h2>
        <div className="flex flex-col items-center">
          <div className="flex flex-row items-center justify-center w-full max-w-5xl">
            {/* Feature 1 */}
            <div className="flex flex-col items-center flex-1 min-w-[180px]">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4 shadow-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18" /><path strokeLinecap="round" strokeLinejoin="round" d="M7 16l4-4 4 4" /></svg>
              </div>
              <div className="font-bold text-lg mb-2 text-center">Job Prediction Insights</div>
              <div className="text-gray-600 text-center text-sm mb-2">Advanced analytics to predict job market trends and opportunities.</div>
            </div>
            {/* Connector */}
            <div className="hidden md:flex flex-col items-center mx-2 flex-shrink-0">
              <div className="w-16 h-1 bg-gradient-to-r from-blue-400 to-pink-400 rounded-full my-2" />
              <div className="w-3 h-3 bg-blue-200 rounded-full border-2 border-blue-400" />
            </div>
            {/* Feature 2 */}
            <div className="flex flex-col items-center flex-1 min-w-[180px]">
              <div className="bg-pink-500 text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4 shadow-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /></svg>
              </div>
              <div className="font-bold text-lg mb-2 text-center">Personalized Recommendations</div>
              <div className="text-gray-600 text-center text-sm mb-2">AI-powered job matches based on your skills and preferences.</div>
            </div>
            {/* Connector */}
            <div className="hidden md:flex flex-col items-center mx-2 flex-shrink-0">
              <div className="w-16 h-1 bg-gradient-to-r from-pink-400 to-green-400 rounded-full my-2" />
              <div className="w-3 h-3 bg-pink-200 rounded-full border-2 border-pink-400" />
            </div>
            {/* Feature 3 */}
            <div className="flex flex-col items-center flex-1 min-w-[180px]">
              <div className="bg-green-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4 shadow-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 20H4v-2a4 4 0 013-3.87" /><circle cx="9" cy="7" r="4" /><circle cx="17" cy="7" r="4" /></svg>
              </div>
              <div className="font-bold text-lg mb-2 text-center">Vendor Management</div>
              <div className="text-gray-600 text-center text-sm mb-2">Streamlined tools for efficient vendor collaboration and oversight.</div>
            </div>
            {/* Connector */}
            <div className="hidden md:flex flex-col items-center mx-2 flex-shrink-0">
              <div className="w-16 h-1 bg-gradient-to-r from-green-400 to-purple-400 rounded-full my-2" />
              <div className="w-3 h-3 bg-green-200 rounded-full border-2 border-green-400" />
            </div>
            {/* Feature 4 */}
            <div className="flex flex-col items-center flex-1 min-w-[180px]">
              <div className="bg-purple-600 text-white rounded-full w-16 h-16 flex items-center justify-center text-3xl mb-4 shadow-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2" /><path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" /></svg>
              </div>
              <div className="font-bold text-lg mb-2 text-center">AI Chatbot Assistant</div>
              <div className="text-gray-600 text-center text-sm mb-2">24/7 intelligent support for all your career-related queries.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section (highlighted speech bubbles) */}
      <section className="bg-gradient-to-br from-blue-50 to-white py-20">
        <h2 className="text-2xl font-bold text-center mb-14">What Our Users Say</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Testimonial 1 */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-10 z-10">
              <img src="/profiles/user1.jpg" alt="Jane Doe" className="w-20 h-20 rounded-full border-4 border-blue-200 shadow-lg object-cover" />
            </div>
            <div className="bg-white rounded-2xl shadow-xl px-8 pt-16 pb-8 mt-10 relative w-full text-center border-2 border-blue-100">
              <svg className="w-8 h-8 text-blue-300 absolute -top-6 left-1/2 -translate-x-1/2" fill="currentColor" viewBox="0 0 24 24"><path d="M7.17 6A5.001 5.001 0 002 11c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1zm10 0a5.001 5.001 0 00-5 5c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1z" /></svg>
              <blockquote className="italic text-gray-700 text-lg leading-relaxed mb-4">“HireHive made my job search effortless. I landed my dream job in just two weeks!”</blockquote>
              <div className="font-semibold text-gray-900 text-base">Jane Doe</div>
              <div className="text-gray-500 text-sm">Product Designer, Acme Corp</div>
            </div>
          </div>
          {/* Testimonial 2 */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-10 z-10">
              <img src="/profiles/user2.jpg" alt="John Smith" className="w-20 h-20 rounded-full border-4 border-pink-200 shadow-lg object-cover" />
            </div>
            <div className="bg-white rounded-2xl shadow-xl px-8 pt-16 pb-8 mt-10 relative w-full text-center border-2 border-pink-100">
              <svg className="w-8 h-8 text-pink-300 absolute -top-6 left-1/2 -translate-x-1/2" fill="currentColor" viewBox="0 0 24 24"><path d="M7.17 6A5.001 5.001 0 002 11c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1zm10 0a5.001 5.001 0 00-5 5c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1z" /></svg>
              <blockquote className="italic text-gray-700 text-lg leading-relaxed mb-4">“The personalized recommendations were spot on. Highly recommend this platform!”</blockquote>
              <div className="font-semibold text-gray-900 text-base">John Smith</div>
              <div className="text-gray-500 text-sm">Software Engineer, Globex</div>
            </div>
          </div>
          {/* Testimonial 3 */}
          <div className="relative flex flex-col items-center">
            <div className="absolute -top-10 z-10">
              <img src="/profiles/user3.jpg" alt="Emily Chen" className="w-20 h-20 rounded-full border-4 border-purple-200 shadow-lg object-cover" />
            </div>
            <div className="bg-white rounded-2xl shadow-xl px-8 pt-16 pb-8 mt-10 relative w-full text-center border-2 border-purple-100">
              <svg className="w-8 h-8 text-purple-300 absolute -top-6 left-1/2 -translate-x-1/2" fill="currentColor" viewBox="0 0 24 24"><path d="M7.17 6A5.001 5.001 0 002 11c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1zm10 0a5.001 5.001 0 00-5 5c0 2.21 1.79 4 4 4 .55 0 1 .45 1 1v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-1.1-.9-2-2-2-1.1 0-2-.9-2-2a3 3 0 013-3c.55 0 1-.45 1-1s-.45-1-1-1z" /></svg>
              <blockquote className="italic text-gray-700 text-lg leading-relaxed mb-4">“The AI chatbot answered all my questions and made the process smooth.”</blockquote>
              <div className="font-semibold text-gray-900 text-base">Emily Chen</div>
              <div className="text-gray-500 text-sm">HR Manager, Initech</div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Footer - expanded */}
      <footer className="bg-gray-900 text-gray-200 pt-16 pb-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-5 gap-12">
          {/* Brand & Newsletter */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <div>
              <span className="text-3xl font-bold text-white mb-2 block">Hire Hive</span>
              <span className="text-gray-400 text-base mb-4 block">Redefining Careers with AI-Driven Insights</span>
            </div>
            <form className="flex flex-col sm:flex-row gap-3 mt-2">
              <input type="email" placeholder="Your email address" className="px-4 py-3 rounded-lg bg-gray-800 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1" />
              <button type="submit" className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">Subscribe</button>
            </form>
            <div className="text-gray-400 text-sm mt-2">Get the latest jobs and updates in your inbox.</div>
            <div className="mt-6">
              <div className="text-gray-400 text-sm mb-1">Contact us:</div>
              <div className="text-gray-300 text-sm">info@hirehive.com</div>
              <div className="text-gray-300 text-sm">123 Main St, New York, NY 10001</div>
            </div>
          </div>
          {/* Company */}
          <div className="flex flex-col gap-2">
            <div className="text-lg font-semibold text-white mb-2">Company</div>
            <a href="/about" className="hover:text-blue-400">About</a>
            <a href="/careers" className="hover:text-blue-400">Careers</a>
            <a href="/blog" className="hover:text-blue-400">Blog</a>
            <a href="/press" className="hover:text-blue-400">Press</a>
          </div>
          {/* Product */}
          <div className="flex flex-col gap-2">
            <div className="text-lg font-semibold text-white mb-2">Product</div>
            <a href="/features" className="hover:text-blue-400">Features</a>
            <a href="/pricing" className="hover:text-blue-400">Pricing</a>
            <a href="/integrations" className="hover:text-blue-400">Integrations</a>
            <a href="/api" className="hover:text-blue-400">API</a>
          </div>
          {/* Support & Social */}
          <div className="flex flex-col gap-2">
            <div className="text-lg font-semibold text-white mb-2">Support</div>
            <a href="/help" className="hover:text-blue-400">Help Center</a>
            <a href="/contact" className="hover:text-blue-400">Contact</a>
            <a href="/privacy" className="hover:text-blue-400">Privacy Policy</a>
            <a href="/terms" className="hover:text-blue-400">Terms</a>
            <div className="flex gap-4 mt-4">
              <a href="#" className="hover:text-blue-400" aria-label="Twitter"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22.46 6c-.77.35-1.6.59-2.47.7a4.3 4.3 0 001.88-2.37 8.59 8.59 0 01-2.72 1.04A4.28 4.28 0 0016.11 4c-2.37 0-4.29 1.92-4.29 4.29 0 .34.04.67.1.99C7.69 8.99 4.07 7.13 1.64 4.16c-.37.64-.58 1.39-.58 2.19 0 1.51.77 2.84 1.95 3.62-.72-.02-1.4-.22-1.99-.55v.06c0 2.11 1.5 3.87 3.5 4.27-.36.1-.74.16-1.13.16-.28 0-.54-.03-.8-.08.54 1.7 2.11 2.94 3.97 2.97A8.6 8.6 0 012 19.54a12.13 12.13 0 006.56 1.92c7.88 0 12.2-6.53 12.2-12.2 0-.19 0-.37-.01-.56A8.7 8.7 0 0024 4.59a8.48 8.48 0 01-2.54.7z" /></svg></a>
              <a href="#" className="hover:text-blue-400" aria-label="LinkedIn"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-9h3v9zm-1.5-10.29c-.97 0-1.75-.79-1.75-1.75s.78-1.75 1.75-1.75 1.75.79 1.75 1.75-.78 1.75-1.75 1.75zm13.5 10.29h-3v-4.5c0-1.08-.02-2.47-1.5-2.47-1.5 0-1.73 1.18-1.73 2.39v4.58h-3v-9h2.89v1.23h.04c.4-.75 1.38-1.54 2.84-1.54 3.04 0 3.6 2 3.6 4.59v4.72z" /></svg></a>
              <a href="#" className="hover:text-blue-400" aria-label="Facebook"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.733 0-1.325.592-1.325 1.326v21.348c0 .733.592 1.326 1.325 1.326h11.495v-9.294h-3.128v-3.622h3.128v-2.672c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.312h3.587l-.467 3.622h-3.12v9.294h6.116c.73 0 1.323-.593 1.323-1.326v-21.35c0-.733-.593-1.325-1.326-1.325z" /></svg></a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <div className="text-gray-400">&copy; {new Date().getFullYear()} Hire Hive. All rights reserved.</div>
          <div className="flex gap-6">
            <a href="/privacy" className="hover:text-blue-400">Privacy Policy</a>
            <a href="/terms" className="hover:text-blue-400">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
