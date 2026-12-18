import { ImageResponse } from 'next/og'

import { logoPaths } from '@/lib/logo-paths'
import { site } from '@/lib/site'

export const alt = `${site.name}: troque a engine do mapa, mantenha os componentes`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: 72,
        background: '#0a0a0a',
        color: '#fafafa',
      }}
    >
      <svg width="329" height="96" viewBox="0 0 219 64">
        <defs>
          <linearGradient id="pin" gradientUnits="userSpaceOnUse" x1="42" y1="12" x2="35" y2="62">
            <stop offset="0.15" stopColor="#D946EF" />
            <stop offset="0.6" stopColor="#FB7185" />
            <stop offset="1" stopColor="#FDE047" />
          </linearGradient>

          <linearGradient id="s" gradientUnits="userSpaceOnUse" x1="162" y1="25" x2="158" y2="48">
            <stop offset="0.15" stopColor="#D946EF" />
            <stop offset="0.6" stopColor="#FB7185" />
            <stop offset="1" stopColor="#FDE047" />
          </linearGradient>
        </defs>

        <path transform="matrix(-1 0 0 1 64 -9)" d={logoPaths.half} fill="url(#pin)" />
        <path d={logoPaths.half} fill="url(#pin)" />
        <path d={logoPaths.map} fill="#F4F4F2" />
        <path d={logoPaths.s} fill="url(#s)" />
        <path d={logoPaths.cn} fill="#F4F4F2" />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ fontSize: 88, lineHeight: 1.05, letterSpacing: -4 }}>
          Troque a engine do mapa, mantenha os componentes
        </div>

        <div style={{ fontSize: 34, color: '#a3a3a3' }}>
          MapLibre, Mapbox, Google Maps e Leaflet
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          left: 0,
          height: 12,
          background: 'linear-gradient(135deg, #c026d3, #f43f5e, #fde047)',
        }}
      />
    </div>,
    size,
  )
}
