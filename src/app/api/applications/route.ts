import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. Fetch jobs from the database
    const dbJobs = await prisma.jobpostings.findMany({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
      },
      include: {
        jobcategories: { select: { name: true } },
        users: { select: { vendorprofile: { select: { company_name: true, logo: true } } } },
      },
      orderBy: { posted_date: "desc" },
    });

    // 2. Read jobs from jobs.json
    const jobsJsonPath = path.join(process.cwd(), "jobs.json");
    let jsonJobs = [];
    if (fs.existsSync(jobsJsonPath)) {
      const fileContent = fs.readFileSync(jobsJsonPath, "utf-8");
      const jobs = JSON.parse(fileContent);

      // 3. Map JSON jobs to match DB structure
      jsonJobs = jobs.map((job, idx) => ({
        job_id: `json-${idx}`,
        title: job.Title,
        description: job.Description,
        location: job.Location,
        job_type: job.Type,
        posted_date: parsePostedDate(job["Posted On"]),
        expiry_date: job["Expiry Date"] && !isNaN(Date.parse(job["Expiry Date"])) ? job["Expiry Date"] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        salary_min: job.Salary,
        jobcategories: { name: job.Catagory },
        users: { vendorprofile: { company_name: job["Company Name"], logo: null } },
        job_url: job["Job URL"],
        domain: job.Domain,
        // add more fields as needed
      }));
    }

    // 4. Combine both lists
    const allJobs = [...dbJobs, ...jsonJobs];

    return NextResponse.json(allJobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}