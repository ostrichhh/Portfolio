import { useEffect, useState } from 'react'

// How far down the screen a section must reach to become active.
const ACTIVATION_POINT = 0.35
const SAME_ROW_TOLERANCE = 8

/**
 * Returns the id of the section being read. When sections sit side by side
 * (About and Contact on desktop), it uses the one in the URL hash, or the
 * first if neither is in the hash. Pass an array defined outside the component.
 */
export default function useActiveSection(ids) {
  const [activeId, setActiveId] = useState(ids[0])

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const line = window.innerHeight * ACTIVATION_POINT
      const pageBottom = document.documentElement.scrollHeight - 2
      const atBottom =
        window.scrollY > 0 && window.scrollY + window.innerHeight >= pageBottom

      const sections = ids
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map((element) => ({ id: element.id, top: element.getBoundingClientRect().top }))

      const reached = atBottom ? sections : sections.filter(({ top }) => top <= line)
      if (reached.length === 0) {
        setActiveId(ids[0])
        return
      }

      const rowTop = Math.max(...reached.map(({ top }) => top))
      const row = reached.filter(({ top }) => rowTop - top < SAME_ROW_TOLERANCE)
      const hashId = window.location.hash.slice(1)
      setActiveId((row.find(({ id }) => id === hashId) ?? row[0]).id)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [ids])

  return activeId
}
