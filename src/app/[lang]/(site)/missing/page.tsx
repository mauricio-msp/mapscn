import { NotFoundPage } from '@/components/not-found-page'
import { missingMetadata } from '@/lib/missing-metadata'

export const generateMetadata = missingMetadata

export default function MissingPage() {
  return <NotFoundPage />
}
