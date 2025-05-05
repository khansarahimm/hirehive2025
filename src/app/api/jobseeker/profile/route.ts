import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { AuthService } from "@/lib/services/auth.service";
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { mkdir } from 'fs/promises';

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

    // Get the job seeker's profile
    const profile = await prisma.jobseekerprofile.findFirst({
      where: {
        user_id: userData.userId,
      },
      include: {
        users: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PUT(request: Request) {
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

    const formData = await request.formData();
    const education = formData.get('education') as string;
    const experience = formData.get('experience') as string;
    const photo = formData.get('photo') as File | null;
    const resume = formData.get('resume') as File | null;

    // Validate file types and sizes
    if (photo) {
      if (!photo.type.startsWith('image/')) {
        return NextResponse.json(
          { success: false, message: 'Only image files are allowed for profile photo' },
          { status: 400 }
        );
      }
      if (photo.size > 5 * 1024 * 1024) { // 5MB limit
        return NextResponse.json(
          { success: false, message: 'Photo size should be less than 5MB' },
          { status: 400 }
        );
      }
    }

    if (resume) {
      if (resume.type !== 'application/pdf') {
        return NextResponse.json(
          { success: false, message: 'Only PDF files are allowed for resume' },
          { status: 400 }
        );
      }
      if (resume.size > 5 * 1024 * 1024) { // 5MB limit
        return NextResponse.json(
          { success: false, message: 'Resume size should be less than 5MB' },
          { status: 400 }
        );
      }
    }

    // Create upload directories if they don't exist
    const photoUploadDir = join(process.cwd(), 'public', 'uploads', 'photos');
    const resumeUploadDir = join(process.cwd(), 'public', 'uploads', 'resumes');
    await mkdir(photoUploadDir, { recursive: true });
    await mkdir(resumeUploadDir, { recursive: true });

    // Save files if provided
    let photoPath = null;
    let resumePath = null;

    if (photo) {
      const bytes = await photo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileName = `${Date.now()}-${photo.name}`;
      await writeFile(join(photoUploadDir, fileName), buffer);
      photoPath = `/uploads/photos/${fileName}`;
    }

    if (resume) {
      const bytes = await resume.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileName = `${Date.now()}-${resume.name}`;
      await writeFile(join(resumeUploadDir, fileName), buffer);
      resumePath = `/uploads/resumes/${fileName}`;
    }

    // First find the existing profile
    const existingProfile = await prisma.jobseekerprofile.findFirst({
      where: {
        user_id: userData.userId,
      },
    });

    let profile;
    if (existingProfile) {
      // Update existing profile
      const updateData = {
        education,
        experience,
        ...(photoPath && { photo: photoPath }),
        ...(resumePath && { resume: resumePath }),
      };

      profile = await prisma.jobseekerprofile.update({
        where: {
          profile_id: existingProfile.profile_id,
        },
        data: updateData,
        include: {
          users: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });
    } else {
      // Create new profile
      const createData = {
        user_id: userData.userId,
        education,
        experience,
        ...(photoPath && { photo: photoPath }),
        ...(resumePath && { resume: resumePath }),
      };

      profile = await prisma.jobseekerprofile.create({
        data: createData,
        include: {
          users: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 