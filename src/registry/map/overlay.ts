import type { OverlayOptions } from '@/registry/map/engine'

export function saveOverlay(el: HTMLElement) {
  const { className } = el
  const { cssText } = el.style

  return () => {
    el.remove()
    el.className = className
    el.style.cssText = cssText
  }
}

export function anchorOverlay(
  el: HTMLElement,
  { anchor = 'center', offset: [x, y] = [0, 0] }: OverlayOptions = {},
) {
  const rise = anchor === 'bottom' ? '-100%' : '-50%'

  el.style.position = 'absolute'
  el.style.left = '0'
  el.style.top = '0'
  el.style.translate = `calc(-50% + ${x}px) calc(${rise} + ${y}px)`
}
