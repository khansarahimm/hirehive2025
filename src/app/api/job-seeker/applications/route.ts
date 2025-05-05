import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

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

    const jobSeekerId = userData.userId;

    // Get all applications for this job seeker
    const applications = await prisma.jobapplications.findMany({
      where: {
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
        users: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        application_date: "desc",
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 