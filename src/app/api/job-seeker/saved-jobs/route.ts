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

    // Fetch saved jobs with related data
    const savedJobs = await prisma.savedjobs.findMany({
      where: {
        user_id: jobSeekerId,
        jobpostings: {
          status: "active",
          expiry_date: {
            gt: new Date(),
          },
        },
      },
      include: {
        jobpostings: {
          include: {
            jobcategories: {
              select: {
                name: true,
              },
            },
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
            _count: {
              select: {
                jobapplications: true,
              },
            },
          },
        },
      },
      orderBy: {
        saved_date: "desc",
      },
    });

    return NextResponse.json(savedJobs);
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 