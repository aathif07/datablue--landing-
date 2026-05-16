"use client";

import type { Param } from "../docs-data";

export default function ParamsTable({ params }: { params: Param[] }) {
  if (!params.length) return null;

  return (
    <div className="overflow-hidden bg-[#0d0e10]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-gray-500">
            <th className="py-4 px-6 font-medium">Name</th>
            <th className="py-4 px-6 font-medium">Type</th>
            <th className="py-4 px-6 font-medium">Requirement</th>
            <th className="py-4 px-6 font-medium">Description</th>
          </tr>
        </thead>
        <tbody className="text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
          {params.map((p) => (
            <tr
              key={p.name}
              className="border-b border-white/5 group hover:bg-white/5 transition-colors"
            >
              <td className="py-5 px-6 text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {p.name}
              </td>
              <td className="py-5 px-6 text-gray-500 italic">
                {p.type}
              </td>
              <td className="py-5 px-6">
                {p.required ? (
                  <span className="text-[10px] bg-white/10 text-white px-2 py-0.5">
                    REQUIRED
                  </span>
                ) : (
                  <span className="text-gray-500 text-[12px]">optional</span>
                )}
              </td>
              <td className="py-5 px-6 text-gray-400">
                {p.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
