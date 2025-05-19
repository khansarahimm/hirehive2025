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
import {
  FiSave,
  FiArrowLeft,
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiList,
  FiUsers,
  FiCalendar,
} from "react-icons/fi";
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
    <div className="min-h-screen bg-gray-50 text-gray-900 p-6">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center">
            <Link
              href="/vendor/jobs"
              className="mr-4 text-gray-400 hover:text-blue-700 transition"
            >
              <FiArrowLeft size={20} />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? "Edit Job" : "Create New Job"}
            </h1>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-6 py-3 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiSave className="mr-2" />
            {isSubmitting ? "Saving..." : "Save Job"}
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8">
          {/* Basic Information Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiBriefcase className="mr-2 text-[#5f6cff]" />
              Basic Information
            </h2>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-500 mb-2"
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
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>

              <div>
                <label
                  htmlFor="category_id"
                  className="block text-sm font-medium text-gray-500 mb-2"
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
                  className="react-select-container"
                  classNamePrefix="react-select"
                  isClearable
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      backgroundColor: "#f8fafc",
                      borderColor: state.isFocused ? "#5f6cff" : "#e5e7eb",
                      boxShadow: state.isFocused
                        ? "0 0 0 2px #c7d2fe"
                        : undefined,
                      "&:hover": {
                        borderColor: "#5f6cff",
                      },
                      minHeight: 44,
                    }),
                    menu: (base) => ({
                      ...base,
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      zIndex: 20,
                    }),
                    option: (base, state) => ({
                      ...base,
                      backgroundColor: state.isFocused ? "#e0e7ff" : "#fff",
                      color: "#1e293b",
                      "&:hover": {
                        backgroundColor: "#e0e7ff",
                      },
                    }),
                    singleValue: (base) => ({
                      ...base,
                      color: "#1e293b",
                    }),
                    input: (base) => ({
                      ...base,
                      color: "#1e293b",
                    }),
                  }}
                />
              </div>
            </div>
          </div>

          {/* Location & Type Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiMapPin className="mr-2 text-[#5f6cff]" />
              Location & Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="job_type"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Job Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="job_type"
                  name="job_type"
                  required
                  value={formData.job_type || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                >
                  <option value={JobType.REMOTE}>Remote</option>
                  <option value={JobType.ONSITE}>On-site</option>
                  <option value={JobType.HYBRID}>Hybrid</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., New York, NY"
                />
              </div>
            </div>
          </div>

          {/* Salary & Experience Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiDollarSign className="mr-2 text-[#5f6cff]" />
              Salary & Experience
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="salary_min"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Minimum Salary
                </label>
                <input
                  type="number"
                  id="salary_min"
                  name="salary_min"
                  value={formData.salary_min || ""}
                  onChange={handleNumberChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., 50000"
                  min="0"
                  step="1000"
                />
              </div>

              <div>
                <label
                  htmlFor="salary_max"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Maximum Salary
                </label>
                <input
                  type="number"
                  id="salary_max"
                  name="salary_max"
                  value={formData.salary_max || ""}
                  onChange={handleNumberChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., 80000"
                  min="0"
                  step="1000"
                />
              </div>

              <div>
                <label
                  htmlFor="experience_min"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Minimum Experience (years)
                </label>
                <input
                  type="number"
                  id="experience_min"
                  name="experience_min"
                  value={formData.experience_min || ""}
                  onChange={handleNumberChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., 2"
                  min="0"
                />
              </div>

              <div>
                <label
                  htmlFor="experience_max"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Maximum Experience (years)
                </label>
                <input
                  type="number"
                  id="experience_max"
                  name="experience_max"
                  value={formData.experience_max || ""}
                  onChange={handleNumberChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="e.g., 5"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Skills Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiList className="mr-2 text-[#5f6cff]" />
              Required Skills
            </h2>
            <div>
              <Select
                id="skills"
                isMulti
                name="skills"
                options={skills}
                value={selectedSkills}
                onChange={handleSkillsChange}
                placeholder="Select skills"
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base, state) => ({
                    ...base,
                    backgroundColor: "#f8fafc",
                    borderColor: state.isFocused ? "#5f6cff" : "#e5e7eb",
                    boxShadow: state.isFocused
                      ? "0 0 0 2px #c7d2fe"
                      : undefined,
                    "&:hover": {
                      borderColor: "#5f6cff",
                    },
                    minHeight: 44,
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                    zIndex: 20,
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused ? "#e0e7ff" : "#fff",
                    color: "#1e293b",
                    "&:hover": {
                      backgroundColor: "#e0e7ff",
                    },
                  }),
                  multiValue: (base) => ({
                    ...base,
                    backgroundColor: "#e0e7ff",
                  }),
                  multiValueLabel: (base) => ({
                    ...base,
                    color: "#1e293b",
                  }),
                  multiValueRemove: (base) => ({
                    ...base,
                    color: "#1e293b",
                    "&:hover": {
                      backgroundColor: "#c7d2fe",
                      color: "#1e293b",
                    },
                  }),
                }}
              />
            </div>
          </div>

          {/* Description & Requirements Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiUsers className="mr-2 text-[#5f6cff]" />
              Description & Requirements
            </h2>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-500 mb-2"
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
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="Describe the job role, responsibilities, and other details..."
                />
              </div>

              <div>
                <label
                  htmlFor="requirements"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Requirements
                </label>
                <textarea
                  id="requirements"
                  name="requirements"
                  value={formData.requirements || ""}
                  onChange={handleChange}
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="List the requirements for this job..."
                />
              </div>

              <div>
                <label
                  htmlFor="who_should_apply"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Who Should Apply
                </label>
                <textarea
                  id="who_should_apply"
                  name="who_should_apply"
                  value={formData.who_should_apply || ""}
                  onChange={handleChange}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  placeholder="Describe the ideal candidate for this position..."
                />
              </div>
            </div>
          </div>

          {/* Status & Expiry Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FiCalendar className="mr-2 text-[#5f6cff]" />
              Status & Expiry
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="status"
                  name="status"
                  required
                  value={formData.status || ""}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                >
                  <option value={JobStatus.ACTIVE}>Active</option>
                  <option value={JobStatus.CLOSED}>Closed</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="expiry_date"
                  className="block text-sm font-medium text-gray-500 mb-2"
                >
                  Expiry Date
                </label>
                <input
                  type="date"
                  id="expiry_date"
                  name="expiry_date"
                  value={
                    formData.expiry_date
                      ? new Date(formData.expiry_date)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
