function follows(a: Node, b: Node) {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING)
}

export function sortOverlays(anchors: ReadonlyMap<HTMLElement, HTMLElement>) {
  const overlays = [...anchors]
    .filter(([, overlay]) => overlay.isConnected)
    .toSorted(([a], [b]) => (follows(a, b) ? 1 : -1))
    .map(([, overlay]) => overlay)

  const sorted = overlays.every(
    (overlay, index) => index === 0 || follows(overlay, overlays[index - 1]),
  )

  if (sorted) return

  const parent = overlays[0].parentElement
  const pivot = overlays.findIndex((overlay) => overlay.contains(document.activeElement))

  overlays.forEach((overlay, index) => {
    if (index < pivot) parent?.insertBefore(overlay, overlays[pivot])
    else if (index !== pivot) parent?.append(overlay)
  })
}
