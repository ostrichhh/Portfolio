/** Section title. Anything passed as children sits on the right. */
export default function SectionHeading({ id, title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h2 id={id} className="text-lg font-bold tracking-[-0.01em]">
        {title}
      </h2>
      {children}
    </div>
  )
}
