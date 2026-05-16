"use client";

import { useState, useCallback } from "react";
import { X, Loader2, Play } from "lucide-react";
import type { EndpointDef } from "../docs-data";

function getToken(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)wh_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function getDefaultValue(param: { type: string; default?: string }): string {
  if (param.default) return param.default.replace(/^["']|["']$/g, "");
  if (param.type === "boolean") return "false";
  if (param.type === "number") return "";
  return "";
}

interface Props {
  endpoint: EndpointDef;
  onClose: () => void;
}

export default function TryItPanel({ endpoint, onClose }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const p of endpoint.params) {
      init[p.name] = getDefaultValue(p);
    }
    return init;
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    status: number;
    time: number;
    body: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    const token = getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const body: Record<string, unknown> = {};
    for (const p of endpoint.params) {
      const raw = values[p.name];
      if (!raw && !p.required) continue;
      if (p.type === "boolean") body[p.name] = raw === "true";
      else if (p.type === "number") body[p.name] = Number(raw) || 0;
      else if (p.type.includes("[]")) {
        try {
          body[p.name] = JSON.parse(raw);
        } catch {
          body[p.name] = raw;
        }
      } else body[p.name] = raw;
    }

    const start = performance.now();
    try {
      const url = `/api/v1${endpoint.path}`;
      const opts: RequestInit = {
        method: endpoint.method,
        headers,
      };
      if (endpoint.method !== "GET") {
        opts.body = JSON.stringify(body);
      }

      const res = await fetch(url, opts);
      const elapsed = Math.round(performance.now() - start);
      const text = await res.text();

      let formatted: string;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        formatted = text;
      }

      setResult({ status: res.status, time: elapsed, body: formatted });
    } catch (err) {
      const elapsed = Math.round(performance.now() - start);
      setError(err instanceof Error ? err.message : "Request failed");
      setResult({ status: 0, time: elapsed, body: "" });
    } finally {
      setLoading(false);
    }
  }, [endpoint, values]);

  return (
    <div className="bg-[#0d0e10] border border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#1b1c1e]">
        <div className="flex items-center gap-3">
          <span
            className="text-[10px] font-bold uppercase tracking-widest text-gray-500"
          >
            EXECUTE REQUEST
          </span>
          <span
            className="bg-white text-black px-2 py-0.5 text-[10px] font-bold"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {endpoint.method}
          </span>
          <code
            className="text-sm text-gray-500 tracking-tighter"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            /v1{endpoint.path}
          </code>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-gray-500 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Param form */}
      <div className="p-6 space-y-4 border-b border-white/5">
        {endpoint.params.map((p) => (
          <div key={p.name} className="space-y-1">
            <label className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-gray-500">
              <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{p.name}</span>
              {p.required && (
                <span className="text-[10px] bg-white/10 text-white px-2 py-0.5">
                  REQUIRED
                </span>
              )}
              <span className="text-gray-600 text-[10px]">{p.type}</span>
            </label>
            {p.type === "boolean" ? (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={values[p.name] === "true"}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [p.name]: e.target.checked ? "true" : "false" }))
                  }
                  className="accent-white"
                />
                <span className="text-sm text-gray-500">
                  {values[p.name] === "true" ? "true" : "false"}
                </span>
              </label>
            ) : (
              <input
                type={p.type === "number" ? "number" : "text"}
                value={values[p.name]}
                onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
                placeholder={p.default || p.description}
                className="w-full text-sm px-4 py-2.5 bg-[#0d0e10] border border-white/5 text-white placeholder-gray-600 focus:border-white/20 outline-none transition-colors"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Execute button */}
      <div className="px-6 py-4 border-b border-white/5">
        <button
          onClick={execute}
          disabled={loading}
          className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-6 py-3 hover:bg-black hover:text-white hover:ring-1 hover:ring-white transition-all duration-100 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
          {loading ? "EXECUTING..." : "EXECUTE"}
        </button>
      </div>

      {/* Result */}
      {(result || error) && (
        <div className="p-6">
          {error && (
            <div className="text-sm text-[#ffb4ab] bg-[#ffb4ab]/10 border border-[#ffb4ab]/20 px-4 py-3 mb-4">
              {error}
            </div>
          )}
          {result && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <span
                  className={`font-bold ${
                    result.status >= 200 && result.status < 300
                      ? "text-white"
                      : result.status >= 400
                      ? "text-[#ffb4ab]"
                      : "text-gray-500"
                  }`}
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {result.status || "ERR"}
                </span>
                <span className="text-gray-500">{result.time}ms</span>
              </div>
              {result.body && (
                <pre
                  className="text-sm leading-relaxed whitespace-pre overflow-x-auto bg-[#0d0e10] p-6 border border-white/5 text-gray-300 max-h-[400px] overflow-y-auto"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {result.body}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
