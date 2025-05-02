import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

// posted jobs ka alag route bnana hai

// GET all jobs for the vendor
export async function GET(request: Request) {
  try {
    // Parse cookies from the request
    const cookieHeader = request.headers.get("cookie");
    const cookiePairs = cookieHeader?.split(";") || [];

    let sessionToken = null;
    for (const pair of cookiePairs) {
      const [name, value] = pair.trim().split("=");
      if (name === "session") {
        sessionToken = decodeURIComponent(value);
        break;
      }
    }

    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userData = await AuthService.verifyToken(sessionToken);
    if (!userData) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const vendorId = userData.userId;

    // Get all jobs for this vendor
    const jobs = await prisma.jobpostings.findMany({
      where: {
        vendor_id: vendorId,
      },
      include: {
        jobcategories: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            jobapplications: true,
          },
        },
      },
      orderBy: {
        posted_date: "desc",
      },
    });

    return NextResponse.json(jobs);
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

// POST a new job
export async function POST(request: Request) {
  try {
    // Parse cookies from the request
    const cookieHeader = request.headers.get("cookie");
    const cookiePairs = cookieHeader?.split(";") || [];

    let sessionToken = null;
    for (const pair of cookiePairs) {
      const [name, value] = pair.trim().split("=");
      if (name === "session") {
        sessionToken = decodeURIComponent(value);
        break;
      }
    }

    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userData = await AuthService.verifyToken(sessionToken);
    if (!userData) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const vendorId = userData.userId;
    const jobData = await request.json();

    // Extract skills from the job data
    const { skills, ...jobDetails } = jobData;

    // Convert expiry_date to ISO format if it exists
    if (jobDetails.expiry_date) {
      jobDetails.expiry_date = new Date(jobDetails.expiry_date).toISOString();
    }

    // Create the job
    const newJob = await prisma.jobpostings.create({
      data: {
        ...jobDetails,
        vendor_id: vendorId,
      },
    });

    // Add skills if provided
    if (skills && skills.length > 0) {
      const skillConnections = skills.map((skillId: number) => ({
        job_id: newJob.job_id,
        skill_id: skillId,
      }));

      await prisma.jobskills.createMany({
        data: skillConnections,
      });
    }

    // Log activity
    await prisma.activitylog.create({
      data: {
        user_id: vendorId,
        action: "CREATE_JOB",
        description: `Created job: ${jobData.title}`,
        ip_address: request.headers.get("x-forwarded-for") || "",
      },
    });

    return NextResponse.json(newJob, { status: 201 });
  } catch (error) {
    console.error("Error creating job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
