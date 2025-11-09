import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import Twilio from 'twilio';

const prisma = new PrismaClient();

const sendOtpSchema = z.object({
  emailOrPhone: z.string(),
});

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
    }

    const { emailOrPhone } = parsed.data;

    // Find user by email or mobileNumber
    const user = await prisma.user.findFirst({ where: { OR: [{ email: emailOrPhone }, { mobileNumber: emailOrPhone }] } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 10); // 10 minutes

    await prisma.otp.create({
      data: {
        userId: user.id,
        code,
        expiresAt,
      },
    });

    // Send via Twilio SMS if configured, otherwise log to console.
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_FROM;

    if (twilioSid && twilioToken && twilioFrom && user.mobileNumber) {
      try {
        const client = Twilio(twilioSid, twilioToken);
        await client.messages.create({ body: `Your verification code is ${code}`, from: twilioFrom, to: user.mobileNumber });
        console.log(`Sent OTP to ${user.mobileNumber} for user ${user.id}`);
      } catch (err) {
        console.error('Twilio send error:', err);
        // fallback to logging
        console.log(`OTP for user ${user.id}: ${code}`);
      }
    } else {
      console.log(`OTP for user ${user.id}: ${code}`);
    }

    return NextResponse.json({ message: 'OTP generated and (attempted) sent' });
  } catch (err) {
    console.error('Send OTP error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
