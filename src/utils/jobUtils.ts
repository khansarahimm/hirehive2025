import { JobType } from "@/types/job/jobTypes";

export const formatCurrency = (amount: number | string | undefined): string => {
  if (amount === undefined) return "";

  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(numAmount);
};

export const formatDate = (date: Date | string | undefined): string => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const getJobTypeLabel = (jobType?: JobType): string => {
  switch (jobType) {
    case JobType.REMOTE:
      return "Remote";
    case JobType.ONSITE:
      return "On-site";
    case JobType.HYBRID:
      return "Hybrid";
    default:
      return "Not specified";
  }
};

export const calculateDaysRemaining = (
  expiryDate?: Date | string
): number | null => {
  if (!expiryDate) return null;

  const expiry = new Date(expiryDate);
  const today = new Date();

  // Reset time to midnight for accurate day calculation
  expiry.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
};

export const isJobExpired = (expiryDate?: Date | string): boolean => {
  if (!expiryDate) return false;

  const expiry = new Date(expiryDate);
  const today = new Date();

  return expiry < today;
};

export const isJobClosed = (job: {
  status: string;
  expiry_date?: Date | string | null;
}): boolean => {
  if (job.status === "closed") return true;
  if (job.expiry_date) {
    const expiry = new Date(job.expiry_date);
    const today = new Date();
    return expiry < today;
  }
  return false;
};
