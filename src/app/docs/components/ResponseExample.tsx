"use client";

import { useState } from "react";
import { Check } from "lucide-react";

interface StatusCard {
  code: string;
  label: string;
  description: string;
  variant: "inverted" | "dark" | "error";
}

const STATUS_CARDS: StatusCard[] = [
  {
    code: "200",
    label: "OK",
    description: "Request processed successfully.",
    variant: "inverted",
  },
  {
    code: "401",
    label: "UNAUTHORIZED",
    description: "Missing or invalid API key.",
    variant: "dark",
  },
  {
    code: "429",
    label: "RATE LIMIT",
    description: "System capacity exceeded.",
    variant: "dark",
  },
  {
    code: "500",
    label: "SYSTEM FAILURE",
    description: "Internal core exception.",
    variant: "error",
  },
];

export default function ResponseExample({ response }: { response: string }) {
  const [copied, setCopied] = useState(false);

  let formatted: string;
  try {
    formatted = JSON.stringify(JSON.parse(response), null, 2);
  } catch {
    formatted = response;
  }

  function handleCopy() {
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Status cards grid */}
      <div className="grid grid-cols-3 gap-1">
        {STATUS_CARDS.slice(0, 3).map((card) => {
          if (card.variant === "inverted") {
            return (
              <div key={card.code} className="bg-white p-6">
                <p className="text-black font-bold mb-2" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {card.code} {card.label}
                </p>
                <p className="text-black/60 text-xs">{card.description}</p>
              </div>
            );
          }
          return (
            <div key={card.code} className="bg-[#1b1c1e] p-6 border border-white/5">
              <p className="text-white font-bold mb-2" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {card.code} {card.label}
              </p>
              <p className="text-gray-500 text-xs">{card.description}</p>
            </div>
          );
        })}

        {/* 500 error row - spans full width */}
        <div className="bg-[#1b1c1e] p-6 border border-white/5 col-span-3 border-t-0">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[#ffb4ab] font-bold mb-2" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                500 SYSTEM FAILURE
              </p>
              <p className="text-gray-500 text-xs">Internal core exception.</p>
            </div>
            <button className="border border-white/20 px-4 py-2 text-[10px] hover:bg-white hover:text-black transition-all">
              RETRY LOGIC
            </button>
          </div>
        </div>
      </div>

      {/* Example response */}
      <div className="relative bg-[#0d0e10] p-8 border border-white/5 scanline-header overflow-x-auto">
        <div className="flex justify-between items-end mb-4">
          <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
            EXAMPLE RESPONSE
          </span>
          <button
            onClick={handleCopy}
            className="text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition-colors flex items-center gap-2"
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
        </div>
        <pre
          className="text-sm leading-relaxed text-gray-300"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {formatted}
        </pre>
      </div>
    </div>
  );
}
