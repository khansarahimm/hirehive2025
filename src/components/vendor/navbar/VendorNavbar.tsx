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
    <nav className="bg-gradient-to-br from-[#18192b]/90 to-[#1a1c2e]/90 backdrop-blur-xl border-b border-white/10 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 w-full">
          {/* Left: Brand and Nav Links */}
          <div className="flex items-center space-x-10">
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#b191fa] to-[#5f6cff]">HireHive</span>
            <a
              href="/vendor/dashboard"
              className="text-white/80 hover:text-[#b191fa] font-medium transition-colors"
            >
              Dashboard
            </a>
            <a
              href="/vendor/jobs"
              className="text-white/80 hover:text-[#b191fa] font-medium transition-colors"
            >
              Jobs
            </a>
            <a
              href="/vendor/applications"
              className="text-white/80 hover:text-[#b191fa] font-medium transition-colors"
            >
              Applications
            </a>
          </div>
          {/* Right: Notification and Profile */}
          <div className="flex items-center space-x-4">
            <button className="relative p-2 rounded-full hover:bg-[#b191fa]/10 transition">
              <FiBell className="w-6 h-6 text-[#b191fa]" />
            </button>
            <div className="relative" ref={profileRef}>
              <button
                className="p-2 rounded-full hover:bg-[#b191fa]/10 transition"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <FiUser className="w-6 h-6 text-white/80" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-[#18192b]/95 border border-white/10 rounded-xl shadow-2xl z-50 backdrop-blur-xl">
                  <button
                    className="block w-full text-left px-4 py-2 text-white/90 hover:bg-[#b191fa]/10 transition-colors rounded-t-xl"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/vendor/profile");
                    }}
                  >
                    Your Profile
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 hover:bg-[#b191fa]/10 text-red-400 transition-colors rounded-b-xl"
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
