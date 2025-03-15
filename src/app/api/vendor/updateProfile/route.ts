import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { AuthService } from "@/lib/services/auth.service";

const prisma = new PrismaClient();

export async function POST(request: Request) {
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
    const profileData = await request.json();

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

    // Check if profile already exists
    const existingProfile = await prisma.vendorprofile.findFirst({
      where: { user_id: userId },
    });

    let result;

    if (existingProfile) {
      // Update existing profile with type assertion
      result = await prisma.vendorprofile.update({
        where: { profile_id: existingProfile.profile_id },
        data: {
          company_name: profileData.company_name,
          website: profileData.website,
          description: profileData.description,
          industry: profileData.industry,
          company_size: profileData.company_size,
          founded_year: profileData.founded_year
            ? parseInt(profileData.founded_year)
            : null,
          headquarters: profileData.headquarters,
          why_join_us: profileData.why_join_us,
          benefits: profileData.benefits,
          social_linkedin: profileData.social_linkedin,
          social_twitter: profileData.social_twitter,
          social_facebook: profileData.social_facebook,
          contact_email: profileData.contact_email,
          contact_phone: profileData.contact_phone,
          profile_complete: profileData.profile_complete,
          logo: profileData.logo,
        } as any,
      });
    } else {
      // Create new profile with type assertion
      result = await prisma.vendorprofile.create({
        data: {
          user_id: userId,
          company_name: profileData.company_name,
          website: profileData.website,
          description: profileData.description,
          industry: profileData.industry,
          company_size: profileData.company_size,
          founded_year: profileData.founded_year
            ? parseInt(profileData.founded_year)
            : null,
          headquarters: profileData.headquarters,
          why_join_us: profileData.why_join_us,
          benefits: profileData.benefits,
          social_linkedin: profileData.social_linkedin,
          social_twitter: profileData.social_twitter,
          social_facebook: profileData.social_facebook,
          contact_email: profileData.contact_email,
          contact_phone: profileData.contact_phone,
          profile_complete: profileData.profile_complete,
          logo: profileData.logo,
        } as any,
      });
    }

    // Log activity
    await prisma.activitylog.create({
      data: {
        user_id: userId,
        action: existingProfile ? "UPDATE_PROFILE" : "CREATE_PROFILE",
        description: `Vendor ${
          existingProfile ? "updated" : "created"
        } company profile`,
        ip_address: request.headers.get("x-forwarded-for") || "",
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating vendor profile:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
