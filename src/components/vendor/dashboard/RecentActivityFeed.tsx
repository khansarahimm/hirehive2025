import {
  FiBriefcase,
  FiEdit2,
  FiUserPlus,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

const mockActivities = [
  {
    id: 1,
    type: "job_posted",
    message: "You posted a new job: MERN Stack Developer",
    timestamp: "2 hours ago",
  },
  {
    id: 2,
    type: "application_received",
    message: "John Doe applied to Software Engineer - React JS",
    timestamp: "3 hours ago",
  },
  {
    id: 3,
    type: "profile_updated",
    message: "You updated your company profile",
    timestamp: "Yesterday",
  },
  {
    id: 4,
    type: "job_closed",
    message: "You closed the job: Junior Software Engineer",
    timestamp: "2 days ago",
  },
  {
    id: 5,
    type: "job_edited",
    message: "You edited the job: Software Engineer Intern",
    timestamp: "2 days ago",
  },
  {
    id: 6,
    type: "application_received",
    message: "Jane Smith applied to MERN Stack Developer",
    timestamp: "3 days ago",
  },
  {
    id: 7,
    type: "job_expiring",
    message: "Job expiring soon: Software Engineer - React JS",
    timestamp: "4 days ago",
  },
  {
    id: 8,
    type: "profile_completed",
    message: "Your profile is now 100% complete!",
    timestamp: "5 days ago",
  },
];

function getIcon(type: string) {
  switch (type) {
    case "job_posted":
      return <FiBriefcase className="text-blue-600 text-xl sm:text-2xl" />;
    case "application_received":
      return <FiUserPlus className="text-green-600 text-xl sm:text-2xl" />;
    case "profile_updated":
      return <FiEdit2 className="text-yellow-500 text-xl sm:text-2xl" />;
    case "job_closed":
      return <FiAlertCircle className="text-red-500 text-xl sm:text-2xl" />;
    case "job_edited":
      return <FiEdit2 className="text-blue-500 text-xl sm:text-2xl" />;
    case "job_expiring":
      return <FiAlertCircle className="text-orange-500 text-xl sm:text-2xl" />;
    case "profile_completed":
      return <FiCheckCircle className="text-green-600 text-xl sm:text-2xl" />;
    default:
      return <FiBriefcase className="text-gray-400 text-xl sm:text-2xl" />;
  }
}

export function RecentActivityFeed() {
  return (
    <div className="bg-white border-l-4 border-blue-600  relative p-6 rounded-2xl  shadow px-4 py-5 sm:px-6 sm:py-6 mb-8 w-full max-w-full">
      <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
        Recent Activity
      </h2>
      <ul className="divide-y divide-gray-100">
        {mockActivities.map((activity) => (
          <li
            key={activity.id}
            className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 py-3"
          >
            <div className="mt-0.5">{getIcon(activity.type)}</div>
            <div className="flex-1">
              <div className="text-gray-800 text-sm sm:text-base">
                {activity.message}
              </div>
              <div className="text-xs sm:text-sm text-gray-400 mt-1">
                {activity.timestamp}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
