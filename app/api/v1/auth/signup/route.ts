
// app/api/v1/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { hashPassword, validatePasswordStrength } from '@/lib/auth/password';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schema
const signupSchema = z.object({
  email: z.string().email().optional(),
  mobileNumber: z.string().regex(/^\+?[1-9]\d{9,14}$/).optional(),
  password: z.string().min(8).optional(),
  role: z.enum(['PATIENT', 'DOCTOR']),
  name: z.string().min(2).max(100).optional(),
  // OAuth fields
  oauthProvider: z.enum(['google']).optional(),
  oauthToken: z.string().optional(),
}).refine(
  (data) => data.email || data.mobileNumber,
  { message: 'Either email or mobile number is required' }
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = signupSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Validation failed', 
          details: validationResult.error.issues 
        },
        { status: 400 }
      );
    }

    const { email, mobileNumber, password, role, name, oauthProvider, oauthToken } = validationResult.data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email || undefined },
          { mobileNumber: mobileNumber || undefined },
        ],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists with this email or mobile number' },
        { status: 409 }
      );
    }

    let hashedPassword: string | null = null;

    // Handle OAuth signup
    if (oauthProvider === 'google' && oauthToken) {
      // Verify Google OAuth token
      try {
        const { verifyGoogleIdToken } = await import('@/lib/auth/google');
        const googleUser = await verifyGoogleIdToken(oauthToken);
        if (!googleUser || !googleUser.email) {
          return NextResponse.json({ error: 'Invalid Google token' }, { status: 400 });
        }

        // Use Google's verified email and name
        const googleEmail = googleUser.email as string;
        const googleName = (googleUser.name as string) || name || null;

        // Check if user exists, else create
        let user = await prisma.user.findFirst({ where: { email: googleEmail } });
        if (!user) {
          user = await prisma.user.create({
            data: {
              email: googleEmail,
              name: googleName,
              passwordHash: null,
              role,
              isActive: true,
            },
          });
        }

        // Override user to the created/found user for token generation below
        // We'll short-circuit normal creation flow since user already exists or created.
        const accessToken = generateAccessToken({ userId: user.id, email: user.email!, role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN' });
        const refreshToken = generateRefreshToken({ userId: user.id, email: user.email!, role: user.role as 'PATIENT' | 'DOCTOR' | 'ADMIN' });

  const { passwordHash: _passwordHash, ...userWithoutPassword } = user;
  return NextResponse.json({ message: 'Registration successful (google)', user: userWithoutPassword, tokens: { accessToken, refreshToken, expiresIn: 3600 } }, { status: 201 });
      } catch (err) {
        console.error('Google signup error:', err);
        return NextResponse.json({ error: 'Google token verification failed' }, { status: 400 });
      }
    } else if (password) {
      // Validate password strength
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return NextResponse.json(
          { 
            error: 'Password does not meet requirements', 
            details: passwordValidation.errors 
          },
          { status: 400 }
        );
      }

      // Hash password
      hashedPassword = await hashPassword(password);
    } else {
      return NextResponse.json(
        { error: 'Password is required for non-OAuth signup' },
        { status: 400 }
      );
    }

    // Create user
    const devSkipOtp = process.env.DEV_SKIP_OTP === 'true';
    const user = await prisma.user.create({
      data: {
        email: email || null,
        mobileNumber: mobileNumber || null,
        passwordHash: hashedPassword,
        role,
        name: name || null,
        // Allow development override to skip OTP/verification requirement
        isActive: devSkipOtp ? true : (oauthProvider ? true : false),
      },
    });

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

    return NextResponse.json(
      {
        message: 'Registration successful',
        user: userWithoutPassword,
        tokens: {
          accessToken,
          refreshToken,
          expiresIn: 3600, // 1 hour in seconds
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
