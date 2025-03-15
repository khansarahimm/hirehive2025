import { ChangeEvent } from "react";
import { FaLinkedin, FaTwitter, FaFacebook } from "react-icons/fa";

type SocialLinksProps = {
  formData: any;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

export function SocialLinks({ formData, handleChange }: SocialLinksProps) {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
      <h3 className="text-lg font-semibold mb-4">Social Media</h3>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            LinkedIn
          </label>
          <div className="flex">
            <div className="flex items-center justify-center bg-gray-100 border border-r-0 border-gray-300 rounded-l-md px-3">
              <FaLinkedin color="#0077b5" size={20} />
            </div>
            <input
              type="url"
              name="social_linkedin"
              value={formData.social_linkedin || ""}
              onChange={handleChange}
              placeholder="https://linkedin.com/company/yourcompany"
              className="w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Twitter
          </label>
          <div className="flex">
            <div className="flex items-center justify-center bg-gray-100 border border-r-0 border-gray-300 rounded-l-md px-3">
              <FaTwitter color="#1DA1F2" size={20} />
            </div>
            <input
              type="url"
              name="social_twitter"
              value={formData.social_twitter || ""}
              onChange={handleChange}
              placeholder="https://twitter.com/yourcompany"
              className="w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Facebook
          </label>
          <div className="flex">
            <div className="flex items-center justify-center bg-gray-100 border border-r-0 border-gray-300 rounded-l-md px-3">
              <FaFacebook color="#1877F2" size={20} />
            </div>
            <input
              type="url"
              name="social_facebook"
              value={formData.social_facebook || ""}
              onChange={handleChange}
              placeholder="https://facebook.com/yourcompany"
              className="w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
