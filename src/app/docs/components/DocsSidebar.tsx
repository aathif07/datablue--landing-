"use client";

import { useState, useMemo } from "react";
import {
  BookOpen, Key, Rocket, Code2, Globe, Network, Compass,
  Map as MapIcon, Sparkles, Search, Gauge, AlertTriangle,
  Bell, CreditCard, Tv, Film, Play, MessageCircle,
  MessageSquare, User, ChevronDown, MapPin, Newspaper,
  TrendingUp, Hash, FileText, Quote, Download, Layers, Settings,
} from "lucide-react";
import { SIDEBAR } from "../docs-data";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen, Key, Rocket, Code2, Globe, Network, Compass,
  MapIcon, Sparkles, Search, Gauge, AlertTriangle,
  Bell, CreditCard, Tv, Film, Play, MessageCircle,
  MessageSquare, User, MapPin, Newspaper,
  TrendingUp, Hash, FileText, Quote, Download, Layers, Settings,
};

interface Props {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export default function DocsSidebar({ activeSection, onNavigate }: Props) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  function toggleGroup(title: string) {
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  return (
    <aside
      className="w-64 shrink-0 h-full overflow-y-auto bg-[#1b1c1e] flex flex-col p-4 border-r border-white/10"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Header */}
      <div className="mb-8">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-2 px-4">
          DOCUMENTATION
        </h3>
        <p className="text-[10px] text-gray-600 px-4" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          v2.4.0-build
        </p>
      </div>

      {/* Navigation groups */}
      <nav className="flex-grow space-y-1">
        {SIDEBAR.map((group) => {
          const isCollapsed = collapsed[group.title];

          return (
            <div key={group.title} className="mb-4">
              {/* Group header */}
              <button
                onClick={() => toggleGroup(group.title)}
                className="flex items-center justify-between w-full px-4 py-2 text-[10px] uppercase tracking-[0.15em] text-gray-500 hover:text-gray-300 transition-colors"
              >
                <span>{group.title}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} />
              </button>

              {/* Group items */}
              {!isCollapsed &&
                group.items.map((item) => {
                  const Icon = item.icon ? ICON_MAP[item.icon] : null;
                  const isActive = activeSection === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className={`flex items-center gap-3 w-full px-4 py-2 text-sm transition-all duration-200 ${
                        isActive
                          ? "text-white font-bold bg-white/5 translate-x-1"
                          : "text-gray-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {Icon && <Icon className="w-4 h-4" />}
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="text-[9px] uppercase tracking-widest bg-white/10 text-gray-300 px-1.5 py-0.5 ml-auto">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
            </div>
          );
        })}
      </nav>

      {/* Download button */}
      <div className="mt-auto pt-4 border-t border-white/5">
        <button className="w-full bg-white text-black text-[10px] font-bold uppercase tracking-widest py-3 hover:bg-black hover:text-white hover:ring-1 hover:ring-white transition-all duration-100">
          DOWNLOAD SPEC
        </button>
      </div>
    </aside>
  );
}
