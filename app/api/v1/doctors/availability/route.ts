
// app/api/v1/doctors/availability/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const availabilitySchema = z.object({
  schedules: z.array(
    z.object({
      dayOfWeek: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']),
      startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
      slotDuration: z.number().int().min(15).max(120),
      isActive: z.boolean().optional().default(true),
    })
  ),
});

// POST - Set doctor availability
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId || userRole !== 'DOCTOR') {
      return NextResponse.json(
        { error: 'Access denied. Doctor role required.' },
        { status: 403 }
      );
    }

    // Get doctor profile
    const doctor = await prisma.doctor.findFirst({
      where: { userId: parseInt(userId) },
    });

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor profile not found. Please create profile first.' },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Validate request body
    const validationResult = availabilitySchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { schedules } = validationResult.data;

    // Validate time slots
    for (const schedule of schedules) {
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);

      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      if (startMinutes >= endMinutes) {
        return NextResponse.json(
          { 
            error: 'Invalid time range', 
            details: `End time must be after start time for ${schedule.dayOfWeek}` 
          },
          { status: 400 }
        );
      }

      const duration = endMinutes - startMinutes;
      if (duration < schedule.slotDuration) {
        return NextResponse.json(
          { 
            error: 'Invalid slot duration', 
            details: `Slot duration exceeds available time for ${schedule.dayOfWeek}` 
          },
          { status: 400 }
        );
      }
    }

    // Delete existing availability for the doctor
    await prisma.doctorAvailability.deleteMany({
      where: { doctorId: doctor.id },
    });

    // Create new availability slots
    const availability = await prisma.doctorAvailability.createMany({
      data: schedules.map(schedule => ({
        doctorId: doctor.id,
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        slotDuration: schedule.slotDuration,
        isActive: schedule.isActive ?? true,
      })),
    });

    // Fetch created availability
    const createdAvailability = await prisma.doctorAvailability.findMany({
      where: { doctorId: doctor.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });

    return NextResponse.json({
      message: 'Availability set successfully',
      availability: createdAvailability,
    });
  } catch (error) {
    console.error('Set availability error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET - Get doctor availability
export async function GET(request: NextRequest) {
  try {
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
    });

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor profile not found' },
        { status: 404 }
      );
    }

    const availability = await prisma.doctorAvailability.findMany({
      where: { doctorId: doctor.id },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });

    return NextResponse.json({ availability });
  } catch (error) {
    console.error('Get availability error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
