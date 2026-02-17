"use client";

import { useRef, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { exportToPDF, exportToWord } from "@/lib/exportUtils";

interface SharedContentProps {
  html: string;
}

export default function SharedContent({ html }: SharedContentProps) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setIsExporting(true);
    try {
      await exportToPDF(previewRef.current, "shared-document.pdf");
    } catch {
      alert("Failed to export PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWord = async () => {
    if (!previewRef.current) return;
    setIsExporting(true);
    try {
      await exportToWord(previewRef.current, "shared-document.docx");
    } catch {
      alert("Failed to export Word document. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          📄 Download PDF
        </button>
        <button
          onClick={handleExportWord}
          disabled={isExporting}
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          📝 Download Word
        </button>
        {isExporting && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Exporting...
          </span>
        )}
      </div>
      <div
        ref={previewRef}
        className="rounded-lg border border-zinc-300 bg-white p-8 dark:border-zinc-700 dark:bg-zinc-800"
      >
        <MarkdownRenderer html={html} />
      </div>
    </>
  );
}
