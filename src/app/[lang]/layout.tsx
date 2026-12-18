import type { Metadata } from 'next'
import { Geist, Geist_Mono, Space_Grotesk } from 'next/font/google'

import '@/app/globals.css'
import { site } from '@/lib/site'
import { LocaleProvider } from '@/components/locale-provider'
import { languageTags, locales } from '@/lib/i18n/config'
import { ptUi } from '@/lib/i18n/pt-ui'
import { getLocale, getTranslate } from '@/lib/i18n/server'

const sans = Geist({ variable: '--font-sans', subsets: ['latin'] })
const mono = Geist_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  preload: false,
})
const logo = Space_Grotesk({
  variable: '--font-logo',
  subsets: ['latin'],
  weight: ['400', '700'],
})

const themeScript = `try{var t=localStorage.getItem('theme');if(t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dark')}catch{}`

export const generateStaticParams = () => locales.map((lang) => ({ lang }))

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()

  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name}: ${t('one map API for React, four engines')}`,
      template: `%s | ${site.name}`,
    },
    description: t(site.description),
  }
}

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const locale = await getLocale()

  return (
    <html
      lang={languageTags[locale]}
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${logo.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />

        <LocaleProvider locale={locale} messages={locale === 'pt' ? ptUi : {}}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  )
}
