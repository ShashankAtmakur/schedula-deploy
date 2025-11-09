import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions as any);
    const s = session as any;
    if (!s || !s.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    const user = await prisma.user.findFirst({ where: { email: s.user.email } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const accessToken = generateAccessToken({ userId: user.id, email: user.email!, role: (user.role as any) });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email!, role: (user.role as any) });

    return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role }, tokens: { accessToken, refreshToken, expiresIn: 3600 } });
  } catch (err) {
    console.error('OAuth token exchange error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
