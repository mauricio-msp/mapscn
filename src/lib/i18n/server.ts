import { lang } from 'next/root-params'

import { toLocale } from '@/lib/i18n/config'
import { ptContent } from '@/lib/i18n/pt-content'
import { ptUi } from '@/lib/i18n/pt-ui'
import { createTranslate } from '@/lib/i18n/translate'

export const getLocale = async () => toLocale(await lang())

export const getTranslate = async () =>
  createTranslate((await getLocale()) === 'pt' ? { ...ptUi, ...ptContent } : {})
