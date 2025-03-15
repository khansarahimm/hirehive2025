import { useEffect, useState } from "react";
import { calculateProfileCompletion } from "@/utils/profileUtils";
import Link from "next/link";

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
    <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold">Profile Completion</h3>
        <span>{progress}%</span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${
            progress < 50
              ? "bg-red-500"
              : progress < 80
              ? "bg-yellow-500"
              : "bg-green-500"
          }`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {progress < 100 && (
        <div className="mt-3 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Complete your profile to attract more job seekers
          </p>
          <Link
            href="/vendor/profile"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Complete Profile
          </Link>
        </div>
      )}

      {progress === 100 && (
        <p className="text-sm text-green-600 mt-3">
          Great job! Your profile is complete.
        </p>
      )}
    </div>
  );
}
