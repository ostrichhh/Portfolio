const STATES = {
  default: 'border-silver-200 bg-mist',
  used: 'border-black bg-black text-white',
  unused: 'border-silver-200 bg-white text-silver-500',
}

/** A bordered label in a list. */
export default function Chip({ state = 'default', className = '', ...props }) {
  return (
    <li
      className={`inline-flex min-h-9.5 items-center gap-2 rounded-md border px-3 py-1.5 text-sm leading-[1.2] font-medium ${STATES[state]} ${className}`}
      data-state={state}
      {...props}
    />
  )
}
