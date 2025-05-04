import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = await context.params;
    const jobId = parseInt(id);

    if (isNaN(jobId)) {
      return NextResponse.json(
        { success: false, message: "Invalid job ID" },
        { status: 400 }
      );
    }

    const job = await prisma.jobpostings.findFirst({
      where: {
        job_id: jobId,
        OR: [
          {
            status: "active",
            expiry_date: {
              gt: new Date(),
            },
          },
          {
            status: "active",
            expiry_date: null,
          },
        ],
      },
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
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error("Error fetching job details:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 