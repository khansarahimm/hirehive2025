import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { BasicInfo } from "./BasicInfo";
import { WhyJoinUs } from "./WhyJoinUs";
import { SocialLinks } from "./SocialLinks";
import { ContactInfo } from "./ContactInfo";
import { LogoUpload } from "./LogoUpload";
import { calculateProfileCompletion } from "@/utils/profileUtils";
import { FiSave, FiCheck } from "react-icons/fi";
import { VendorProfileFormData } from "@/types/vendor/vendorTypes";
// Define the form data type

type ProfileFormProps = {
  initialData: any;
  userId: number | undefined;
};

export function ProfileForm({ initialData, userId }: ProfileFormProps) {
  const [formData, setFormData] = useState<VendorProfileFormData>(
    initialData || {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset saved state when form data changes
    if (isSaved) setIsSaved(false);
  }, [formData]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev: VendorProfileFormData) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogoChange = (logoUrl: string | null) => {
    setFormData((prev: VendorProfileFormData) => ({
      ...prev,
      logo: logoUrl,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!userId) {
      setError("User ID is required");
      setIsSubmitting(false);
      return;
    }

    try {
      // Calculate profile completion percentage
      const completionPercentage = calculateProfileCompletion(formData);

      // Add completion percentage to the data
      const dataToSubmit = {
        ...formData,
        profile_complete: completionPercentage,
        user_id: userId,
      };

      const response = await fetch("/api/vendor/updateProfile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataToSubmit),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      setIsSaved(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Error updating profile"
      );
      console.error("Error updating profile:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Company Profile</h1>
        <p className="text-gray-600">
          Complete your company profile to attract top talent
        </p>
        <div className="border-b border-gray-200 my-4"></div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-grow space-y-6">
          <BasicInfo formData={formData} handleChange={handleChange} />
          <WhyJoinUs formData={formData} handleChange={handleChange} />
          <SocialLinks formData={formData} handleChange={handleChange} />
          <ContactInfo formData={formData} handleChange={handleChange} />
        </div>

        <div className="lg:w-1/4">
          <div className="lg:sticky lg:top-6 space-y-6">
            <LogoUpload
              currentLogo={formData.logo}
              onLogoChange={handleLogoChange}
            />

            <div className="bg-white p-5 rounded-lg shadow-sm">
              <button
                type="submit"
                className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Saving..."
                ) : isSaved ? (
                  <>
                    <span className="mr-2">
                      <FiCheck size={16} />
                    </span>
                    Saved
                  </>
                ) : (
                  <>
                    <span className="mr-2">
                      <FiSave size={16} />
                    </span>
                    Save Profile
                  </>
                )}
              </button>

              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

              <p className="mt-4 text-sm text-gray-500 text-center">
                All changes will be visible to job seekers immediately
              </p>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
