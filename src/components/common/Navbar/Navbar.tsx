"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { FiMenu, FiX, FiSearch, FiBell, FiUser } from "react-icons/fi";

export function Navbar() {
  const { user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="h-16 bg-white border-b border-gray-200">
      <div className="h-full max-w-7xl mx-auto px-6">
        <div className="flex justify-between h-full items-center">
          {/* Logo and Primary Nav */}
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <span className="inline-flex items-center justify-center w-9 h-9">
                <svg className="w-9 h-9" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="20" cy="20" r="20" fill="#3b82f6" />
                  <path d="M13 25L20 13L27 25" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="20" cy="27" r="2" fill="white" />
                </svg>
              </span>
              <span className="text-xl font-bold text-gray-900">HireHive</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link 
                href="/jobs" 
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Find Jobs
              </Link>
              <Link
                href="/companies"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Companies
              </Link>
              <Link
                href="/resources"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Resources
              </Link>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <button className="p-2 text-gray-600 hover:text-gray-900 transition-colors">
                  <FiBell className="h-5 w-5" />
                </button>
                <div className="relative">
                  <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                      {user?.name ? user.name[0] : 'U'}
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-600 hover:text-gray-900 font-medium transition-colors px-4 py-2"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="bg-blue-600 text-white font-semibold rounded-lg px-4 py-2 hover:bg-blue-700 transition-colors"
                >
                  Post a Job
                </Link>
              </>
            )}
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-6 py-4 space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search jobs, companies, or skills"
                className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <Link
              href="/jobs"
              className="block px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Find Jobs
            </Link>
            <Link
              href="/companies"
              className="block px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Companies
            </Link>
            <Link
              href="/resources"
              className="block px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Resources
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
