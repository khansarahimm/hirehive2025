import Link from "next/link";

type CompanyOverviewProps = {
  profileData: any;
};

export function CompanyOverview({ profileData }: CompanyOverviewProps) {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Company Overview</h3>
        <Link
          href="/vendor/profile"
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Edit Details
        </Link>
      </div>

      <div className="border-t pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Company Name</p>
            <p className="mb-3">{profileData.company_name}</p>

            <p className="text-sm font-medium text-gray-500">Industry</p>
            <p className="mb-3">{profileData.industry || "Not specified"}</p>

            <p className="text-sm font-medium text-gray-500">Location</p>
            <p>{profileData.headquarters || "Not specified"}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">Website</p>
            <p className="mb-3">
              {profileData.website ? (
                <a
                  href={profileData.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {profileData.website}
                </a>
              ) : (
                "Not specified"
              )}
            </p>

            <p className="text-sm font-medium text-gray-500">Contact Email</p>
            <p className="mb-3">
              {profileData.contact_email || "Not specified"}
            </p>

            <p className="text-sm font-medium text-gray-500">Company Size</p>
            <p>{profileData.company_size || "Not specified"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
