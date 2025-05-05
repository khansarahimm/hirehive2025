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

    // Check if the job exists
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

    // Check if the job is already saved
    const existingSavedJob = await prisma.savedjobs.findFirst({
      where: {
        job_id: jobId,
        user_id: jobSeekerId,
      },
    });

    if (existingSavedJob) {
      return NextResponse.json(
        { success: false, message: "Job already saved" },
        { status: 400 }
      );
    }

    // Save the job
    const savedJob = await prisma.savedjobs.create({
      data: {
        job_id: jobId,
        user_id: jobSeekerId,
        saved_date: new Date(),
      },
    });

    return NextResponse.json(savedJob, { status: 201 });
  } catch (error) {
    console.error("Error saving job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function DELETE(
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

    // Delete the saved job
    await prisma.savedjobs.deleteMany({
      where: {
        job_id: jobId,
        user_id: jobSeekerId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error unsaving job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 