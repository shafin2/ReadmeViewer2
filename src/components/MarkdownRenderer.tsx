"use client";

import { useEffect, useRef } from "react";
import mermaid from "mermaid";

interface MarkdownRendererProps {
  html: string;
  isDark?: boolean;
}

export default function MarkdownRenderer({ html, isDark = false }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark ? "dark" : "default",
      securityLevel: "loose",
    });

    if (!containerRef.current) return;

    // Find and render Mermaid diagrams
    const mermaidBlocks = containerRef.current.querySelectorAll("code.language-mermaid");
    
    mermaidBlocks.forEach(async (block, index) => {
      const code = block.textContent || "";
      const wrapper = block.parentElement;
      
      if (wrapper && wrapper.tagName === "PRE" && !wrapper.classList.contains("mermaid-processed")) {
        wrapper.classList.add("mermaid-processed");
        const mermaidDiv = document.createElement("div");
        mermaidDiv.className = "mermaid-diagram";
        const uniqueId = `mermaid-${Date.now()}-${index}`;
        
        try {
          const { svg } = await mermaid.render(uniqueId, code);
          mermaidDiv.innerHTML = svg;
          wrapper.replaceWith(mermaidDiv);
        } catch (error) {
          mermaidDiv.innerHTML = `<pre class="text-red-500 p-4">Error rendering Mermaid diagram: ${error}</pre>`;
          wrapper.replaceWith(mermaidDiv);
        }
      }
    });
  }, [html, isDark]);

  return (
    <div
      ref={containerRef}
      className="prose prose-zinc dark:prose-invert max-w-none prose-pre:bg-zinc-100 dark:prose-pre:bg-zinc-800"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
