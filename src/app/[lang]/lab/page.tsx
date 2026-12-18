import type { Metadata } from 'next'
import { Suspense } from 'react'

import { Lab } from '@/app/[lang]/lab/lab'

export const metadata: Metadata = {
  title: 'Lab',
  robots: { index: false },
}

export default function LabPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-8">
      <h1 className="text-2xl font-semibold">Engine lab</h1>

      <Suspense fallback={<div className="h-[60vh] bg-muted" />}>
        <Lab />
      </Suspense>
    </main>
  )
}
