import { notFound } from 'next/navigation'

import { missingMetadata } from '@/lib/missing-metadata'

export const generateMetadata = missingMetadata

export default function MissingPage() {
  notFound()
}
