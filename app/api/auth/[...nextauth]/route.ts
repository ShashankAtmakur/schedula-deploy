import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaClient } from '@prisma/client';
import { NextAuthOptions } from 'next-auth';

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        }),
    ],
    secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET,
    session: { strategy: 'jwt' },
    callbacks: {
        // When a user signs in via Google, ensure a corresponding User exists in our DB
        async signIn({ user }) {
            try {
                if (!user?.email) return false;
                const existing = await prisma.user.findFirst({ where: { email: user.email } });
                if (!existing) {
                    await prisma.user.create({
                        data: {
                            email: user.email,
                            name: user.name || null,
                            passwordHash: null,
                            role: 'PATIENT',
                            isActive: true,
                        },
                    });
                }
                return true;
            } catch (err) {
                console.error('NextAuth signIn error:', err);
                return false;
            }
        },
        // Include email in the JWT so server routes can read it if needed
        async jwt({ token, user }) {
            if (user?.email) (token as any).email = user.email;
            return token;
        },
        async session({ session, token }) {
            const t = token as any;
            if (t.email) session.user = { ...(session.user || {}), email: String(t.email) } as any;
            return session;
        },
    },
};

// Initialize NextAuth with the options
const handler = NextAuth(authOptions as any);

export { handler as GET, handler as POST };
