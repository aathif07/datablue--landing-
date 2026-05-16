"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import type { CodeExample } from "../docs-data";

export default function CodeBlock({ examples }: { examples: CodeExample[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = examples[active];

  function handleCopy() {
    navigator.clipboard.writeText(current.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative bg-[#0d0e10] p-8 overflow-x-auto border border-white/5 scanline-header">
      {/* Language tabs */}
      <div className="flex gap-4 mb-6">
        {examples.map((ex, i) => (
          <button
            key={ex.lang}
            onClick={() => {
              setActive(i);
              setCopied(false);
            }}
            className={`text-[12px] uppercase tracking-widest transition-colors ${
              i === active
                ? "text-white font-bold"
                : "text-gray-500 hover:text-white"
            }`}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        className="absolute top-8 right-8 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-colors flex items-center gap-2"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3" />
            COPIED
          </>
        ) : (
          "COPY SOURCE"
        )}
      </button>

      {/* Code area */}
      <pre
        className="text-sm leading-relaxed text-gray-300"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        {current.code}
      </pre>
    </div>
  );
}
