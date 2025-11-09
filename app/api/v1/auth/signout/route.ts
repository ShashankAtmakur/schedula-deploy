import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    // In stateless JWT auth, signout is often just a client-side action.
    // You may want to blacklist JWT tokens (advanced), or just reply success.
    return NextResponse.json({
        message: 'Successfully logged out',
    });
}
