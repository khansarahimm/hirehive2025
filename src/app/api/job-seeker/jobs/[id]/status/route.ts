import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  context: { params: { id: string } }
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
    const { id } = await context.params;
    const jobId = parseInt(id);

    // Check if the job seeker has applied for this job
    const application = await prisma.jobapplications.findFirst({
      where: {
        job_id: jobId,
        job_seeker_id: jobSeekerId,
      },
    });

    // Check if the job seeker has saved this job
    const savedJob = await prisma.savedjobs.findFirst({
      where: {
        job_id: jobId,
        user_id: jobSeekerId,
      },
    });

    return NextResponse.json({
      hasApplied: !!application,
      isSaved: !!savedJob,
    });
  } catch (error) {
    console.error("Error fetching job status:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 