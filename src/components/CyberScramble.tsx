"use client";

import { useEffect, useRef } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$*&%";

/**
 * CyberScramble — exact port of the datablue-html cyber-scramble effect.
 * Scrambles ~5% of characters every 120ms for 60ms.
 */
export default function CyberScramble({
  children,
  as: Tag = "span",
  className = "",
  style,
}: {
  children: React.ReactNode;
  as?: keyof HTMLElementTagNameMap;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    function scramble(node: Text) {
      if (!(node as any)._original) {
        (node as any)._original = node.nodeValue;
      }
      const orig: string = (node as any)._original;
      if (orig.trim() === "") return;
      let out = "";
      for (let i = 0; i < orig.length; i++) {
        const ch = orig[i];
        if (ch === " " || ch === "\n" || ch === "\t") {
          out += ch;
        } else if (Math.random() < 0.05) {
          out += CHARS[Math.floor(Math.random() * CHARS.length)];
        } else {
          out += ch;
        }
      }
      node.nodeValue = out;
    }

    function unscramble(node: Text) {
      if ((node as any)._original) {
        node.nodeValue = (node as any)._original;
      }
    }

    function process(doScramble: boolean) {
      const walker = document.createTreeWalker(el!, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      let n: Text | null;
      while ((n = walker.nextNode() as Text | null)) nodes.push(n);
      nodes.forEach((nd) => (doScramble ? scramble(nd) : unscramble(nd)));
    }

    const id = setInterval(() => {
      process(true);
      setTimeout(() => process(false), 80);
    }, 120);

    return () => clearInterval(id);
  }, []);

  const Component = Tag as React.ElementType;

  return (
    <Component ref={ref} className={className} style={style}>
      {children}
    </Component>
  );
}
