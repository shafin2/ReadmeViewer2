import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_TOKEN, ADMIN_COOKIE } from '@/lib/adminAuth';

export async function POST(request: Request) {
  const { email, password } = await request.json();

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, ADMIN_SESSION_TOKEN, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24,
    path: '/',
    sameSite: 'lax',
  });

  return NextResponse.json({ success: true });
}
