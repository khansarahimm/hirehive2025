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
    <nav className="bg-white border-b border-gray-200 shadow-md w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 w-full flex-wrap">
          {/* Brand */}
          <div className="flex items-center">
            <span className="text-2xl font-bold text-blue-600">HireHive</span>
          </div>

          {/* Icons */}
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <button className="p-2 rounded-full hover:bg-blue-100 transition">
              <FiBell className="text-blue-600 text-lg sm:text-xl md:text-2xl" />
            </button>
            <div className="relative" ref={profileRef}>
              <button
                className="p-2 rounded-full hover:bg-blue-100 transition"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <FiUser className="text-blue-600 text-lg sm:text-xl md:text-2xl" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                  <button
                    className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-blue-50 rounded-t-xl"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/vendor/profile");
                    }}
                  >
                    Your Profile
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 rounded-b-xl"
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
