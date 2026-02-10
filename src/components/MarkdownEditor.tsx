"use client";

import { useState, useEffect } from "react";
import { marked } from "marked";
import MarkdownRenderer from "./MarkdownRenderer";

// Configure marked for better parsing
marked.setOptions({
  gfm: true, // GitHub Flavored Markdown
  breaks: true, // Convert \n to <br>
});

const defaultMarkdown = `# Welcome to Markdown Live Preview

## Features

This editor supports advanced markdown features including:

### Mermaid Diagrams
Create flowcharts, sequence diagrams, and more!

\`\`\`mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug it]
    D --> B
    C --> E[End]
\`\`\`

### Code Syntax Highlighting

\`\`\`javascript
function greet(name) {
  console.log(\`Hello, \${name}!\`);
  return true;
}

greet("World");
\`\`\`

\`\`\`python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
\`\`\`

### Tables

| Feature | Supported |
|---------|-----------|
| Mermaid | ✅ |
| Code Highlighting | ✅ |
| Tables | ✅ |
| Task Lists | ✅ |

### Task Lists

- [x] Basic markdown
- [x] Code blocks
- [x] Mermaid diagrams
- [ ] Your content here!

### More Examples

**Bold text** and *italic text*

> Blockquotes are supported too!

1. Ordered lists
2. Work perfectly
3. Try them out

---

Start editing to see your own markdown rendered!
`;

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState(defaultMarkdown);
  const [html, setHtml] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Detect dark mode
    const darkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(darkMode);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const renderMarkdown = async () => {
      const rendered = await marked(markdown);
      setHtml(rendered);
    };
    renderMarkdown();
  }, [markdown]);

  const handleShare = async () => {
    setIsSharing(true);
    try {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: markdown }),
      });
      
      if (response.ok) {
        const data = await response.json();
        const url = `${window.location.origin}/shared/${data.shareId}`;
        setShareUrl(url);
      } else {
        alert("Failed to create share link");
      }
    } catch (error) {
      alert("Error creating share link");
    } finally {
      setIsSharing(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      alert("Failed to copy to clipboard");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">
          Start typing markdown on the left to see the preview on the right
        </div>
        <button
          onClick={handleShare}
          disabled={!markdown || isSharing}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSharing ? "Sharing..." : "Share"}
        </button>
      </div>

      {shareUrl && (
        <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                Share link created!
              </p>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 rounded border border-green-300 bg-white px-2 py-1 text-sm dark:border-green-700 dark:bg-zinc-800"
                />
                <button
                  onClick={copyToClipboard}
                  className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                >
                  {copySuccess ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col">
          <label className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Markdown Input
          </label>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Type your markdown here..."
            className="min-h-[600px] rounded-lg border border-zinc-300 bg-white p-4 font-mono text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>

        <div className="flex flex-col">
          <label className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Preview
          </label>
          <div className="min-h-[600px] overflow-auto rounded-lg border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800">
            <MarkdownRenderer html={html} isDark={isDark} />
          </div>
        </div>
      </div>
    </div>
  );
}
