import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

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

    // Check that the job belongs to this vendor
    const job = await prisma.jobpostings.findFirst({
      where: { job_id: jobId, vendor_id: vendorId },
    });
    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found or not authorized" },
        { status: 404 }
      );
    }

    // Get all applications for this job
    const applications = await prisma.jobapplications.findMany({
      where: { job_id: jobId },
      include: {
        users: { select: { name: true, email: true } },
      },
      orderBy: { application_date: "desc" },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications for job:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
