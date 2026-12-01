const BASE =
  'inline-flex min-h-11.5 items-center justify-center gap-2 rounded-md border px-5 py-2.5 text-sm leading-[1.2] font-semibold transition-colors duration-200 aria-disabled:cursor-progress aria-disabled:border-silver-300 aria-disabled:bg-silver-100 aria-disabled:text-grey'

const VARIANTS = {
  primary: 'border-black bg-black text-white hover:bg-white hover:text-black',
  secondary: 'border-silver-300 bg-white text-black hover:border-black',
}

/** A button, or a link that looks like one when `href` is set. */
export default function Button({ href, variant = 'primary', className = '', ...props }) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`

  if (href) return <a className={classes} href={href} {...props} />
  return <button type="button" className={classes} {...props} />
}
