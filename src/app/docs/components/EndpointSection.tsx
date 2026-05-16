"use client";

import type { EndpointDef } from "../docs-data";
import CodeBlock from "./CodeBlock";
import ParamsTable from "./ParamsTable";
import ResponseExample from "./ResponseExample";

export default function EndpointSection({ endpoint }: { endpoint: EndpointDef }) {
  return (
    <div className="space-y-16">
      {/* Header */}
      <section>
        {/* Method badge + path */}
        <div className="flex items-center gap-3 mb-6">
          <span
            className="bg-white text-black px-3 py-1 text-sm font-bold"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {endpoint.method}
          </span>
          <span
            className="text-gray-500 text-sm tracking-tighter"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            /v1{endpoint.path}
          </span>
        </div>

        {/* Title */}
        <h1
          className="text-6xl font-bold tracking-tighter mb-8 uppercase leading-none"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {endpoint.title}
        </h1>

        {/* Description */}
        <p className="text-xl text-gray-400 font-light leading-relaxed mb-12">
          {endpoint.description}
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-8 mb-16">
          <div className="p-6 bg-[#1b1c1e] border border-white/5">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Target Latency</p>
            <p className="text-2xl" style={{ fontFamily: "'JetBrains Mono', monospace" }}>1.2s - 4.5s</p>
          </div>
          <div className="p-6 bg-[#1b1c1e] border border-white/5">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Credits</p>
            <p className="text-2xl" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{endpoint.credits} cr/req</p>
          </div>
        </div>
      </section>

      {/* Parameters */}
      {endpoint.params.length > 0 && (
        <section>
          <h2
            className="text-2xl font-bold tracking-tight mb-8 uppercase flex items-center gap-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Parameters <div className="h-px flex-grow bg-white/10"></div>
          </h2>
          <ParamsTable params={endpoint.params} />
        </section>
      )}

      {/* Code examples */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h2
            className="text-2xl font-bold tracking-tight uppercase"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            cURL Example
          </h2>
        </div>
        <CodeBlock examples={endpoint.examples} />
      </section>

      {/* Response Codes */}
      <section>
        <h2
          className="text-2xl font-bold tracking-tight mb-8 uppercase"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          System Responses
        </h2>
        <ResponseExample response={endpoint.response} />
      </section>
    </div>
  );
}
