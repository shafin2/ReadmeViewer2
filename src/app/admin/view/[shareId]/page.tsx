import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { marked } from 'marked';
import Link from 'next/link';
import dbConnect from '@/lib/mongodb';
import Share from '@/lib/models/Share';
import SharedContent from '@/components/SharedContent';
import CopyButton from './CopyButton';
import { ADMIN_SESSION_TOKEN, ADMIN_COOKIE } from '@/lib/adminAuth';

marked.setOptions({ gfm: true, breaks: true });

interface PageProps {
  params: Promise<{ shareId: string }>;
}

export default async function AdminViewPage({ params }: PageProps) {
  const cookieStore = await cookies();
  if (cookieStore.get(ADMIN_COOKIE)?.value !== ADMIN_SESSION_TOKEN) {
    redirect('/admin/login');
  }

  const { shareId } = await params;

  await dbConnect();
  const share = await Share.findOne({ shareId }).lean();
  if (!share) notFound();

  const html = await marked(share.content);
  const shareUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/shared/${shareId}`;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-4xl px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <Link
              href="/admin"
              className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              ← Back to Admin
            </Link>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">{shareId}</span>
          </div>

          {/* Share link banner */}
          <div className="flex items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 shrink-0">Share link</span>
            <span className="flex-1 min-w-0 text-sm text-blue-600 dark:text-blue-400 font-mono truncate">
              {shareUrl}
            </span>
            <CopyButton url={shareUrl} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <SharedContent html={html} />
      </main>
    </div>
  );
}
