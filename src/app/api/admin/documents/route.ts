import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import Share from '@/lib/models/Share';
import { ADMIN_SESSION_TOKEN, ADMIN_COOKIE } from '@/lib/adminAuth';

const PAGE_SIZE = 10;

async function isAuthenticated() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === ADMIN_SESSION_TOKEN;
}

export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const search = searchParams.get('search')?.trim() || '';

  await dbConnect();

  const query = search
    ? { content: { $regex: search, $options: 'i' } }
    : {};

  const [total, documents] = await Promise.all([
    Share.countDocuments(query),
    Share.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select('shareId content createdAt')
      .lean(),
  ]);

  return NextResponse.json({
    documents,
    total,
    page,
    pages: Math.ceil(total / PAGE_SIZE),
  });
}

export async function DELETE(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const shareId = new URL(request.url).searchParams.get('shareId');
  if (!shareId) {
    return NextResponse.json({ error: 'shareId required' }, { status: 400 });
  }

  await dbConnect();
  await Share.deleteOne({ shareId });

  return NextResponse.json({ success: true });
}
