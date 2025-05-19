import { useEffect, useState } from "react";
import Link from "next/link";
import { FiCheckCircle } from "react-icons/fi";
import { calculateProfileCompletion } from "@/utils/profileUtils";

type ProfileProgressProps = {
  profileData: any;
};

export function ProfileProgress({ profileData }: ProfileProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!profileData) {
      setProgress(0);
      return;
    }
    const completionPercentage = calculateProfileCompletion(profileData);
    setProgress(completionPercentage);
  }, [profileData]);

  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 md:p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
      {/* Header Section */}
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 xs:gap-3 sm:gap-4 mb-2 sm:mb-3 md:mb-4">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <FiCheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
          <h3 className="text-sm sm:text-base font-semibold text-gray-900">
            Profile Completion
          </h3>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-xs sm:text-sm font-medium text-blue-600 whitespace-nowrap">
            {progress}% Complete
          </span>
          <Link
            href="/vendor/profile"
            className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
          >
            Complete Profile
          </Link>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 sm:h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Profile Completion Steps */}
      <div className="mt-2 sm:mt-3 md:mt-4 grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 md:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <div
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
              progress >= 25 ? "bg-green-500" : "bg-gray-300"
            }`}
          />
          <span className="text-gray-600 truncate">Basic Information</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <div
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
              progress >= 50 ? "bg-green-500" : "bg-gray-300"
            }`}
          />
          <span className="text-gray-600 truncate">Company Details</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <div
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
              progress >= 75 ? "bg-green-500" : "bg-gray-300"
            }`}
          />
          <span className="text-gray-600 truncate">Contact Information</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
          <div
            className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
              progress >= 100 ? "bg-green-500" : "bg-gray-300"
            }`}
          />
          <span className="text-gray-600 truncate">Additional Details</span>
        </div>
      </div>
    </div>
  );
}
