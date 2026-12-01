import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6'
import { socialLinks } from '../../data/profile.js'

const ICONS = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
}

/** `only` limits the list to certain icons. `showLabels` adds visible text. */
export default function SocialLinks({ only, showLabels = false }) {
  const links = only ? socialLinks.filter(({ icon }) => only.includes(icon)) : socialLinks

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map(({ icon, label, href }) => {
        const Icon = ICONS[icon]
        return (
          <li key={icon}>
            <a
              className="inline-flex min-h-11 min-w-6 items-center justify-center gap-2 text-sm font-medium text-grey transition-colors duration-200 hover:text-black"
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={showLabels ? undefined : label}
            >
              <Icon size={18} aria-hidden="true" />
              {showLabels && label}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
