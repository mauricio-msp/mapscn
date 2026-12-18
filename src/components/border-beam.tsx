const LENGTH = 26
const LAYERS = 12
const COLORS = ['#c026d3', '#f43f5e', '#fde047']

const layers = Array.from({ length: LAYERS }, (_, index) => {
  const size = LENGTH * (1 - index / LAYERS)

  return {
    color: COLORS[Math.floor((index * COLORS.length) / LAYERS)],
    dash: `0 ${LENGTH - size} ${size} ${100 - LENGTH}`,
  }
})

export function BorderBeam() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -inset-px size-[calc(100%+2px)] overflow-visible motion-reduce:hidden"
    >
      {layers.map(({ color, dash }) => (
        <rect
          key={dash}
          x="0.5"
          y="0.5"
          rx="11.5"
          pathLength="100"
          fill="none"
          stroke={color}
          strokeOpacity="0.3"
          strokeDasharray={dash}
          className="size-[calc(100%-1px)] animate-beam"
        />
      ))}
    </svg>
  )
}
