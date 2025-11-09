
// app/api/v1/auth/signin/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { comparePassword } from '@/lib/auth/password';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';
import { z } from 'zod';

const prisma = new PrismaClient();

const signinSchema = z.object({
  emailOrPhone: z.string(),
  password: z.string().optional(),
  oauthProvider: z.enum(['google']).optional(),
  oauthToken: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = signinSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.issues },
        { status: 400 }
      );
    }

    const { emailOrPhone, password, oauthProvider, oauthToken } = validationResult.data;

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailOrPhone },
          { mobileNumber: emailOrPhone },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if user is active (skip in dev when DEV_SKIP_OTP=true)
    const devSkipOtp = process.env.DEV_SKIP_OTP === 'true';
    if (!devSkipOtp && !user.isActive) {
      return NextResponse.json(
        { error: 'Account not verified. Please verify your email or phone.' },
        { status: 403 }
      );
    }

    // Handle OAuth signin
    if (oauthProvider === 'google' && oauthToken) {
      try {
        const { verifyGoogleIdToken } = await import('@/lib/auth/google');
        const googleUser = await verifyGoogleIdToken(oauthToken);
        if (!googleUser || !googleUser.email) {
          return NextResponse.json({ error: 'Invalid Google token' }, { status: 400 });
        }

        const googleEmail = googleUser.email as string;
        let user = await prisma.user.findFirst({ where: { email: googleEmail } });
        if (!user) {
          user = await prisma.user.create({ data: { email: googleEmail, name: (googleUser.name as string) || null, passwordHash: null, role: 'PATIENT', isActive: true } });
        }

        // Generate tokens and return
        const accessToken = generateAccessToken({ userId: user.id, email: user.email!, role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN' });
        const refreshToken = generateRefreshToken({ userId: user.id, email: user.email!, role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN' });
        const { passwordHash: _passwordHash, ...userWithoutPassword } = user;
        return NextResponse.json({ message: 'Login successful', user: userWithoutPassword, tokens: { accessToken, refreshToken, expiresIn: 3600 } });
      } catch (err) {
        console.error('Google signin error:', err);
        return NextResponse.json({ error: 'Google token verification failed' }, { status: 400 });
      }
    } else if (password) {
      // Verify password
      if (!user.passwordHash) {
        return NextResponse.json(
          { error: 'This account uses OAuth. Please sign in with Google.' },
          { status: 400 }
        );
      }

      const isPasswordValid = await comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Password or OAuth token is required' },
        { status: 400 }
      );
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email!,
      role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN',
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email!,
      role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN',
    });

    // Remove sensitive data
    const { passwordHash, ...userWithoutPassword } = user;

    return NextResponse.json({
      message: 'Login successful',
      user: userWithoutPassword,
      tokens: {
        accessToken,
        refreshToken,
        expiresIn: 3600,
      },
    });
  } catch (error) {
    console.error('Signin error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
