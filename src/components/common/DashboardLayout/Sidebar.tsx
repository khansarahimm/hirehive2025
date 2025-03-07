import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  userRole?: "job_seeker" | "vendor";
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  const jobSeekerLinks = [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/applications", label: "My Applications", icon: "📝" },
    { href: "/dashboard/saved-jobs", label: "Saved Jobs", icon: "⭐" },
    { href: "/dashboard/profile", label: "My Profile", icon: "👤" },
  ];

  const vendorLinks = [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/jobs", label: "Posted Jobs", icon: "💼" },
    { href: "/dashboard/applications", label: "Applications", icon: "📋" },
    { href: "/dashboard/company", label: "Company Profile", icon: "🏢" },
  ];

  const links = userRole === "job_seeker" ? jobSeekerLinks : vendorLinks;

  return (
    <aside className="w-64 bg-white h-screen shadow-sm p-6">
      <nav className="space-y-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              pathname === link.href
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
