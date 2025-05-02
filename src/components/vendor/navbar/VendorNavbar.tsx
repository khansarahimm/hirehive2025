// src/components/vendor/VendorNavbar.tsx
"use client";
import { FiBell, FiUser } from "react-icons/fi";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export function VendorNavbar() {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-8">
            <span className="text-2xl font-bold text-blue-700">HireHive</span>
            <a
              href="/vendor/dashboard"
              className="text-gray-600 hover:text-gray-900"
            >
              Dashboard
            </a>
            <a
              href="/vendor/jobs"
              className="text-gray-600 hover:text-gray-900"
            >
              Jobs
            </a>
            <a
              href="/vendor/applications"
              className="text-gray-600 hover:text-gray-900"
            >
              Applications
            </a>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 rounded-full hover:bg-gray-100 transition">
              <FiBell className="w-6 h-6 text-gray-600" />
            </button>
            <div className="relative" ref={profileRef}>
              <button
                className="p-2 rounded-full hover:bg-gray-100 transition"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <FiUser className="w-6 h-6 text-gray-600" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/vendor/profile");
                    }}
                  >
                    Your Profile
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
