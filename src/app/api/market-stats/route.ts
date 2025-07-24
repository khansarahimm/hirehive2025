import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    // Get total active jobs
    const totalJobsResult = await db.jobpostings.count({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
      },
    });

    // Get average salary
    const salaryResult = await db.jobpostings.aggregate({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
      },
      _avg: {
        salary_max: true,
      },
    });

    // Get remote jobs percentage
    const totalActiveJobs = await db.jobpostings.count({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
      },
    });

    // Count jobs with "remote" or "Remote" in location
    const remoteJobs = await db.jobpostings.count({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
        OR: [
          { location: { contains: "remote" } },
          { location: { contains: "Remote" } }
        ]
      },
    });

    const remotePercentage = totalActiveJobs > 0 
      ? Math.round((remoteJobs / totalActiveJobs) * 100) 
      : 0;

    const avgSalary = salaryResult._avg.salary_max 
      ? Number(salaryResult._avg.salary_max) 
      : 0;

    return NextResponse.json({
      totalJobs: totalJobsResult,
      avgSalary: Math.round(avgSalary),
      remotePercentage,
    });
  } catch (error) {
    console.error("Error fetching market stats:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch market statistics",
      },
      { status: 500 }
    );
  }
} 