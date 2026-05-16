"use client"

import { motion, useInView } from "motion/react"
import { useRef } from "react"

interface ScrollTextAnimateProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: "up" | "down" | "left" | "right"
}

export function ScrollTextAnimate({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: ScrollTextAnimateProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  const directions = {
    up: { y: 40, x: 0 },
    down: { y: -40, x: 0 },
    left: { y: 0, x: 40 },
    right: { y: 0, x: -40 },
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...directions[direction] }}
      animate={isInView ? { opacity: 1, y: 0, x: 0 } : {}}
      transition={{
        duration: 0.6,
        delay: delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// For headings that should animate on scroll
export function ScrollHeading({
  children,
  className = "",
  delay = 0,
}: ScrollTextAnimateProps) {
  return (
    <ScrollTextAnimate
      className={className}
      delay={delay}
      direction="up"
    >
      {children}
    </ScrollTextAnimate>
  )
}

// For paragraphs that should animate on scroll
export function ScrollParagraph({
  children,
  className = "",
  delay = 0.1,
}: ScrollTextAnimateProps) {
  return (
    <ScrollTextAnimate
      className={className}
      delay={delay}
      direction="up"
    >
      {children}
    </ScrollTextAnimate>
  )
}

// For buttons/CTA that should animate on scroll
export function ScrollButton({
  children,
  className = "",
  delay = 0.2,
}: ScrollTextAnimateProps) {
  return (
    <ScrollTextAnimate
      className={className}
      delay={delay}
      direction="up"
    >
      {children}
    </ScrollTextAnimate>
  )
}