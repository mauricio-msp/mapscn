declare module '*?worker&url' {
  const url: string
  export default url
}

interface ImportMetaEnv {
  readonly NEXT_PUBLIC_MAPBOX_TOKEN?: string
  readonly NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string
  readonly NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
