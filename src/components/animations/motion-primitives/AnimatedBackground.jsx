// Motion Primitives: AnimatedBackground (https://motion-primitives.com).
// Copyright (c) 2024 ibelick. MIT. See public/third-party-notices.txt.
// Ported to JavaScript. The parent controls the active item.

import { Children, cloneElement, useId } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const DEFAULT_TRANSITION = { type: 'spring', bounce: 0.15, duration: 0.45 }

/** Slides one highlight between children. Each child needs a `data-id`. */
export default function AnimatedBackground({
  children,
  activeId,
  className = '',
  transition = DEFAULT_TRANSITION,
}) {
  const uniqueId = useId()

  return Children.map(children, (child) => {
    const isActive = child.props['data-id'] === activeId

    return cloneElement(
      child,
      {
        className: `relative inline-flex ${child.props.className ?? ''}`,
        'data-checked': isActive,
      },
      <>
        <AnimatePresence initial={false}>
          {isActive && (
            <motion.span
              layoutId={`background-${uniqueId}`}
              className={`absolute inset-0 ${className}`}
              transition={transition}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
        <span className="relative">{child.props.children}</span>
      </>,
    )
  })
}
