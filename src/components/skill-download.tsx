import { cacheLife } from 'next/cache'
import { readFile } from 'node:fs/promises'

import { Code } from '@/components/code'
import { getTranslate } from '@/lib/i18n/server'

export async function SkillDownload() {
  'use cache'

  cacheLife('max')

  const t = await getTranslate()
  const skill = await readFile('public/skill/SKILL.md', 'utf8')

  return (
    <>
      <p>
        <a href="/skill/SKILL.md" download>
          {t('Download SKILL.md')}
        </a>
      </p>

      <Code code={skill} lang="md" title="SKILL.md" className="my-6" />
    </>
  )
}
