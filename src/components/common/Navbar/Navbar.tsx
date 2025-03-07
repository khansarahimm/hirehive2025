"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export function Navbar() {
  const { user } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold text-blue-700">
              HireHive
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link href="/jobs" className="text-gray-600 hover:text-gray-900">
                Find Jobs
              </Link>
              <Link
                href="/companies"
                className="text-gray-600 hover:text-gray-900"
              >
                Company reviews
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <Link
                href="/dashboard"
                className="text-gray-600 hover:text-gray-900"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-600 hover:text-gray-900"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="text-blue-700 hover:text-blue-800"
                >
                  Employers / Post Job
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
