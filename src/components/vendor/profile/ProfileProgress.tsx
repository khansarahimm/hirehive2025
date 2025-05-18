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
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiCheckCircle className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Profile Completion</h3>
        </div>
        <span className="text-sm font-medium text-blue-600">{progress}% Complete</span>
      </div>
      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-100 rounded-full">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
