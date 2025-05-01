import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { AuthService } from "@/lib/services/auth.service";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const sessionToken = cookieStore.get("session")?.value;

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

    const userId = userData.id;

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

    // Process the file upload
    const formData = await request.formData();
    const file = formData.get("logo") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "File must be an image" },
        { status: 400 }
      );
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "File size must be less than 2MB" },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), "public/uploads/logos");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const fileExtension = file.name.split(".").pop();
    const uniqueFilename = `${userId}_${uuidv4()}.${fileExtension}`;
    const filePath = join(uploadDir, uniqueFilename);

    // Save the file
    const fileBuffer = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(fileBuffer));

    // Generate URL path for the file
    const logoUrl = `/uploads/logos/${uniqueFilename}`;

    // Update vendor profile with new logo URL
    const vendorProfile = await prisma.vendorprofile.findFirst({
      where: { user_id: userId },
    });

    if (vendorProfile) {
      await prisma.vendorprofile.update({
        where: { profile_id: vendorProfile.profile_id },
        data: { logo: logoUrl },
      });
    }

    return NextResponse.json({ logoUrl });
  } catch (error) {
    console.error("Error uploading logo:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};
