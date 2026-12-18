interface BreakdownProps {
  title: string
  items: { label: string; visits: number }[]
}

const number = new Intl.NumberFormat('en')

export function Breakdown({ title, items }: BreakdownProps) {
  const top = Math.max(...items.map(({ visits }) => visits))

  return (
    <section>
      <h2 className="font-semibold">{title}</h2>

      <ul className="mt-2 space-y-2">
        {items.map(({ label, visits }) => (
          <li key={label} className="text-sm">
            <div className="flex justify-between gap-3">
              <span className="min-w-0 truncate">{label}</span>
              <span className="tabular-nums">{number.format(visits)}</span>
            </div>

            <progress
              value={visits}
              max={top}
              aria-hidden
              className="mt-1 block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
