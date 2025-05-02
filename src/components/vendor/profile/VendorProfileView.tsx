import { useState } from "react";
import { VendorProfileFormData } from "@/types/vendor/vendorTypes";
import { FiEdit2, FiSave, FiX } from "react-icons/fi";
import Image from "next/image";

interface SectionProps {
  title: string;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({
  title,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  children,
}) => (
  <div className="bg-white rounded-xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] p-8 mb-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-semibold text-gray-800">{title}</h2>
      <div className="flex gap-3">
        {!isEditing ? (
          <button
            onClick={onEdit}
            className="text-gray-600 hover:text-blue-600 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 hover:bg-blue-50"
          >
            <FiEdit2 size={18} />
            <span className="text-sm font-medium">Edit</span>
          </button>
        ) : (
          <>
            <button
              onClick={onSave}
              className="text-green-600 hover:text-green-700 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 hover:bg-green-50"
            >
              <FiSave size={18} />
              <span className="text-sm font-medium">Save</span>
            </button>
            <button
              onClick={onCancel}
              className="text-red-600 hover:text-red-700 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 hover:bg-red-50"
            >
              <FiX size={18} />
              <span className="text-sm font-medium">Cancel</span>
            </button>
          </>
        )}
      </div>
    </div>
    <div className="px-2">{children}</div>
  </div>
);

interface VendorProfileViewProps {
  profile: VendorProfileFormData;
  onUpdateProfile: (
    updatedData: Partial<VendorProfileFormData>
  ) => Promise<void>;
}

export function VendorProfileView({
  profile,
  onUpdateProfile,
}: VendorProfileViewProps) {
  const [editingSections, setEditingSections] = useState<
    Record<string, boolean>
  >({});
  const [tempData, setTempData] = useState<Partial<VendorProfileFormData>>({});
  const [isUploading, setIsUploading] = useState(false);

  const handleEdit = (section: string) => {
    setEditingSections((prev) => ({ ...prev, [section]: true }));
    setTempData((prev) => ({ ...prev, ...profile }));
  };

  const handleSave = async (section: string) => {
    try {
      const sectionData = Object.keys(tempData)
        .filter((key) => tempData[key] !== profile[key])
        .reduce((obj, key) => ({ ...obj, [key]: tempData[key] }), {});

      await onUpdateProfile(sectionData);
      setEditingSections((prev) => ({ ...prev, [section]: false }));
    } catch (error) {
      console.error("Error saving section:", error);
    }
  };

  const handleCancel = (section: string) => {
    setEditingSections((prev) => ({ ...prev, [section]: false }));
    setTempData({});
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setTempData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setIsUploading(true);

    try {
      const file = e.target.files[0];
      // Implement your logo upload logic here
      // Once uploaded, call onUpdateProfile with the new logo URL
    } catch (error) {
      console.error("Error uploading logo:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Right side - Logo Section */}
          <div className="lg:w-1/3 lg:order-2">
            <Section
              title="Company Logo"
              isEditing={editingSections.logo}
              onEdit={() => handleEdit("logo")}
              onSave={() => handleSave("logo")}
              onCancel={() => handleCancel("logo")}
            >
              <div className="flex flex-col items-center">
                <div className="relative w-full aspect-square max-w-md rounded-xl overflow-hidden bg-white shadow-sm">
                  {profile.logo ? (
                    <Image
                      src={profile.logo}
                      alt="Company Logo"
                      fill
                      className="object-contain p-4"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                      <span className="text-gray-400 text-lg">
                        Company Logo
                      </span>
                    </div>
                  )}
                </div>
                {editingSections.logo && (
                  <div className="mt-6 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      id="logo-upload"
                    />
                    <label
                      htmlFor="logo-upload"
                      className="w-full flex items-center justify-center px-6 py-3 border border-gray-300 shadow-sm rounded-lg text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200 cursor-pointer"
                    >
                      {isUploading ? "Uploading..." : "Upload New Logo"}
                    </label>
                  </div>
                )}
              </div>
            </Section>
          </div>

          {/* Left side - Company Information */}
          <div className="lg:w-2/3 lg:order-1">
            {/* Basic Information */}
            <Section
              title="Basic Information"
              isEditing={editingSections.basic}
              onEdit={() => handleEdit("basic")}
              onSave={() => handleSave("basic")}
              onCancel={() => handleCancel("basic")}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  {editingSections.basic ? (
                    <input
                      type="text"
                      name="company_name"
                      value={tempData.company_name || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-lg text-gray-900">
                      {profile.company_name}
                    </p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  {editingSections.basic ? (
                    <input
                      type="url"
                      name="website"
                      value={tempData.website || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.website ? (
                        <a
                          href={profile.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {profile.website}
                        </a>
                      ) : (
                        "Not specified"
                      )}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry
                  </label>
                  {editingSections.basic ? (
                    <input
                      type="text"
                      name="industry"
                      value={tempData.industry || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.industry || "Not specified"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Size
                  </label>
                  {editingSections.basic ? (
                    <input
                      type="text"
                      name="company_size"
                      value={tempData.company_size || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.company_size || "Not specified"}
                    </p>
                  )}
                </div>
              </div>
            </Section>

            {/* Contact Information */}
            <Section
              title="Contact Information"
              isEditing={editingSections.contact}
              onEdit={() => handleEdit("contact")}
              onSave={() => handleSave("contact")}
              onCancel={() => handleCancel("contact")}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Headquarters
                  </label>
                  {editingSections.contact ? (
                    <input
                      type="text"
                      name="headquarters"
                      value={tempData.headquarters || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.headquarters || "Not specified"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  {editingSections.contact ? (
                    <input
                      type="email"
                      name="contact_email"
                      value={tempData.contact_email || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.contact_email || "Not specified"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  {editingSections.contact ? (
                    <input
                      type="tel"
                      name="contact_phone"
                      value={tempData.contact_phone || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.contact_phone || "Not specified"}
                    </p>
                  )}
                </div>
              </div>
            </Section>

            {/* About Company */}
            <Section
              title="About Company"
              isEditing={editingSections.about}
              onEdit={() => handleEdit("about")}
              onSave={() => handleSave("about")}
              onCancel={() => handleCancel("about")}
            >
              <div>
                {editingSections.about ? (
                  <textarea
                    name="description"
                    value={tempData.description || ""}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    placeholder="Describe your company..."
                  />
                ) : (
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {profile.description || "No description provided"}
                  </p>
                )}
              </div>
            </Section>

            {/* Why Join Us */}
            <Section
              title="Why Join Us"
              isEditing={editingSections.whyJoinUs}
              onEdit={() => handleEdit("whyJoinUs")}
              onSave={() => handleSave("whyJoinUs")}
              onCancel={() => handleCancel("whyJoinUs")}
            >
              <div>
                {editingSections.whyJoinUs ? (
                  <textarea
                    name="why_join_us"
                    value={tempData.why_join_us || ""}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    placeholder="Why should candidates join your company..."
                  />
                ) : (
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {profile.why_join_us || "No information provided"}
                  </p>
                )}
              </div>
            </Section>

            {/* Benefits */}
            <Section
              title="Benefits"
              isEditing={editingSections.benefits}
              onEdit={() => handleEdit("benefits")}
              onSave={() => handleSave("benefits")}
              onCancel={() => handleCancel("benefits")}
            >
              <div>
                {editingSections.benefits ? (
                  <textarea
                    name="benefits"
                    value={tempData.benefits || ""}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    placeholder="List the benefits you offer..."
                  />
                ) : (
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {profile.benefits || "No benefits listed"}
                  </p>
                )}
              </div>
            </Section>

            {/* Social Links */}
            <Section
              title="Social Media"
              isEditing={editingSections.social}
              onEdit={() => handleEdit("social")}
              onSave={() => handleSave("social")}
              onCancel={() => handleCancel("social")}
            >
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    LinkedIn
                  </label>
                  {editingSections.social ? (
                    <input
                      type="url"
                      name="social_linkedin"
                      value={tempData.social_linkedin || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.social_linkedin ? (
                        <a
                          href={profile.social_linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {profile.social_linkedin}
                        </a>
                      ) : (
                        "Not specified"
                      )}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Twitter
                  </label>
                  {editingSections.social ? (
                    <input
                      type="url"
                      name="social_twitter"
                      value={tempData.social_twitter || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.social_twitter ? (
                        <a
                          href={profile.social_twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {profile.social_twitter}
                        </a>
                      ) : (
                        "Not specified"
                      )}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facebook
                  </label>
                  {editingSections.social ? (
                    <input
                      type="url"
                      name="social_facebook"
                      value={tempData.social_facebook || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    />
                  ) : (
                    <p className="text-gray-900">
                      {profile.social_facebook ? (
                        <a
                          href={profile.social_facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {profile.social_facebook}
                        </a>
                      ) : (
                        "Not specified"
                      )}
                    </p>
                  )}
                </div>
              </div>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
