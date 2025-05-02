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
    const vendorId = userData.userId;

    // Get all job IDs for this vendor
    const jobs = await prisma.jobpostings.findMany({
      where: { vendor_id: vendorId },
      select: { job_id: true },
    });
    const jobIds = jobs.map((j) => j.job_id);

    // Count savedjobs for these job IDs
    const count = await prisma.savedjobs.count({
      where: { job_id: { in: jobIds } },
    });

    return NextResponse.json({ count });
  } catch (error) {
    console.error("Error fetching saved jobs count:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}