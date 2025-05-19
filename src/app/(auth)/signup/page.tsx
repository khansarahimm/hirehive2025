import { SignUpForm } from "@/components/auth/SignUpForm";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row items-stretch bg-gradient-to-br from-blue-100 via-white to-blue-50">
      {/* Left: Logo and tagline */}
      <div className="hidden md:flex flex-col justify-center items-center flex-1 bg-gradient-to-br from-blue-100 to-blue-200 p-8 lg:p-12">
        <div className="flex flex-col items-center max-w-md">
          <span className="inline-flex items-center justify-center w-16 h-16 lg:w-24 lg:h-24 mb-4 lg:mb-6">
            <svg
              className="w-16 h-16 lg:w-24 lg:h-24"
              viewBox="0 0 96 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="48" cy="48" r="48" fill="#3b82f6" />
              <path
                d="M32 64L48 36L64 64"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="48" cy="74" r="5" fill="white" />
            </svg>
          </span>
          <h2 className="text-2xl lg:text-3xl font-bold text-blue-700 mb-2 lg:mb-3">
            HireHive
          </h2>
          <p className="text-base lg:text-lg text-blue-800 text-center">
            Connecting talent with opportunity
          </p>
        </div>
      </div>

      {/* Right: Signup form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="w-full max-w-xl mx-auto bg-white border border-gray-100 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-2xl p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col items-center">
            <div className="mb-4 md:hidden">
              <svg
                className="w-10 h-10 sm:w-12 sm:h-12 text-blue-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 11c0-1.657 1.343-3 3-3s3 1.343 3 3-1.343 3-3 3-3-1.343-3-3zm0 0c0-1.657-1.343-3-3-3s-3 1.343-3 3 1.343 3 3 3 3-1.343 3-3zm0 0v2m0 4v2m-4-2h8"
                />
              </svg>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2 sm:mb-3 text-center">
              Create your account
            </h2>
            <p className="text-center text-sm sm:text-base text-gray-500 mb-2">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </p>
            <p className="text-center text-sm sm:text-base text-gray-500 mb-2">
              Join as a job seeker or vendor
            </p>
          </div>

          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
