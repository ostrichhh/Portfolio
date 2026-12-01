// Motion Primitives: InView (https://motion-primitives.com).
// Copyright (c) 2024 ibelick. MIT. See public/third-party-notices.txt.
// Ported to JavaScript. Plays once, the first time it scrolls into view.

import { useRef } from 'react'
import { motion, useInView } from 'motion/react'

const VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function InView({ children, delay = 0, className }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.12 })

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={VARIANTS}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
