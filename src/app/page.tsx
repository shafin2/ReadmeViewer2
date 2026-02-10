import MarkdownEditor from "@/components/MarkdownEditor";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Markdown Live Preview
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Paste your markdown and see the formatted result
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <MarkdownEditor />
      </main>
    </div>
  );
}
