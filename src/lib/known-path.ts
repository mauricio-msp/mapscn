import { blockNames } from '@/lib/blocks'
import { exampleNames } from '@/lib/examples'

const blockPaths = new Set<string>(blockNames)
const viewPaths = new Set<string>([...exampleNames, ...blockNames])

export function isKnownPath(path: string, isDoc: (slugs: string[]) => boolean) {
  const [section, ...rest] = path.split('/').filter(Boolean)
  const name = rest.join('/')

  switch (section) {
    case undefined:
      return true
    case 'docs':
      return isDoc(rest)
    case 'lab':
      return !name
    case 'blocks':
      return !name || blockPaths.has(name)
    case 'view':
      return viewPaths.has(name)
    default:
      return false
  }
}
