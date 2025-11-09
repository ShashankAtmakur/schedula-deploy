import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const otpSchema = z.object({
    emailOrPhone: z.string(),
    otp: z.string().length(6),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const result = otpSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json({ error: 'Validation failed', details: result.error.issues }, { status: 400 });
        }

        const { emailOrPhone, otp } = result.data;

        // Find user
        const user = await prisma.user.findFirst({ where: { OR: [{ email: emailOrPhone }, { mobileNumber: emailOrPhone }] } });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Find OTP record
        const otpRecord = await prisma.otp.findFirst({ where: { userId: user.id, code: otp } });
        if (!otpRecord) {
            return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
        }

        if (otpRecord.expiresAt < new Date()) {
            return NextResponse.json({ error: 'OTP expired' }, { status: 400 });
        }

        // Mark user active and delete otp
        await prisma.user.update({ where: { id: user.id }, data: { isActive: true } });
        await prisma.otp.deleteMany({ where: { id: otpRecord.id } });

        return NextResponse.json({ verified: true, message: 'Verification successful' });
    } catch (err) {
        console.error('Verify OTP error:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}
