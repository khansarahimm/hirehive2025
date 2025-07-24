import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

export async function GET(request: Request, { params }: { params: { id: string } }) {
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
    const applicationId = Number(params.id);

    // Get the application for this job seeker
    const application = await prisma.jobapplications.findFirst({
      where: {
        application_id: applicationId,
        job_seeker_id: jobSeekerId,
      },
      include: {
        jobpostings: {
          select: {
            job_id: true,
            title: true,
            description: true,
            requirements: true,
            location: true,
            job_type: true,
            salary_min: true,
            salary_max: true,
            posted_date: true,
            expiry_date: true,
            users: {
              select: {
                vendorprofile: {
                  select: {
                    company_name: true,
                    logo: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { success: false, message: "Application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error fetching application by id:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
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
    const applicationId = Number(params.id);
    const body = await request.json();
    const { status } = body;

    // Only allow updating status to 'withdrawn' (or similar)
    if (!['withdrawn', 'archived'].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status update" },
        { status: 400 }
      );
    }

    // Update the application status if it belongs to the user
    const updated = await prisma.jobapplications.updateMany({
      where: {
        application_id: applicationId,
        job_seeker_id: jobSeekerId,
      },
      data: { status },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { success: false, message: "Application not found or not authorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating application status:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 