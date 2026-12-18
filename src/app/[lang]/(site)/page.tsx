import type { Metadata } from 'next'

import { PageTransition } from '@/components/page-transition'
import { Capture } from '@/components/capture'
import { Code } from '@/components/code'
import { EngineDemo } from '@/components/home/engine-demo'
import { MatrixTable } from '@/components/matrix-table'
import { SizesTable } from '@/components/sizes-table'
import { engineIds, type EngineId } from '@/lib/engine-info'
import { examples, type ExampleName } from '@/lib/examples'
import { engineFile } from '@/lib/registry-items'
import { site } from '@/lib/site'
import { Link } from '@/components/link'
import { alternatesOf } from '@/lib/i18n/config'
import { getLocale, getTranslate } from '@/lib/i18n/server'
import { withNodes } from '@/lib/i18n/translate'

const GALLERY: ExampleName[] = [
  'route-progress',
  'cluster-basic',
  'dots-globe',
  'geojson-overlay',
  'arc-basic',
  'map-blank',
  'dots-highlight',
]

const COMPONENT = `<Map label="Drive to Cascavel" center={[-38.38, -3.93]} zoom={8.8}>
  <MapRoute path={path} color="--primary-foreground" width={8} />
  <MapRoute path={path} color="--primary" />
  <MapMarker at={start} label="Fortaleza" />
  <MapMarker at={end} label="Cascavel" />
  <MapControls />
</Map>`

const COMMITMENTS = [
  'Arrow keys move the map, + and - zoom it, and Tab always leaves it.',
  'Focus follows the order of your data. A marker outside of the view is brought in.',
  'Every drag has an alternative with a click and with the keyboard.',
  'On a phone, one finger scrolls the page and two fingers move the map.',
  'MapList shows the same data as text, for people who cannot use the map.',
]

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternatesOf('/', await getLocale()) }
}

export default async function HomePage() {
  const t = await getTranslate()

  const files = Object.fromEntries(
    engineIds.map((id) => [
      id,
      <Code key={id} code={engineFile(id)} lang="ts" title="lib/map-engine.ts" />,
    ]),
  ) as Record<EngineId, React.ReactNode>

  return (
    <PageTransition>
      <main id="content" tabIndex={-1} className="mx-auto max-w-[88rem] px-4 outline-none sm:px-8">
        <div className="pt-10 pb-8 sm:pt-16">
          <h1 className="max-w-[22ch] text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            {withNodes(t('Change the map engine, {highlight}'), {
              highlight: <span className="brand-text">{t('keep the components')}</span>,
            })}
          </h1>

          <p className="mt-5 max-w-[60ch] text-lg text-balance text-muted-foreground">
            {t(site.description)}
          </p>
        </div>

        <EngineDemo files={files} component={<Code code={COMPONENT} title={t('Your page')} />} />

        <section className="mt-24">
          <h2 className="text-3xl font-semibold tracking-tight">{t('What you can build')}</h2>

          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
            {GALLERY.map((name, index) => (
              <li
                key={name}
                data-wide={index < 2 || index > 4}
                className="group lg:col-span-2 lg:data-[wide=true]:col-span-3"
              >
                <Link href={`/docs/components/${examples[name].page}`} className="block">
                  <Capture
                    name={name}
                    title={t(examples[name].title)}
                    sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[8/5] w-full rounded-xl border object-cover"
                  />

                  <span className="mt-2 block font-semibold underline-offset-4 group-hover:underline">
                    {t(examples[name].title)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-24">
          <h2 className="text-3xl font-semibold tracking-tight">{t('What each engine can do')}</h2>

          <p className="mt-3 max-w-[65ch]">
            {withNodes(
              t(
                'MapLibre and Leaflet pass one shared test suite. Mapbox and Google Maps are written against the same contract, and wait for a key to be tested. The {link} has keys, costs and terms.',
              ),
              {
                link: (
                  <Link
                    href="/docs/basics/engines"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    {t('engines page')}
                  </Link>
                ),
              },
            )}
          </p>

          <MatrixTable />
        </section>

        <div className="mt-24 grid grid-cols-[minmax(0,1fr)] gap-16 lg:grid-cols-2">
          <section>
            <h2 className="text-3xl font-semibold tracking-tight">{t('Made for everyone')}</h2>

            <p className="mt-3 max-w-[60ch]">
              {t(
                'The target is WCAG 2.2 AA. Keyboard and axe tests run in a real browser on MapLibre and Leaflet.',
              )}
            </p>

            <ul className="mt-6 max-w-[60ch] list-disc space-y-2 pl-5">
              {COMMITMENTS.map((item) => (
                <li key={item}>{t(item)}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-3xl font-semibold tracking-tight">{t('Small on purpose')}</h2>

            <p className="mt-3 max-w-[60ch]">
              {t(
                'The map library only loads when a map gets close to the screen. This is what the components add.',
              )}
            </p>

            <SizesTable />
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
