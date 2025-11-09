// app/api/v1/admin/verification-requests/[id]/approve/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, context: { params?: unknown }) {
  const userId = request.headers.get('x-user-id');
  const userRole = request.headers.get('x-user-role');

  if (!userId || userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Access denied. Admins only.' }, { status: 403 });
  }

  // params may be provided as a Promise depending on runtime; normalize.
  const params = await (context?.params instanceof Promise ? context.params : Promise.resolve(context?.params));
  const id = parseInt(params?.id, 10);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  try {
    const token = await prisma.verificationToken.findUnique({ where: { id } });
    if (!token) return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    if (token.status !== 'PENDING') return NextResponse.json({ error: 'Request not pending' }, { status: 400 });

    // mark token approved and set reviewer
    const now = new Date();
    await prisma.verificationToken.update({
      where: { id },
      data: {
        status: 'APPROVED',
        reviewerId: parseInt(userId, 10),
        reviewedAt: now,
      },
    });

    // mark the doctor verified
    await prisma.doctor.update({ where: { id: token.doctorId }, data: { isVerified: true } });

    const doctor = await prisma.doctor.findUnique({ where: { id: token.doctorId }, include: { user: true } });

    return NextResponse.json({ message: 'Approved', doctor });
  } catch (err) {
    console.error('Approve verification failed', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
