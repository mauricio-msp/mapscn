/** Resolves a CSS variable name or any CSS color to `rgb()` or `rgba()`. */
export function readToken(color: string, scope: HTMLElement = document.documentElement) {
  const probe = document.createElement('span')
  probe.hidden = true
  probe.style.color = color.startsWith('--') ? `var(${color})` : color
  scope.append(probe)

  const computed = getComputedStyle(probe).color
  probe.remove()

  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1

  const context = canvas.getContext('2d')

  if (!context) return computed

  context.fillStyle = computed
  context.fillRect(0, 0, 1, 1)

  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data

  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`
}
