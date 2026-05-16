"use client"

import * as React from "react"

/**
 * useSerpReveal — observes `.reveal`, `.reveal-stagger`, `.feat-vis`,
 * `.serp-reveal`, and `.serp-reveal-stagger` elements anywhere on the
 * page and adds `.in` when they enter the viewport. Use this on any
 * standalone route that doesn't include the main <SerpSections />
 * (which has its own observer).
 */
export function useSerpReveal() {
  React.useEffect(() => {
    const targets = document.querySelectorAll(
      ".reveal, .reveal-stagger, .feat-vis, .serp-reveal, .serp-reveal-stagger"
    )
    if (!targets.length) return
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in")
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
    )
    targets.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/**
 * <SerpRevealMount /> — drop-in client component for server-component pages
 * that can't directly call the hook. Mount once anywhere on the page.
 */
export function SerpRevealMount() {
  useSerpReveal()
  return null
}
