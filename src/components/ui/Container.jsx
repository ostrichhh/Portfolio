/** Centers content, with side padding that also clears phone notches. */
export default function Container({ className = '', ...props }) {
  return (
    <div
      className={`mx-auto w-full max-w-6xl pr-[max(1.25rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))] ${className}`}
      {...props}
    />
  )
}
