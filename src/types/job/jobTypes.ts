export enum JobType {
  REMOTE = "remote",
  ONSITE = "onsite",
  HYBRID = "hybrid",
}

export enum JobStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  CLOSED = "closed",
}

export interface JobFormData {
  title: string;
  category_id?: number;
  description: string;
  required_skills?: string;
  salary_min?: number;
  salary_max?: number;
  location?: string;
  job_type?: JobType;
  experience_min?: number;
  experience_max?: number;
  requirements?: string;
  who_should_apply?: string;
  expiry_date?: Date | string;
  status?: JobStatus;
}

export interface JobData extends JobFormData {
  job_id: number;
  vendor_id: number;
  posted_date: Date | string;
  jobcategories?: {
    name: string;
  };
  jobskills?: {
    skill_id: number;
    skills: {
      skill_name: string;
    };
  }[];
  _count?: {
    jobapplications: number;
  };
}

export interface SkillOption {
  value: number;
  label: string;
}

export interface CategoryOption {
  value: number;
  label: string;
}
