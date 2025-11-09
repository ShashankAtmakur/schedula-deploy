
// app/api/v1/doctors/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const doctorProfileSchema = z.object({
  name: z.string().min(2).max(100),
  specialization: z.string().min(2).max(100),
  experienceYears: z.number().int().min(0).max(70),
  qualifications: z.string(),
  accolades: z.string().optional(),
  registrationNumber: z.string().min(5).max(50),
  consultationFee: z.number().positive(),
  services: z.array(z.string()).optional(),
});

// POST/PUT - Upsert doctor profile
export async function POST(request: NextRequest) {
  try {
    // Dev debug echo: return headers/body when ?debug=true or x-debug header is present
    try {
      const url = new URL(request.url);
      const debugFlag = url.searchParams.get('debug') === 'true' || request.headers.get('x-debug') === 'true';
      if (debugFlag) {
        const body = await request.json();
        const headers = Object.fromEntries(request.headers.entries());
        return NextResponse.json({ debug: { headers, body } });
      }
    } catch {
      // ignore
    }
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId || userRole !== 'DOCTOR') {
      return NextResponse.json(
        { error: 'Access denied. Doctor role required.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate request body
    const validationResult = doctorProfileSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { services, ...profileData } = validationResult.data;

    // Check if registration number is unique
    const existingDoctor = await prisma.doctor.findFirst({
      where: {
        registrationNumber: profileData.registrationNumber,
        userId: { not: parseInt(userId) },
      },
    });

    if (existingDoctor) {
      return NextResponse.json(
        { error: 'Registration number already exists' },
        { status: 409 }
      );
    }

    // Upsert (find then update or create) doctor profile
    let doctor = await prisma.doctor.findFirst({
      where: { userId: parseInt(userId) },
    });

    if (doctor) {
      doctor = await prisma.doctor.update({
        where: { id: doctor.id },
        data: {
          ...profileData,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              mobileNumber: true,
              name: true,
              role: true,
            },
          },
        },
      });
    } else {
      doctor = await prisma.doctor.create({
        data: {
          userId: parseInt(userId),
          ...profileData,
          isVerified: false,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              mobileNumber: true,
              name: true,
              role: true,
            },
          },
        },
      });
    }

    // Handle services
    if (services && services.length > 0) {
      // Delete existing services
      await prisma.doctorServices.deleteMany({
        where: { doctorId: doctor.id },
      });

      // Create new services
      await prisma.doctorServices.createMany({
        data: services.map(service => ({
          doctorId: doctor.id,
          serviceName: service,
          description: null,
        })),
      });
    }

    // Fetch updated doctor with services
    const updatedDoctor = await prisma.doctor.findUnique({
      where: { id: doctor.id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            mobileNumber: true,
            name: true,
            role: true,
          },
        },
        services: true,
      },
    });

    return NextResponse.json({
      message: 'Profile created successfully. Pending verification.',
      doctor: updatedDoctor,
      verificationStatus: 'PENDING',
    });
  } catch (error) {
    console.error('Doctor profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET - Retrieve doctor profile
export async function GET(request: NextRequest) {
  try {
    // Dev debug echo: return headers/query when ?debug=true or x-debug header is present
    try {
      const url = new URL(request.url);
      const debugFlag = url.searchParams.get('debug') === 'true' || request.headers.get('x-debug') === 'true';
      if (debugFlag) {
        const headers = Object.fromEntries(request.headers.entries());
        const query = Object.fromEntries(url.searchParams.entries());
        return NextResponse.json({ debug: { headers, query } });
      }
    } catch {
      // ignore
    }
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId || userRole !== 'DOCTOR') {
      return NextResponse.json(
        { error: 'Access denied. Doctor role required.' },
        { status: 403 }
      );
    }

    const doctor = await prisma.doctor.findFirst({
      where: { userId: parseInt(userId) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            mobileNumber: true,
            name: true,
            role: true,
            createdAt: true,
          },
        },
        services: true,
        availabilities: {
          where: { isActive: true },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        },
      },
    });

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ doctor });
  } catch (error) {
    console.error('Get doctor profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
