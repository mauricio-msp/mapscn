'use client'

import { useId, useState, type AnimationEvent, type CSSProperties } from 'react'

import { logoPaths } from '@/lib/logo-paths'
import { cn } from '@/lib/utils'

export interface LogoProps {
  animate?: 'once' | 'loop' | 'none'
  paused?: boolean
  className?: string
}

function useLogoAnimation({ animate = 'once', paused = false }: LogoProps) {
  const [playing, setPlaying] = useState(true)
  const isActive = animate === 'loop' || (animate === 'once' && playing)

  return {
    'data-logo-playing': isActive || undefined,
    'data-logo-paused': paused || undefined,
    style: { '--logo-runs': animate === 'loop' ? 'infinite' : 1 } as CSSProperties,
    onPointerEnter: () => setPlaying(true),
    onAnimationEnd: ({ animationName }: AnimationEvent) => {
      if (animationName === 'logo-pin') setPlaying(false)
    },
  }
}

function MarkSvg({ className }: { className?: string }) {
  const id = useId()

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('logo-mark size-7', className)}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="42" y1="12" x2="35" y2="62">
          <stop offset="0.15" stopColor="var(--logo-from)" />
          <stop offset="0.6" stopColor="var(--logo-mid)" />
          <stop offset="1" stopColor="var(--logo-to)" />
        </linearGradient>
      </defs>

      <ellipse
        className="logo-ripple"
        cx="32"
        cy="60"
        rx="15"
        ry="4.5"
        fill="none"
        stroke="var(--logo-mid)"
        strokeWidth="2"
      />

      <g className="logo-pin">
        <g className="logo-left">
          <path transform="matrix(-1 0 0 1 64 -9)" d={logoPaths.half} fill={`url(#${id})`} />
        </g>

        <path className="logo-right" d={logoPaths.half} fill={`url(#${id})`} />
      </g>
    </svg>
  )
}

export function LogoMark({ className, ...props }: LogoProps) {
  const animation = useLogoAnimation(props)

  return (
    <span {...animation} className="inline-flex">
      <MarkSvg className={className} />
    </span>
  )
}

export function Logo({ className, ...props }: LogoProps) {
  const animation = useLogoAnimation(props)

  return (
    <span
      {...animation}
      className={cn('inline-flex items-center gap-2 text-xl text-foreground', className)}
    >
      <MarkSvg className="size-[1.4em]" />

      <span className="font-logo leading-none font-bold tracking-tighter">
        map
        <span className="logo-word -mr-[0.05em] bg-linear-[187deg,var(--logo-from)_30%,var(--logo-mid)_55%,var(--logo-to)_80%] bg-clip-text pr-[0.05em] text-transparent">
          s
        </span>
        <span className="font-normal">cn</span>
      </span>
    </span>
  )
}
