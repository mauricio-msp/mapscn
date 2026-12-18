import type { Feature, FeatureCollection } from 'geojson'

/** Always longitude first. Adapters flip it when the vendor needs to. */
export type LngLat = [lng: number, lat: number]

export type Theme = 'light' | 'dark'

export type Unsubscribe = () => void

export type Bounds = [southWest: LngLat, northEast: LngLat]

export type BlockedGesture = 'wheel' | 'touch'

/** Zoom always uses the 512px tile scale. Each adapter converts it. */
export interface Viewport {
  center: LngLat
  zoom: number
}

export interface ViewportOptions {
  /** `fly` takes longer and suits places that are far away. */
  animate?: boolean | 'fly'
}

export interface LineStyle {
  /** Always `rgb()` or `rgba()`. Resolve tokens with `readToken()` first. */
  color: string
  /** Width in pixels. */
  width: number
  opacity?: number
  /** Dash and gap length in pixels. */
  dash?: [number, number]
}

export interface ShapeStyle {
  fill: string
  fillOpacity: number
  stroke: string
  strokeWidth: number
}

export interface PointStyle {
  color: string
  radius: number
  opacity?: number
}

export interface HeatmapStyle {
  /** From the lowest density to the highest. Always `rgb()` or `rgba()`. */
  colors: string[]
  /** Reach of each point in pixels. */
  radius: number
  opacity?: number
  /** Importance of each point, from 0 to 1. */
  weight?: (feature: Feature) => number
}

export interface LayerEvents {
  onClick?: (feature: Feature, at: LngLat) => void
  onHover?: (feature: Feature | null, at: LngLat | null) => void
}

/**
 * Layers stack in fixed bands: shapes, then lines, then points.
 * Inside a band, the last one added is on top. Methods do nothing after `destroy()`.
 */
export interface LayerHandle<Data, Style> {
  update(data: Data, style: Style): void
  /** Moves the layer to the top of its band. */
  toFront(): void
  remove(): void
}

export interface OverlayOptions {
  anchor?: 'center' | 'bottom'
  offset?: [x: number, y: number]
}

export interface OverlayHandle {
  move(at: LngLat): void
  /** Detaches the element and restores its original class and style. */
  remove(): void
}

export interface Camera3D {
  setPitch(deg: number): void
  setBearing(deg: number): void
  getBearing(): number
  getPitch(): number
  /** Faces north without tilt, in one movement. It jumps when the user prefers reduced motion. */
  reset(): void
}

export interface MapInstance {
  getViewport(): Viewport
  /** `animate` is ignored when the user prefers reduced motion. */
  setViewport(next: Partial<Viewport>, options?: ViewportOptions): void
  fitBounds(bounds: Bounds, padding?: number): void
  getBounds(): Bounds
  project(at: LngLat): [x: number, y: number]
  unproject(point: [x: number, y: number]): LngLat
  onMove(cb: () => void): Unsubscribe
  onMoveEnd(cb: () => void): Unsubscribe
  /** Also fires for clicks on layers. `<Map>` overlays stop their own clicks. */
  onClick(cb: (at: LngLat) => void): Unsubscribe

  /** Overlays of a map must be siblings in the DOM, so `<Map>` can keep the focus order. */
  addOverlay(el: HTMLElement, at: LngLat, options?: OverlayOptions): OverlayHandle
  addLine(path: LngLat[], style: LineStyle, events?: LayerEvents): LayerHandle<LngLat[], LineStyle>
  addShapes(
    data: FeatureCollection,
    style: (feature: Feature) => ShapeStyle,
    events?: LayerEvents,
  ): LayerHandle<FeatureCollection, (feature: Feature) => ShapeStyle>
  addPoints(
    data: FeatureCollection,
    style: (feature: Feature) => PointStyle,
    events?: LayerEvents,
  ): LayerHandle<FeatureCollection, (feature: Feature) => PointStyle>

  destroy(): void

  /**
   * Fires when `cooperative` gestures leave a wheel or touch event to the page.
   * Missing when the vendor shows its own hint.
   */
  onGestureBlocked?(cb: (gesture: BlockedGesture) => void): Unsubscribe
  /** Missing when the engine cannot do it: `<Map>` remounts and keeps the viewport. */
  setTheme?(theme: Theme): void
  camera3d?: Camera3D
  setProjection?(projection: 'mercator' | 'globe'): void
  /** Drawn with the shapes, below lines and points. */
  addHeatmap?(
    data: FeatureCollection,
    style: HeatmapStyle,
  ): LayerHandle<FeatureCollection, HeatmapStyle>
}

export interface MountOptions extends Viewport {
  theme: Theme
  interactive: boolean
  basemap: 'default' | 'blank'
  /** `cooperative` needs Ctrl or Cmd to zoom with the wheel and two fingers to pan. */
  gestures: 'cooperative' | 'greedy'
}

/**
 * `Native` is the vendor map type, used by `useNativeMap()`.
 * Adapters mark the vendor credits with `data-slot="map-attribution"`, so `<Map>` keeps them legible,
 * unless the vendor forbids restyling them.
 */
export interface MapEngine<Native = unknown> {
  name: string
  mount(el: HTMLElement, options: MountOptions): Promise<{ map: MapInstance; native: Native }>
}
