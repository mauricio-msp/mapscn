'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'

import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { createTranslate, type Messages } from '@/lib/i18n/translate'

interface LocaleProviderProps {
  locale: Locale
  messages: Messages
  children: ReactNode
}

const LocaleContext = createContext({ locale: DEFAULT_LOCALE, t: createTranslate({}) })

export function LocaleProvider({ locale, messages, children }: LocaleProviderProps) {
  const value = useMemo(() => ({ locale, t: createTranslate(messages) }), [locale, messages])

  return <LocaleContext value={value}>{children}</LocaleContext>
}

export const useLocale = () => useContext(LocaleContext).locale

export const useTranslate = () => useContext(LocaleContext).t
