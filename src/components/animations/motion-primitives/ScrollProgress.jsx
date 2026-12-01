// Motion Primitives: ScrollProgress (https://motion-primitives.com).
// Copyright (c) 2024 ibelick. MIT. See public/third-party-notices.txt.
// Ported to JavaScript.

import { motion, useScroll, useSpring } from 'motion/react'

const SPRING = { stiffness: 200, damping: 50, restDelta: 0.001 }

export default function ScrollProgress({ className }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, SPRING)

  return (
    <motion.div
      className={className}
      style={{ scaleX, transformOrigin: 'left' }}
      aria-hidden="true"
    />
  )
}
