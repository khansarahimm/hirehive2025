import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiGrid,
  FiBriefcase,
  FiFileText,
  FiHome,
  FiPlusCircle,
  FiSettings,
} from "react-icons/fi";
import { ReactElement } from "react";

interface SidebarProps {
  userRole?: "job_seeker" | "vendor";
}

interface NavLink {
  href: string;
  label: string;
  icon: ReactElement;
  className?: string;
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  const jobSeekerLinks: NavLink[] = [
    {
      href: "/dashboard",
      label: "Overview",
      icon: <FiGrid className="w-5 h-5" />,
    },
    {
      href: "/dashboard/applications",
      label: "My Applications",
      icon: <FiFileText className="w-5 h-5" />,
    },
    {
      href: "/dashboard/saved-jobs",
      label: "Saved Jobs",
      icon: <FiBriefcase className="w-5 h-5" />,
    },
    {
      href: "/dashboard/profile",
      label: "My Profile",
      icon: <FiHome className="w-5 h-5" />,
    },
  ];

  const vendorLinks: NavLink[] = [
    {
      href: "/vendor/dashboard",
      label: "Overview",
      icon: <FiGrid className="w-5 h-5" />,
    },
    {
      href: "/vendor/jobs/create",
      label: "Post Job",
      icon: <FiPlusCircle className="w-5 h-5" />,
      className: "bg-blue-600 text-white hover:bg-blue-700",
    },
    {
      href: "/vendor/jobs",
      label: "Manage Jobs",
      icon: <FiBriefcase className="w-5 h-5" />,
    },
    {
      href: "/vendor/applications",
      label: "Applications",
      icon: <FiFileText className="w-5 h-5" />,
    },
    {
      href: "/vendor/profile",
      label: "Company Profile",
      icon: <FiHome className="w-5 h-5" />,
    },
  ];

  const links = userRole === "job_seeker" ? jobSeekerLinks : vendorLinks;

  return (
    <aside className="w-64 bg-white h-screen shadow-sm p-6">
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800">
          {userRole === "job_seeker" ? "Job Seeker" : "Vendor"} Dashboard
        </h2>
      </div>

      <nav className="space-y-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-150 ${
              link.className ||
              (pathname === link.href
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-50")
            }`}
          >
            {link.icon}
            <span className="font-medium">{link.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <Link
          href="/settings"
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
        >
          <FiSettings className="w-5 h-5" />
          <span className="font-medium">Settings</span>
        </Link>
      </div>
    </aside>
  );
}
