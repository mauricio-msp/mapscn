import { ViewTransition, type ReactNode } from 'react'

/** Fades the content of a page in and out during a navigation. The header does not move. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  )
}
