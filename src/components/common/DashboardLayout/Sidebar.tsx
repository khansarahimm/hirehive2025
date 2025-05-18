import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { FiBell, FiUser, FiSearch, FiHome, FiBriefcase, FiFileText, FiBookmark, FiSettings } from "react-icons/fi";
import { useState } from "react";

interface SidebarProps {
  userRole?: "job_seeker" | "vendor";
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Mock notifications data - replace with actual data from your backend
  const notifications = [
    { id: 1, title: "New job match", message: "Senior Developer position at Google matches your profile", time: "2h ago", read: false },
    { id: 2, title: "Application viewed", message: "Your application for Frontend Developer was viewed", time: "5h ago", read: false },
    { id: 3, title: "Profile update", message: "Your profile was viewed 5 times this week", time: "1d ago", read: true },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const jobSeekerLinks = [
    { href: "/dashboard", label: "Overview", icon: FiHome },
    { href: "/dashboard/applications", label: "Applications", icon: FiFileText },
    { href: "/dashboard/saved-jobs", label: "Saved Jobs", icon: FiBookmark },
    { href: "/dashboard/profile", label: "Profile", icon: FiUser },
  ];

  const vendorLinks = [
    { href: "/dashboard", label: "Overview", icon: FiHome },
    { href: "/vendor/jobs", label: "Posted Jobs", icon: FiBriefcase },
    { href: "/dashboard/applications", label: "Applications", icon: FiFileText },
    { href: "/vendor/profile", label: "Company Profile", icon: FiSettings },
  ];

  const links = userRole === "job_seeker" ? jobSeekerLinks : vendorLinks;

  return (
    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo and Search */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3 mb-6">
          <span className="inline-flex items-center justify-center w-9 h-9">
            <svg className="w-9 h-9" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="20" fill="#3b82f6" />
              <path d="M13 25L20 13L27 25" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="20" cy="27" r="2" fill="white" />
            </svg>
          </span>
          <span className="text-xl font-bold text-gray-900">HireHive</span>
        </div>
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search jobs, companies, or skills"
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Profile Section without Notification */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div>
            <div className="font-medium text-gray-900">{user?.name || 'User'}</div>
            <div className="text-sm text-gray-500">{user?.email}</div>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center px-4 py-3 rounded-lg font-medium transition-colors text-base relative
                ${pathname === link.href 
                  ? 'bg-blue-50 text-blue-700 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              {pathname === link.href && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-blue-600" />
              )}
              <Icon className="w-5 h-5 mr-3" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
