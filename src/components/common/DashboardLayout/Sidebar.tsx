import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  FiBell,
  FiUser,
  FiSearch,
  FiHome,
  FiBriefcase,
  FiFileText,
  FiBookmark,
  FiSettings,
  FiX,
} from "react-icons/fi";

interface SidebarProps {
  userRole?: "job_seeker" | "vendor";
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ userRole, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const jobSeekerLinks = [
    { href: "/dashboard", label: "Overview", icon: FiHome },
    {
      href: "/dashboard/applications",
      label: "Applications",
      icon: FiFileText,
    },
    { href: "/dashboard/saved-jobs", label: "Saved Jobs", icon: FiBookmark },
    { href: "/dashboard/profile", label: "Profile", icon: FiUser },
  ];

  const vendorLinks = [
    { href: "/dashboard", label: "Overview", icon: FiHome },
    { href: "/vendor/jobs", label: "Posted Jobs", icon: FiBriefcase },
    {
      href: "/vendor/applications",
      label: "Applications",
      icon: FiFileText,
    },
    { href: "/vendor/profile", label: "Company Profile", icon: FiSettings },
  ];

  const links = userRole === "job_seeker" ? jobSeekerLinks : vendorLinks;

  return (
    <>
      {/* Overlay for mobile when sidebar open */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity duration-300 sm:hidden ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      ></div>

      <aside
        className={`
          fixed top-0 left-0 bottom-0 z-50 bg-white border-r border-gray-200 flex flex-col
          transform transition-all duration-300 ease-in-out
          w-[280px] sm:w-64 lg:w-72 xl:w-80
          sm:translate-x-0 sm:static sm:inset-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        aria-label="Sidebar Navigation"
      >
        {/* Mobile close button */}
        <div className="sm:hidden flex items-center justify-between p-4 border-b border-gray-200">
          <span className="text-lg font-bold text-gray-900">HireHive</span>
          <button
            onClick={onClose}
            aria-label="Close sidebar menu"
            className="text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600"
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* Profile Section */}
        {/* <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
              {user?.name ? user.name[0] : "U"}
            </div>
            <div>
              <div className="font-medium text-gray-900">
                {user?.name || "User"}
              </div>
              <div className="text-sm text-gray-500">{user?.email}</div>
            </div>
          </div>
        </div> */}

        {/* Navigation */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`flex items-center px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base relative group whitespace-normal break-words
                  ${
                    isActive
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-blue-600" />
                )}
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 mr-2.5 sm:mr-3 flex-shrink-0" />
                <span className="break-words">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile bottom section */}
        <div className="sm:hidden p-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                {user?.name ? user.name[0] : "U"}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900 break-words">
                  {user?.name || "User"}
                </div>
                <div className="text-xs text-gray-500 break-words">
                  {user?.email}
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
