import { HomeLink } from '@/components/home-link'
import { Link } from '@/components/link'
import { MspBadge } from '@/components/msp-badge'
import { getTranslate } from '@/lib/i18n/server'
import { site } from '@/lib/site'

interface FooterGroup {
  title: string
  links: { label: string; href: string }[]
}

const GROUPS: FooterGroup[] = [
  {
    title: 'Product',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Components', href: '/docs/components/map' },
      { label: 'Blocks', href: '/blocks' },
      { label: 'Engines', href: '/docs/basics/engines' },
    ],
  },
  {
    title: 'Map engines',
    links: [
      { label: 'MapLibre GL', href: 'https://maplibre.org/' },
      { label: 'Mapbox GL JS', href: 'https://docs.mapbox.com/mapbox-gl-js/' },
      { label: 'Google Maps', href: 'https://developers.google.com/maps' },
      { label: 'Leaflet', href: 'https://leafletjs.com/' },
    ],
  },
  {
    title: 'Built with',
    links: [
      { label: 'shadcn/ui', href: 'https://ui.shadcn.com/' },
      { label: 'Tailwind CSS', href: 'https://tailwindcss.com/' },
      { label: 'Base UI', href: 'https://base-ui.com/' },
      { label: 'Fumadocs', href: 'https://fumadocs.dev/' },
    ],
  },
  {
    title: 'Map data',
    links: [
      { label: 'OpenStreetMap', href: 'https://www.openstreetmap.org/copyright' },
      { label: 'OpenFreeMap', href: 'https://openfreemap.org/' },
      { label: 'Natural Earth', href: 'https://www.naturalearthdata.com/' },
      { label: 'USGS', href: 'https://earthquake.usgs.gov/' },
    ],
  },
]

export async function SiteFooter() {
  const t = await getTranslate()

  return (
    <footer className="mt-24 border-t bg-muted/30">
      <div className="mx-auto max-w-[88rem] px-4 py-12 sm:px-8 md:py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-full lg:col-span-2">
            <HomeLink animate="none" />

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t(site.description)}
            </p>
          </div>

          {GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={t(title)}>
              <h2 className="flex h-7 items-center text-sm font-semibold">{t(title)}</h2>

              <ul className="mt-3 space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {t(label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground md:flex-row md:justify-between md:gap-12">
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 self-start">
            <p>MIT © 2026 {site.name}</p>

            <MspBadge />
          </div>

          <p className="max-w-[80ch] md:text-right">
            {t(
              'Map pictures contain data from OpenStreetMap contributors, served by OpenFreeMap with the OpenMapTiles schema. Earthquakes come from the USGS and country borders from Natural Earth.',
            )}
          </p>
        </div>
      </div>
    </footer>
  )
}
