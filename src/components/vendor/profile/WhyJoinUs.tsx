import { ChangeEvent } from "react";

type WhyJoinUsProps = {
  formData: any;
  handleChange: (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
};

export function WhyJoinUs({ formData, handleChange }: WhyJoinUsProps) {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
      <h3 className="text-lg font-semibold mb-4">Why Join Us</h3>

      <div className="space-y-2 mb-5">
        <label className="block text-sm font-medium text-gray-700">
          Why Join Us <span className="text-red-500">*</span>
        </label>
        <textarea
          name="why_join_us"
          value={formData.why_join_us || ""}
          onChange={handleChange}
          placeholder="Tell potential candidates why they should join your company..."
          rows={5}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <p className="text-sm text-gray-500">
          Highlight your company culture, growth opportunities, and what makes
          your workplace special.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Benefits & Perks
        </label>
        <textarea
          name="benefits"
          value={formData.benefits || ""}
          onChange={handleChange}
          placeholder="List benefits like health insurance, flexible hours, remote work options..."
          rows={5}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-sm text-gray-500">
          Describe the benefits and perks that your company offers to employees.
        </p>
      </div>
    </div>
  );
}
