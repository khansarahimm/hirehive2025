export interface VendorProfileFormData {
  company_name?: string;
  website?: string;
  description?: string;
  logo?: string | null;
  industry?: string;
  company_size?: string;
  founded_year?: number | string;
  headquarters?: string;
  why_join_us?: string;
  benefits?: string;
  social_linkedin?: string;
  social_twitter?: string;
  social_facebook?: string;
  contact_email?: string;
  contact_phone?: string;
  profile_complete?: number;
  [key: string]: any;
}
