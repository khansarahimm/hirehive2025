import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

// GET a specific job
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const jobId = parseInt(params.id);

    if (isNaN(jobId)) {
      return NextResponse.json(
        { success: false, message: "Invalid job ID" },
        { status: 400 }
      );
    }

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

    // Get the job with details
    const job = await prisma.jobpostings.findFirst({
      where: {
        job_id: jobId,
        vendor_id: vendorId,
      },
      include: {
        jobcategories: {
          select: {
            name: true,
          },
        },
        jobskills: {
          include: {
            skills: {
              select: {
                skill_name: true,
              },
            },
          },
        },
        _count: {
          select: {
            jobapplications: true,
          },
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error("Error fetching job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT to update a job
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const jobId = parseInt(params.id);

    if (isNaN(jobId)) {
      return NextResponse.json(
        { success: false, message: "Invalid job ID" },
        { status: 400 }
      );
    }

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

    // Check if the job exists and belongs to this vendor
    const existingJob = await prisma.jobpostings.findFirst({
      where: {
        job_id: jobId,
        vendor_id: vendorId,
      },
    });

    if (!existingJob) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    // Extract skills from the job data
    const { skills, ...jobDetails } = jobData;

    // Update the job
    const updatedJob = await prisma.jobpostings.update({
      where: {
        job_id: jobId,
      },
      data: jobDetails,
    });

    // Update skills if provided
    if (skills && Array.isArray(skills)) {
      // Delete existing skills
      await prisma.jobskills.deleteMany({
        where: {
          job_id: jobId,
        },
      });

      // Add new skills
      if (skills.length > 0) {
        const skillConnections = skills.map((skillId: number) => ({
          job_id: jobId,
          skill_id: skillId,
        }));

        await prisma.jobskills.createMany({
          data: skillConnections,
        });
      }
    }

    // Log activity
    await prisma.activitylog.create({
      data: {
        user_id: vendorId,
        action: "UPDATE_JOB",
        description: `Updated job: ${jobData.title}`,
        ip_address: request.headers.get("x-forwarded-for") || "",
      },
    });

    return NextResponse.json(updatedJob);
  } catch (error) {
    console.error("Error updating job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE a job
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const jobId = parseInt(params.id);

    if (isNaN(jobId)) {
      return NextResponse.json(
        { success: false, message: "Invalid job ID" },
        { status: 400 }
      );
    }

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

    // Check if the job exists and belongs to this vendor
    const existingJob = await prisma.jobpostings.findFirst({
      where: {
        job_id: jobId,
        vendor_id: vendorId,
      },
    });

    if (!existingJob) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    // Delete the job (cascade will handle related records)
    await prisma.jobpostings.delete({
      where: {
        job_id: jobId,
      },
    });

    // Log activity
    await prisma.activitylog.create({
      data: {
        user_id: vendorId,
        action: "DELETE_JOB",
        description: `Deleted job: ${existingJob.title}`,
        ip_address: request.headers.get("x-forwarded-for") || "",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
