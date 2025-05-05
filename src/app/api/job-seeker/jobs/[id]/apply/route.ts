import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    const jobSeekerId = userData.userId;
    const jobId = parseInt(params.id);

    // Check if the job exists and is active
    const job = await prisma.jobpostings.findFirst({
      where: {
        job_id: jobId,
        status: "active",
        expiry_date: {
          gt: new Date(),
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found or expired" },
        { status: 404 }
      );
    }

    // Check if the job seeker has already applied
    const existingApplication = await prisma.jobapplications.findFirst({
      where: {
        job_id: jobId,
        job_seeker_id: jobSeekerId,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { success: false, message: "Already applied for this job" },
        { status: 400 }
      );
    }

    // Create the application
    const application = await prisma.jobapplications.create({
      data: {
        job_id: jobId,
        job_seeker_id: jobSeekerId,
        status: "pending",
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Error applying for job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 