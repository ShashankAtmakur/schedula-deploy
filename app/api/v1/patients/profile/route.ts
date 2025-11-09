
// app/api/v1/patients/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const patientProfileSchema = z.object({
  name: z.string().min(2).max(100),
  age: z.number().int().min(0).max(150).optional(),
  sex: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  weight: z.number().positive().optional(),
  bloodGroup: z.string().optional(),
  medicalHistory: z.string().optional(),
});

// POST/PUT - Upsert patient profile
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
      // ignore debug helper errors in prod
    }
    // Get user ID from middleware-added header
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId || userRole !== 'PATIENT') {
      return NextResponse.json(
        { error: 'Access denied. Patient role required.' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate request body
    const validationResult = patientProfileSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Upsert (find then update or create) patient profile
    let patient = await prisma.patient.findFirst({
      where: { userId: parseInt(userId) },
    });

    if (patient) {
      patient = await prisma.patient.update({
        where: { id: patient.id },
        data: {
          name: data.name,
          age: data.age,
          sex: data.sex,
          weight: data.weight,
          bloodGroup: data.bloodGroup,
          medicalHistory: data.medicalHistory,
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
      patient = await prisma.patient.create({
        data: {
          userId: parseInt(userId),
          name: data.name,
          age: data.age,
          sex: data.sex,
          weight: data.weight,
          bloodGroup: data.bloodGroup,
          medicalHistory: data.medicalHistory,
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

    return NextResponse.json({
      message: 'Profile updated successfully',
      patient,
    });
  } catch (error) {
    console.error('Patient profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET - Retrieve patient profile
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

    if (!userId || userRole !== 'PATIENT') {
      return NextResponse.json(
        { error: 'Access denied. Patient role required.' },
        { status: 403 }
      );
    }

    const patient = await prisma.patient.findFirst({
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
      },
    });

    if (!patient) {
      return NextResponse.json(
        { error: 'Patient profile not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ patient });
  } catch (error) {
    console.error('Get patient profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
