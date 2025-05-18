/**
 * Calculate the profile completion percentage
 * @param {Object} profileData - The vendor profile data
 * @returns {number} - Percentage of profile completion (0-100)
 */
export const calculateProfileCompletion = (profileData: any): number => {
  if (!profileData) return 0;

  // Define fields and their weights (importance)
  const fields = [
    { name: "company_name", weight: 15 },
    { name: "description", weight: 15 },
    { name: "industry", weight: 10 },
    { name: "headquarters", weight: 10 },
    { name: "why_join_us", weight: 10 },
    { name: "contact_email", weight: 10 },
    { name: "logo", weight: 10 },
    { name: "website", weight: 5 },
    { name: "benefits", weight: 5 },
    { name: "company_size", weight: 5 },
    { name: "founded_year", weight: 5 },
  ];

  // Calculate total weight (fixed sum of all field weights)
  const totalWeight = fields.reduce((sum, field) => sum + field.weight, 0);

  // Calculate completed weight (only count each field once)
  let completedWeight = 0;

  // Use a Set to track which fields have been counted
  const countedFields = new Set();

  fields.forEach((field) => {
    // Only count each field once
    if (
      !countedFields.has(field.name) &&
      profileData[field.name] &&
      (typeof profileData[field.name] === "string"
        ? profileData[field.name].trim() !== ""
        : true)
    ) {
      completedWeight += field.weight;
      countedFields.add(field.name);
    }
  });

  // Calculate percentage
  return Math.round((completedWeight / totalWeight) * 100);
};

/**
 * Get missing/completed items for vendor profile progress checklist
 * @param {Object} profileData - The vendor profile data
 * @returns {Array<{label: string, completed: boolean}>}
 */
export const getVendorProfileMissingItems = (profileData: any) => {
  if (!profileData) return [];
  const fields = [
    { name: "company_name", label: "Add company name" },
    { name: "description", label: "Add company description" },
    { name: "industry", label: "Add industry" },
    { name: "headquarters", label: "Add headquarters location" },
    { name: "why_join_us", label: "Add 'Why Join Us'" },
    { name: "contact_email", label: "Add contact email" },
    { name: "logo", label: "Upload company logo" },
    { name: "website", label: "Add company website" },
    { name: "benefits", label: "Add company benefits" },
    { name: "company_size", label: "Add company size" },
    { name: "founded_year", label: "Add founded year" },
  ];
  return fields.map(field => ({
    label: field.label,
    completed:
      profileData[field.name] &&
      (typeof profileData[field.name] === "string"
        ? profileData[field.name].trim() !== ""
        : true),
  }));
};
