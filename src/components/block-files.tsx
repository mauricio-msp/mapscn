'use client'

import { Tabs } from '@base-ui/react/tabs'
import { File } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslate } from '@/components/locale-provider'

interface FolderProps {
  folder: string
  files: string[]
}

interface BlockFilesProps {
  files: { path: string; code: ReactNode }[]
}

const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/'))

function Folder({ folder, files }: FolderProps) {
  return (
    <div role="presentation" className="contents">
      <span aria-hidden className="mt-3 px-2 text-sm font-medium break-all first:mt-0">
        {folder}
      </span>

      {files.map((path) => (
        <Tabs.Tab
          key={path}
          value={path}
          aria-label={path}
          className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 pl-5 text-left text-sm text-muted-foreground hover:text-foreground data-active:bg-muted data-active:font-medium data-active:text-foreground"
        >
          <File aria-hidden className="size-4 shrink-0" />
          {path.slice(folder.length + 1)}
        </Tabs.Tab>
      ))}
    </div>
  )
}

/** File tree of a block with the code of the selected file. */
export function BlockFiles({ files }: BlockFilesProps) {
  const t = useTranslate()
  const paths = files.map(({ path }) => path)
  const folders = [...new Set(paths.map(folderOf))]

  return (
    <Tabs.Root
      defaultValue={paths[0]}
      orientation="vertical"
      className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[17rem_minmax(0,1fr)]"
    >
      <Tabs.List aria-label={t('Files')} className="flex flex-col rounded-lg border bg-code p-2">
        {folders.map((folder) => (
          <Folder
            key={folder}
            folder={folder}
            files={paths.filter((path) => folderOf(path) === folder)}
          />
        ))}
      </Tabs.List>

      {files.map(({ path, code }) => (
        <Tabs.Panel key={path} value={path}>
          {code}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  )
}
