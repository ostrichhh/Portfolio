import { ArrowUpRight } from 'lucide-react'

const BASE =
  'group/arrow inline-flex min-h-10 items-center gap-1 text-sm font-semibold underline decoration-transparent underline-offset-[0.25em] transition-colors duration-200 hover:decoration-current'

/** Text with an arrow. Links open in a new tab. Without `href`, it's a button. */
export default function ArrowLink({ href, className = '', children, ...props }) {
  const classes = `${BASE} ${className}`
  const content = (
    <>
      {children}
      <ArrowUpRight
        className="transition-transform duration-250 ease-smooth group-hover/arrow:translate-x-0.5 group-hover/arrow:-translate-y-0.5"
        size={16}
        aria-hidden="true"
      />
    </>
  )

  if (href) {
    return (
      <a className={classes} href={href} target="_blank" rel="noreferrer" {...props}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
