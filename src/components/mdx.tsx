import { TriangleAlert } from 'lucide-react'
import type { MDXComponents } from 'mdx/types'
import type { ComponentProps, ReactNode } from 'react'

import { Code, CodeFrame, Pre } from '@/components/code'
import { Example } from '@/components/example'
import { EngineSetup } from '@/components/engine-setup'
import { Install, RegistryAdd, ShadcnInit } from '@/components/install'
import { MatrixTable } from '@/components/matrix-table'
import { componentNames, PropsTable } from '@/components/props-table'
import { SkillDownload } from '@/components/skill-download'
import { ScrollRegion } from '@/components/scroll-region'
import { SizesTable } from '@/components/sizes-table'
import { engineFile } from '@/lib/registry-items'
import type { EngineId } from '@/lib/engine-info'
import { Link } from '@/components/link'
import { getTranslate } from '@/lib/i18n/server'

function Heading({ as: Tag, id, children, ...props }: ComponentProps<'h2'> & { as: 'h2' | 'h3' }) {
  return (
    <Tag id={id} {...props}>
      <a href={`#${id}`} className="no-underline hover:underline">
        {children}
      </a>
    </Tag>
  )
}

function Warning({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="my-6 flex gap-3 rounded-lg border bg-secondary p-4 text-secondary-foreground [&_p]:my-0"
    >
      <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0" />
      <div className="min-w-0 space-y-2">{children}</div>
    </div>
  )
}

const EngineFile = ({ id }: { id: EngineId }) => (
  <Code code={engineFile(id)} lang="ts" title="lib/map-engine.ts" className="my-6" />
)

const AllProps = () =>
  componentNames.map((name) => (
    <section key={name}>
      <h3 id={name.toLowerCase()}>{name}</h3>
      <PropsTable of={name} />
    </section>
  ))

export const mdxComponents: MDXComponents = {
  a: ({ href = '', ...props }: ComponentProps<'a'>) =>
    href.startsWith('/') ? <Link href={href} {...props} /> : <a href={href} {...props} />,
  h2: (props) => <Heading as="h2" {...props} />,
  h3: (props) => <Heading as="h3" {...props} />,
  pre: ({ title, icon: _icon, ...props }: ComponentProps<'pre'> & { icon?: string }) => (
    <CodeFrame title={title} className="my-6">
      <Pre {...props} />
    </CodeFrame>
  ),
  table: async (props) => {
    const t = await getTranslate()

    return (
      <ScrollRegion label={t('Table')}>
        <table {...props} />
      </ScrollRegion>
    )
  },
  Example,
  Install,
  RegistryAdd,
  ShadcnInit,
  EngineSetup,
  SkillDownload,
  PropsTable,
  AllProps,
  MatrixTable: () => <MatrixTable notes />,
  SizesTable,
  Warning,
  EngineFile,
}
