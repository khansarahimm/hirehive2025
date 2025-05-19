import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/auth.service';
import { prisma } from '@/lib/prisma';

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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userData = await AuthService.verifyToken(sessionToken);
    if (!userData) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Use formData, not json
    const formData = await request.formData();
    const jobIdRaw = formData.get('jobId');
    const jobId = typeof jobIdRaw === 'string' ? parseInt(jobIdRaw, 10) : undefined;
    if (!jobId || isNaN(jobId)) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }
    // You can also get: fullName, email, coverLetter, resume (as File)
    // const fullName = formData.get('fullName');
    // const email = formData.get('email');
    // const coverLetter = formData.get('coverLetter');
    // const resume = formData.get('resume'); // File

    // Check if user has already applied
    const existingApplication = await prisma.jobapplications.findFirst({
      where: {
        job_id: jobId,
        job_seeker_id: userData.userId,
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'You have already applied for this job' },
        { status: 400 }
      );
    }

    // Create new application
    const application = await prisma.jobapplications.create({
      data: {
        job_id: jobId,
        job_seeker_id: userData.userId,
        status: 'pending',
        application_date: new Date(),
      },
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error('Error creating application:', error);
    return NextResponse.json(
      { error: 'Failed to create application' },
      { status: 500 }
    );
  }
}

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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userData = await AuthService.verifyToken(sessionToken);
    if (!userData) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');

    if (jobId) {
      // Get application status for specific job
      const application = await prisma.jobapplications.findFirst({
        where: {
          job_id: parseInt(jobId),
          job_seeker_id: userData.userId,
        },
      });

      return NextResponse.json({ status: application?.status || null });
    }

    // Get all applications for user
    const applications = await prisma.jobapplications.findMany({
      where: {
        job_seeker_id: userData.userId,
      },
      include: {
        jobpostings: {
          include: {
            users: {
              include: {
                vendorprofile: true,
              },
            },
          },
        },
      },
      orderBy: {
        application_date: 'desc',
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
} 