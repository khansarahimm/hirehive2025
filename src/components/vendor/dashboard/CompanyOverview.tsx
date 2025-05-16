import Link from "next/link";

type CompanyOverviewProps = {
  profileData: any;
};

export function CompanyOverview({ profileData }: CompanyOverviewProps) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl p-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-white">Company Overview</h3>
        <Link
          href="/vendor/profile"
          className="text-sm text-[#b191fa] hover:text-[#a259e6] font-medium transition-colors"
        >
          Edit Details
        </Link>
      </div>

      <div className="border-t border-white/10 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-semibold text-[#b191fa]">Company Name</p>
            <p className="mb-3 text-white font-medium">{profileData.company_name}</p>

            <p className="text-sm font-semibold text-[#b191fa]">Industry</p>
            <p className="mb-3 text-white font-medium">{profileData.industry || "Not specified"}</p>

            <p className="text-sm font-semibold text-[#b191fa]">Location</p>
            <p className="text-white font-medium">{profileData.headquarters || "Not specified"}</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#b191fa]">Website</p>
            <p className="mb-3">
              {profileData.website ? (
                <a
                  href={profileData.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#b191fa] hover:text-[#a259e6] hover:underline transition-colors"
                >
                  {profileData.website}
                </a>
              ) : (
                <span className="text-white/60">Not specified</span>
              )}
            </p>

            <p className="text-sm font-semibold text-[#b191fa]">Contact Email</p>
            <p className="mb-3 text-white font-medium">
              {profileData.contact_email || <span className="text-white/60">Not specified</span>}
            </p>

            <p className="text-sm font-semibold text-[#b191fa]">Company Size</p>
            <p className="text-white font-medium">{profileData.company_size || <span className="text-white/60">Not specified</span>}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
