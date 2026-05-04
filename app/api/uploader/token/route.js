import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { signUploaderToken } from '@/lib/uploader-jwt';

const TOKEN_TTL_SECONDS = 60 * 60;

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const allowedRoles = ['Admin', 'Manager', 'Author', 'Investor'];
  if (!allowedRoles.includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const secret = process.env.UPLOADER_JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'Set UPLOADER_JWT_SECRET (or NEXTAUTH_SECRET) in environment' },
      { status: 500 }
    );
  }

  const token = signUploaderToken(
    {
      sub: session.user.id,
      role: session.user.role,
      name: session.user.name,
      email: session.user.email,
    },
    secret,
    TOKEN_TTL_SECONDS
  );

  return NextResponse.json({
    token,
    expiresIn: TOKEN_TTL_SECONDS,
  });
}
