import { notFound } from "next/navigation";
import { marked } from "marked";
import dbConnect from "@/lib/mongodb";
import Share from "@/lib/models/Share";
import MarkdownRenderer from "@/components/MarkdownRenderer";

// Configure marked
marked.setOptions({
  gfm: true,
  breaks: true,
});

interface PageProps {
  params: Promise<{
    shareId: string;
  }>;
}

export default async function SharedPage({ params }: PageProps) {
  const { shareId } = await params;

  await dbConnect();
  const share = await Share.findOne({ shareId }).lean();

  if (!share) {
    notFound();
  }

  const html = await marked(share.content);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Shared Markdown
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Viewing shared content
              </p>
            </div>
            <a
              href="/"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Create New
            </a>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-lg border border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-800">
          <MarkdownRenderer html={html} />
        </div>
      </main>
    </div>
  );
}
