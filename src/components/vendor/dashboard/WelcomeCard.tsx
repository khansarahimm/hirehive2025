import { FiBell } from "react-icons/fi";
import React from "react";

interface WelcomeCardProps {
  profileData: {
    logo?: string,
    company_name?: string,
  };
}

const WelcomeCard: React.FC<WelcomeCardProps> = ({ profileData }) => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
      <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl shadow p-6 w-full md:w-auto">
        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">
          {profileData?.logo ? (
            <img
              src={profileData.logo}
              alt="Company Logo"
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            profileData?.company_name?.charAt(0) || "C"
          )}
        </div>
        <div>
          <div className="text-xl font-bold text-gray-900">
            Welcome
            {profileData?.company_name ? `, ${profileData.company_name}` : ""}!
          </div>
          <div className="text-gray-500 text-sm">
            Manage your hiring and company profile in one place.
          </div>
        </div>
      </div>

      <div className="relative">
        <button
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="View notifications"
        >
          <FiBell className="h-6 w-6" />
          {/* Notification badge */}
          {/* <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span> */}
        </button>
      </div>
    </div>
  );
};

export default WelcomeCard;
