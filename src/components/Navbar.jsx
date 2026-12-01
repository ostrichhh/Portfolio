import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { navItems, sectionIds } from '../data/navigation.js'
import { profile } from '../data/profile.js'
import useActiveSection from '../hooks/useActiveSection.js'
import AnimatedBackground from './animations/motion-primitives/AnimatedBackground.jsx'
import ScrollProgress from './animations/motion-primitives/ScrollProgress.jsx'
import Container from './ui/Container.jsx'
import SocialLinks from './ui/SocialLinks.jsx'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const activeId = useActiveSection(sectionIds)

  useEffect(() => {
    if (!isOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  return (
    // layoutRoot keeps the sliding highlight in place while the page scrolls.
    <motion.header
      className="sticky top-0 z-20 border-b border-silver-200 bg-white"
      layoutRoot
    >
      <Container className="grid h-16 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <a
          className="inline-flex items-center gap-2.5 justify-self-start font-display text-sm font-bold tracking-[0.03em] whitespace-nowrap uppercase"
          href="#home"
        >
          <span
            className="grid size-8 place-items-center rounded-md bg-black text-2xs font-extrabold tracking-normal text-white"
            aria-hidden="true"
          >
            {profile.initials}
          </span>
          {profile.name}
        </a>

        <nav className="hidden gap-1 md:flex" aria-label="Main">
          <AnimatedBackground activeId={activeId} className="rounded-md bg-silver-100">
            {navItems.map(({ id, label }) => (
              <a
                key={id}
                data-id={id}
                className="px-2 py-1.75 text-sm font-medium text-grey transition-colors duration-200 hover:text-black aria-[current=location]:text-black lg:px-3.25"
                href={`#${id}`}
                aria-current={activeId === id ? 'location' : undefined}
              >
                {label}
              </a>
            ))}
          </AnimatedBackground>
        </nav>

        <div className="hidden justify-self-end md:block">
          <SocialLinks only={['github']} showLabels />
        </div>

        <button
          type="button"
          className="-mr-2.5 grid size-11 place-items-center justify-self-end md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </Container>

      <ScrollProgress className="absolute inset-x-0 -bottom-px h-px bg-black" />

      <AnimatePresence>
        {isOpen && (
          <motion.nav
            id="mobile-menu"
            className="absolute inset-x-0 top-full border-y border-silver-200 bg-white md:hidden"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Container className="grid pt-2 pb-4">
              {navItems.map(({ id, label }) => (
                <a
                  key={id}
                  className="border-b border-silver-200 py-3.5 font-medium text-grey aria-[current=location]:font-bold aria-[current=location]:text-black"
                  href={`#${id}`}
                  aria-current={activeId === id ? 'location' : undefined}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </a>
              ))}
              <SocialLinks only={['github']} showLabels />
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
