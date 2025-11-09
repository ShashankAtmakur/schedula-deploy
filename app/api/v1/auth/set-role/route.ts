import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const schema = z.object({
    role: z.enum(['PATIENT', 'DOCTOR']),
});

export async function POST(request: NextRequest) {
    const body = await request.json();
    const validation = schema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json({ error: 'Invalid role', details: validation.error.issues }, { status: 400 });
    }

    // Assuming you attach user info in request headers via your middleware:
    const userId = request.headers.get('x-user-id');
    if (!userId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    await prisma.user.update({
        where: { id: parseInt(userId) },
        data: { role: validation.data.role },
    });

    return NextResponse.json({ message: 'Role updated successfully' });
}
