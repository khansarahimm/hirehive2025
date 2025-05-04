import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { prisma } from '@/lib/prisma';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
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
    const jobId = formData.get('jobId');
    const fullName = formData.get('fullName');
    const email = formData.get('email');
    const coverLetter = formData.get('coverLetter');
    const linkedinUrl = formData.get('linkedinUrl');
    const resume = formData.get('resume') as File;

    if (!jobId || !fullName || !email || !resume) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email as string)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate LinkedIn URL if provided
    if (linkedinUrl) {
      const linkedinRegex = /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/;
      if (!linkedinRegex.test(linkedinUrl as string)) {
        return NextResponse.json(
          { success: false, message: 'Invalid LinkedIn profile URL' },
          { status: 400 }
        );
      }
    }

    // Check if job exists and is active
    const job = await prisma.jobpostings.findFirst({
      where: {
        job_id: Number(jobId),
        status: 'active',
        expiry_date: {
          gt: new Date(),
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { success: false, message: 'Job not found or expired' },
        { status: 404 }
      );
    }

    // Check if user has already applied
    const existingApplication = await prisma.jobapplications.findFirst({
      where: {
        job_id: Number(jobId),
        job_seeker_id: userData.userId,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { success: false, message: 'You have already applied for this job' },
        { status: 400 }
      );
    }

    // Validate resume file
    if (resume.type !== 'application/pdf') {
      return NextResponse.json(
        { success: false, message: 'Only PDF files are allowed' },
        { status: 400 }
      );
    }

    if (resume.size > 5 * 1024 * 1024) { // 5MB limit
      return NextResponse.json(
        { success: false, message: 'Resume file size should be less than 5MB' },
        { status: 400 }
      );
    }

    // Save the resume file
    const bytes = await resume.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${resume.name}`;
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'resumes');
    await writeFile(join(uploadDir, fileName), buffer);

    // Create the application
    const application = await prisma.jobapplications.create({
      data: {
        job_id: Number(jobId),
        job_seeker_id: userData.userId,
        resume_path: `/uploads/resumes/${fileName}`,
        cover_letter: coverLetter as string || null,
        linkedin_url: linkedinUrl as string || null,
        status: 'pending',
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error('Error submitting application:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 