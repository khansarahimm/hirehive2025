import { ChangeEvent } from "react";

type ContactInfoProps = {
  formData: any;
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

export function ContactInfo({ formData, handleChange }: ContactInfoProps) {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
      <h3 className="text-lg font-semibold mb-4">Contact Information</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Contact Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="contact_email"
            value={formData.contact_email || ""}
            onChange={handleChange}
            placeholder="contact@yourcompany.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-sm text-gray-500">
            This email will be visible to job seekers
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Contact Phone
          </label>
          <input
            type="tel"
            name="contact_phone"
            value={formData.contact_phone || ""}
            onChange={handleChange}
            placeholder="+1 (123) 456-7890"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
