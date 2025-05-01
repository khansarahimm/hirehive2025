import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const jobs = await prisma.jobpostings.findMany({
      where: {
        status: "active",
        expiry_date: {
          gt: new Date(), // Only show jobs that haven't expired
        },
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
      },
      orderBy: {
        posted_date: "desc",
      },
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 