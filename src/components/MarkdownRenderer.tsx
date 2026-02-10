"use client";

import { useEffect, useRef } from "react";
import mermaid from "mermaid";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus, vs } from "react-syntax-highlighter/dist/esm/styles/prism";

mermaid.initialize({
  startOnLoad: true,
  theme: "default",
  securityLevel: "loose",
});

interface MarkdownRendererProps {
  html: string;
  isDark?: boolean;
}

export default function MarkdownRenderer({ html, isDark = false }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Find and render Mermaid diagrams
    const mermaidBlocks = containerRef.current.querySelectorAll("code.language-mermaid");
    
    mermaidBlocks.forEach((block, index) => {
      const code = block.textContent || "";
      const wrapper = block.parentElement;
      
      if (wrapper && wrapper.tagName === "PRE") {
        const mermaidDiv = document.createElement("div");
        mermaidDiv.className = "mermaid-diagram";
        mermaidDiv.id = `mermaid-${Date.now()}-${index}`;
        
        try {
          mermaid.render(mermaidDiv.id, code).then(({ svg }) => {
            mermaidDiv.innerHTML = svg;
          });
        } catch (error) {
          mermaidDiv.innerHTML = `<pre class="text-red-500">Error rendering Mermaid diagram: ${error}</pre>`;
        }
        
        wrapper.replaceWith(mermaidDiv);
      }
    });

    // Enhance code blocks with syntax highlighting
    const codeBlocks = containerRef.current.querySelectorAll("pre code:not(.language-mermaid)");
    
    codeBlocks.forEach((block) => {
      const code = block.textContent || "";
      const language = Array.from(block.classList)
        .find(cls => cls.startsWith("language-"))
        ?.replace("language-", "") || "text";
      
      const wrapper = block.parentElement;
      if (wrapper && wrapper.tagName === "PRE") {
        const highlightedDiv = document.createElement("div");
        highlightedDiv.className = "syntax-highlighted-code";
        
        const reactElement = (
          <div className="relative">
            <div className="absolute right-2 top-2 rounded bg-zinc-700 px-2 py-1 text-xs text-white">
              {language}
            </div>
            <SyntaxHighlighter
              language={language}
              style={isDark ? vscDarkPlus : vs}
              customStyle={{
                margin: 0,
                borderRadius: "0.5rem",
                fontSize: "0.875rem",
              }}
              showLineNumbers
            >
              {code}
            </SyntaxHighlighter>
          </div>
        );
        
        // For server-side rendering, we'll keep the original code block
        // and enhance it on the client
        wrapper.classList.add("enhanced-code-block");
      }
    });
  }, [html, isDark]);

  return (
    <div
      ref={containerRef}
      className="prose prose-zinc dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
