// app/api/v1/admin/verification-requests/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  const userRole = request.headers.get('x-user-role');

  if (!userId || userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Access denied. Admins only.' }, { status: 403 });
  }

  try {
    const pending = await prisma.verificationToken.findMany({
      where: { status: 'PENDING' },
      include: {
        doctor: {
          include: {
            user: true,
          },
        },
        reviewer: {
          select: { id: true, email: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ requests: pending });
  } catch (err) {
    console.error('Failed to fetch verification requests', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
