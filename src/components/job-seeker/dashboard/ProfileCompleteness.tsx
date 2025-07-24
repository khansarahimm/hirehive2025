import { FiCheckCircle, FiX } from 'react-icons/fi';
import Link from 'next/link';
import clsx from 'clsx';

interface ProfileField {
  key: string;
  label: string;
  completed: boolean;
}

interface ProfileCompletenessProps {
  completionPercentage: number;
  completedFields: Array<{ key: string; label: string }>;
  missingFields: Array<{ key: string; label: string }>;
}

export function ProfileCompleteness({ completionPercentage, completedFields, missingFields }: ProfileCompletenessProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900">Profile Completeness</h2>
        <p className="mt-1 text-sm text-gray-600">Complete your profile to increase your chances of getting hired.</p>
      </div>

      {/* Progress Section */}
      <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-lg font-bold text-blue-600">{completionPercentage}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Fields Status */}
      <div className="p-6">
        <div className="space-y-4">
          {/* Completed Fields */}
          {completedFields.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Completed</h3>
              <div className="space-y-2">
                {completedFields.map((field) => (
                  <div key={field.key} className="flex items-center gap-2 text-sm">
                    <FiCheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-gray-600">{field.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing Fields */}
          {missingFields.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Missing Information</h3>
              <div className="space-y-2">
                {missingFields.map((field) => (
                  <div key={field.key} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <FiX className="w-4 h-4 text-red-500" />
                      <span className="text-gray-600">{field.label}</span>
                    </div>
                    <Link
                      href="/profile/edit"
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      Add
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Link
          href="/profile/edit"
          className={clsx(
            "mt-6 block w-full px-4 py-2 rounded-lg text-center",
            "bg-blue-600 hover:bg-blue-700 text-white",
            "text-sm font-medium transition-colors"
          )}
        >
          Complete Your Profile
        </Link>
      </div>
    </div>
  );
} 