"use client";

import { useState, useEffect, useRef } from "react";
import { marked } from "marked";
import MarkdownRenderer from "./MarkdownRenderer";
import { exportToPDF, exportToWord } from "@/lib/exportUtils";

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
  const [lineNumbers, setLineNumbers] = useState<number[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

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
    
    // Update line numbers
    const lines = markdown.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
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

  const handleReset = () => {
    setMarkdown(defaultMarkdown);
    setShareUrl("");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      alert("Markdown copied to clipboard!");
    } catch (err) {
      alert("Failed to copy markdown");
    }
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    
    setIsExporting(true);
    try {
      await exportToPDF(previewRef.current, "markdown-document.pdf");
    } catch (error) {
      alert("Failed to export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWord = async () => {
    if (!previewRef.current) return;
    
    setIsExporting(true);
    try {
      await exportToWord(previewRef.current, "markdown-document.docx");
    } catch (error) {
      alert("Failed to export Word document. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-2 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="rounded px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Reset
          </button>
          <button
            onClick={handleCopy}
            className="rounded px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Copy
          </button>
          <button
            onClick={handleShare}
            disabled={!markdown || isSharing}
            className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSharing ? "Sharing..." : "Share"}
          </button>
          <div className="mx-2 h-6 w-px bg-zinc-300 dark:bg-zinc-600" />
          <button
            onClick={handleExportPDF}
            disabled={!markdown || isExporting}
            className="rounded px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            📄 Export PDF
          </button>
          <button
            onClick={handleExportWord}
            disabled={!markdown || isExporting}
            className="rounded px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            📝 Export Word
          </button>
        </div>
        
        {shareUrl && (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={shareUrl}
              readOnly
              className="w-64 rounded border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-600 dark:bg-zinc-800"
            />
            <button
              onClick={copyToClipboard}
              className="rounded bg-green-600 px-2 py-1 text-xs text-white hover:bg-green-700"
            >
              {copySuccess ? "Copied!" : "Copy Link"}
            </button>
          </div>
        )}
      </div>

      {/* Editor and Preview */}
      <div className="grid flex-1 grid-cols-2 overflow-hidden">
        {/* Left: Editor with Line Numbers */}
        <div className="flex overflow-hidden border-r border-zinc-200 dark:border-zinc-700">
          {/* Line Numbers */}
          <div className="select-none overflow-y-auto bg-zinc-50 px-2 py-4 text-right font-mono text-sm text-zinc-400 dark:bg-zinc-900">
            {lineNumbers.map((num) => (
              <div key={num} className="leading-6">
                {num}
              </div>
            ))}
          </div>
          
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="flex-1 resize-none bg-white px-4 py-4 font-mono text-sm leading-6 text-zinc-900 focus:outline-none dark:bg-zinc-800 dark:text-zinc-100"
            spellCheck={false}
          />
        </div>

        {/* Right: Preview */}
        <div className="overflow-y-auto bg-white px-8 py-6 dark:bg-zinc-800">
          <div ref={previewRef}>
            <MarkdownRenderer html={html} isDark={isDark} />
          </div>
        </div>
      </div>
    </div>
  );
}
