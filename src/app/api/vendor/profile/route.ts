import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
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

    const userId = userData.userId;

    // Check if user is a vendor
    const user = await prisma.users.findUnique({
      where: { user_id: userId },
      select: { role: true },
    });

    if (!user || user.role !== "vendor") {
      return NextResponse.json(
        { success: false, message: "Forbidden: User is not a vendor" },
        { status: 403 }
      );
    }

    // Get vendor profile
    const profile = await prisma.vendorprofile.findFirst({
      where: { user_id: userId },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error fetching vendor profile:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
