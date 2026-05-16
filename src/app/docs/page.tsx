"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import DocsSidebar from "./components/DocsSidebar";
import EndpointSection from "./components/EndpointSection";
import TryItPanel from "./components/TryItPanel";
import { ALL_SECTIONS } from "./docs-data";

function DocsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeId, setActiveId] = useState("introduction");
  const [showTryIt, setShowTryIt] = useState(false);

  // Sync state with URL hash
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && ALL_SECTIONS.some((s) => s.id === hash)) {
      setActiveId(hash);
    }
  }, []);

  const activeSection = ALL_SECTIONS.find((s) => s.id === activeId) || ALL_SECTIONS[0];

  function handleNavigate(id: string) {
    setActiveId(id);
    window.history.pushState(null, "", `/docs#${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex flex-1">
      {/* Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen">
        <DocsSidebar activeSection={activeId} onNavigate={handleNavigate} />
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 bg-[#0d0e10]">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row min-h-full">
          {/* Document area */}
          <div className={`flex-1 p-8 lg:p-16 transition-all duration-300 ${showTryIt ? 'lg:pr-8' : ''}`}>
            {activeSection.type === "endpoint" && activeSection.endpoint ? (
              <div className="space-y-8">
                <div className="flex justify-end lg:hidden">
                  <button 
                    onClick={() => setShowTryIt(true)}
                    className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-6 py-2 hover:bg-black hover:text-white hover:ring-1 hover:ring-white transition-all duration-100"
                  >
                    Try It
                  </button>
                </div>
                <EndpointSection endpoint={activeSection.endpoint} />
              </div>
            ) : (
              <div className="prose prose-invert max-w-none">
                <h1 className="text-5xl font-bold tracking-tighter mb-12 uppercase leading-none" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {activeSection.title}
                </h1>
                <div 
                  dangerouslySetInnerHTML={{ __html: activeSection.content || "" }} 
                  className="docs-prose"
                />
              </div>
            )}
          </div>

          {/* Sticky Try-it area (Desktop) */}
          {activeSection.type === "endpoint" && activeSection.endpoint && (
            <div className={`hidden lg:block w-[450px] border-l border-white/5 sticky top-0 h-screen overflow-y-auto bg-[#0b0b0e]/50 backdrop-blur-sm transition-all duration-300 ${showTryIt ? 'translate-x-0' : 'translate-x-full absolute right-0'}`}>
              {showTryIt ? (
                <TryItPanel 
                  endpoint={activeSection.endpoint} 
                  onClose={() => setShowTryIt(false)} 
                />
              ) : (
                  <div className="h-full flex items-center justify-center p-12 text-center absolute inset-0 -translate-x-full">
                    <button 
                      onClick={() => setShowTryIt(true)}
                      className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-8 py-4 hover:bg-black hover:text-white hover:ring-1 hover:ring-white transition-all duration-100 shadow-2xl"
                    >
                      Try This API
                    </button>
                  </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#0b0b0e] text-white flex flex-col">
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center bg-[#0b0b0e]">
          <div className="animate-pulse text-gray-500 font-mono text-sm uppercase tracking-widest">Loading Documentation...</div>
        </div>
      }>
        <DocsContent />
      </Suspense>

      <style jsx global>{`
        .docs-prose p {
          color: #a0a0a0;
          font-size: 15px;
          line-height: 1.7;
          margin-bottom: 1.5rem;
        }
        .docs-prose h2 {
          color: white;
          font-size: 24px;
          font-weight: 700;
          margin-top: 3rem;
          margin-bottom: 1.5rem;
          text-transform: uppercase;
          letter-spacing: -0.01em;
        }
        .docs-prose h3 {
          color: white;
          font-size: 18px;
          font-weight: 700;
          margin-top: 2rem;
          margin-bottom: 1rem;
          text-transform: uppercase;
        }
        .docs-prose ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 1.5rem;
          color: #a0a0a0;
        }
        .docs-prose li {
          margin-bottom: 0.5rem;
        }
        .docs-prose strong {
          color: white;
        }
        .docs-prose code {
          background: rgba(255,255,255,0.06);
          padding: 0.2rem 0.4rem;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9em;
        }
        .docs-prose pre {
          background: #0d0e10;
          padding: 1.5rem;
          border: 1px solid rgba(255,255,255,0.05);
          overflow-x: auto;
          margin-bottom: 2rem;
        }
      `}</style>
    </div>
  );
}
