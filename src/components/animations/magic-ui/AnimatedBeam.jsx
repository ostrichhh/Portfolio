// Magic UI: AnimatedBeam (https://magicui.design).
// Copyright (c) Magic UI. MIT. See public/third-party-notices.txt.
// Ported to JavaScript. The path stays static when the visitor
// prefers reduced motion.

import { useEffect, useId, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

/** Draws a line between two elements with a light travelling along it. */
export default function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  duration = 3,
  delay = 0,
  repeatDelay = 1,
  pathColor = '#c6c8ce',
  beamColor = '#0d0e10',
  pathWidth = 1.5,
}) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const [line, setLine] = useState({ d: '', width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    // ResizeObserver also fires once when it starts observing, which draws
    // the first path. Offsets ignore parent transforms, so a reveal or hover
    // animation can't shift the line.
    const observer = new ResizeObserver(() => {
      const from = fromRef.current
      const to = toRef.current
      if (!from || !to) return

      const centerOf = (node) => ({
        x: node.offsetLeft + node.offsetWidth / 2,
        y: node.offsetTop + node.offsetHeight / 2,
      })
      const start = centerOf(from)
      const end = centerOf(to)

      setLine({
        d: `M ${start.x},${start.y} L ${end.x},${end.y}`,
        width: container.offsetWidth,
        height: container.offsetHeight,
      })
    })

    observer.observe(container)
    return () => observer.disconnect()
  }, [containerRef, fromRef, toRef])

  return (
    <svg
      fill="none"
      width={line.width}
      height={line.height}
      viewBox={`0 0 ${line.width} ${line.height}`}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <path d={line.d} stroke={pathColor} strokeWidth={pathWidth} strokeLinecap="round" />
      {!reduceMotion && (
        <>
          <path
            d={line.d}
            stroke={`url(#${id})`}
            strokeWidth={pathWidth}
            strokeLinecap="round"
          />
          <defs>
            <motion.linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
              animate={{ x1: ['10%', '110%'], x2: ['0%', '100%'] }}
              transition={{
                delay,
                duration,
                ease: [0.16, 1, 0.3, 1],
                repeat: Infinity,
                repeatDelay,
              }}
            >
              <stop stopColor={beamColor} stopOpacity="0" />
              <stop stopColor={beamColor} />
              <stop offset="32.5%" stopColor={beamColor} />
              <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
            </motion.linearGradient>
          </defs>
        </>
      )}
    </svg>
  )
}
