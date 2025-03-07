import { Navbar } from "@/components/common/Navbar/Navbar";
import { SearchBar } from "@/components/home/SearchBar/SearchBar";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          <SearchBar />

          <div className="text-center">
            <Link
              href="/signup"
              className="text-blue-600 hover:text-blue-700"
            >
              Post your CV
            </Link>
            <span className="mx-2 text-gray-500">-</span>
            <span className="text-gray-500">It only takes a few seconds</span>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap gap-6 text-sm text-gray-500">
            <Link href="/browse/jobs" className="hover:text-gray-900">
              Browse jobs
            </Link>
            <Link href="/browse/companies" className="hover:text-gray-900">
              Browse companies
            </Link>
            <Link href="/countries" className="hover:text-gray-900">
              Countries
            </Link>
            <Link href="/about" className="hover:text-gray-900">
              About
            </Link>
            <Link href="/help" className="hover:text-gray-900">
              Help
            </Link>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            © {new Date().getFullYear()} HireHive
          </div>
        </div>
      </footer>
    </div>
  );
}
