"use client";

import { useState, useEffect, FormEvent } from "react";
import {
  JobFormData,
  JobType,
  JobStatus,
  CategoryOption,
  SkillOption,
} from "@/types/job/jobTypes";
import { useRouter } from "next/navigation";
import { FiSave, FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import Select from "react-select";

interface JobFormProps {
  initialData?: JobFormData;
  jobId?: number;
  isEditing?: boolean;
}

export default function JobForm({
  initialData,
  jobId,
  isEditing = false,
}: JobFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<JobFormData>(
    initialData || {
      title: "",
      description: "",
      job_type: JobType.ONSITE,
      status: JobStatus.ACTIVE,
    }
  );

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [skills, setSkills] = useState<SkillOption[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<SkillOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch categories
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");
        if (response.ok) {
          const data = await response.json();
          setCategories(
            data.map((category: any) => ({
              value: category.category_id,
              label: category.name,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    // Fetch skills
    const fetchSkills = async () => {
      try {
        const response = await fetch("/api/skills");
        if (response.ok) {
          const data = await response.json();
          setSkills(
            data.map((skill: any) => ({
              value: skill.skill_id,
              label: skill.skill_name,
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching skills:", error);
      }
    };

    // Fetch job skills if editing
    const fetchJobSkills = async () => {
      if (isEditing && jobId) {
        try {
          const response = await fetch(`/api/vendor/jobs/${jobId}/skills`);
          if (response.ok) {
            const data = await response.json();
            const jobSkills = data.map((item: any) => ({
              value: item.skill_id,
              label: item.skills.skill_name,
            }));
            setSelectedSkills(jobSkills);
          }
        } catch (error) {
          console.error("Error fetching job skills:", error);
        }
      }
    };

    fetchCategories();
    fetchSkills();
    fetchJobSkills();
  }, [isEditing, jobId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value === "" ? undefined : Number(value),
    }));
  };

  const handleCategoryChange = (selectedOption: any) => {
    setFormData((prev) => ({
      ...prev,
      category_id: selectedOption ? selectedOption.value : undefined,
    }));
  };

  const handleSkillsChange = (selectedOptions: any) => {
    setSelectedSkills(selectedOptions || []);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Prepare the data
      const jobData = {
        ...formData,
        skills: selectedSkills.map((skill) => skill.value),
      };

      // Determine if we're creating or updating
      const url = isEditing ? `/api/vendor/jobs/${jobId}` : "/api/vendor/jobs";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save job");
      }

      // Redirect to jobs list
      router.push("/vendor/jobs");
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred");
      console.error("Error saving job:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Link
            href="/vendor/jobs"
            className="mr-4 text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold">
            {isEditing ? "Edit Job" : "Create New Job"}
          </h1>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiSave className="mr-2" />
          {isSubmitting ? "Saving..." : "Save Job"}
        </button>
      </div>

      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="bg-white shadow-sm rounded-lg p-6">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Job Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title || ""}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="e.g., Senior Software Engineer"
            />
          </div>

          <div>
            <label
              htmlFor="category_id"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Job Category
            </label>
            <Select
              id="category_id"
              name="category_id"
              options={categories}
              value={categories.find(
                (option) => option.value === formData.category_id
              )}
              onChange={handleCategoryChange}
              placeholder="Select a category"
              className="mt-1 block w-full"
              classNamePrefix="select"
              isClearable
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="job_type"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Job Type <span className="text-red-500">*</span>
              </label>
              <select
                id="job_type"
                name="job_type"
                required
                value={formData.job_type || ""}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value={JobType.REMOTE}>Remote</option>
                <option value={JobType.ONSITE}>On-site</option>
                <option value={JobType.HYBRID}>Hybrid</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="location"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Location
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location || ""}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., New York, NY"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Status <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                required
                value={formData.status || ""}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value={JobStatus.ACTIVE}>Active</option>
                <option value={JobStatus.CLOSED}>Closed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="salary_min"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Minimum Salary
              </label>
              <input
                type="number"
                id="salary_min"
                name="salary_min"
                value={formData.salary_min || ""}
                onChange={handleNumberChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., 50000"
                min="0"
                step="1000"
              />
            </div>

            <div>
              <label
                htmlFor="salary_max"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Maximum Salary
              </label>
              <input
                type="number"
                id="salary_max"
                name="salary_max"
                value={formData.salary_max || ""}
                onChange={handleNumberChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., 80000"
                min="0"
                step="1000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="experience_min"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Minimum Experience (years)
              </label>
              <input
                type="number"
                id="experience_min"
                name="experience_min"
                value={formData.experience_min || ""}
                onChange={handleNumberChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., 2"
                min="0"
              />
            </div>

            <div>
              <label
                htmlFor="experience_max"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Maximum Experience (years)
              </label>
              <input
                type="number"
                id="experience_max"
                name="experience_max"
                value={formData.experience_max || ""}
                onChange={handleNumberChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., 5"
                min="0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="expiry_date"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Expiry Date
            </label>
            <input
              type="date"
              id="expiry_date"
              name="expiry_date"
              value={
                formData.expiry_date
                  ? new Date(formData.expiry_date).toISOString().split("T")[0]
                  : ""
              }
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div>
            <label
              htmlFor="skills"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Required Skills
            </label>
            <Select
              id="skills"
              isMulti
              name="skills"
              options={skills}
              value={selectedSkills}
              onChange={handleSkillsChange}
              placeholder="Select skills"
              className="mt-1 block w-full"
              classNamePrefix="select"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Job Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              value={formData.description || ""}
              onChange={handleChange}
              rows={5}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Describe the job role, responsibilities, and other details..."
            />
          </div>

          <div>
            <label
              htmlFor="requirements"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Requirements
            </label>
            <textarea
              id="requirements"
              name="requirements"
              value={formData.requirements || ""}
              onChange={handleChange}
              rows={4}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="List the requirements for this job..."
            />
          </div>

          <div>
            <label
              htmlFor="who_should_apply"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Who Should Apply
            </label>
            <textarea
              id="who_should_apply"
              name="who_should_apply"
              value={formData.who_should_apply || ""}
              onChange={handleChange}
              rows={3}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Describe the ideal candidate for this position..."
            />
          </div>
        </div>
      </div>
    </form>
  );
}
