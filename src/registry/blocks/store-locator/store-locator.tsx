'use client'

import { ShoppingBag } from 'lucide-react'
import { useId, useState } from 'react'

import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { stores } from '@/registry/blocks/store-locator/data'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapList } from '@/registry/map/map-list'
import { MapMarker } from '@/registry/map/map-marker'
import { MarkerContent } from '@/registry/map/marker-content'
import { MarkerPopup } from '@/registry/map/marker-popup'

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function StoreLocator() {
  const formId = useId()
  const [query, setQuery] = useState('')
  const [pickup, setPickup] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [panel, setPanel] = useState<HTMLElement | null>(null)

  const found = stores
    .filter(
      (store) =>
        plain(`${store.label} ${store.address}`).includes(plain(query)) &&
        (!pickup || store.pickup),
    )
    .map((store) => ({ ...store, description: `${store.address}, ${store.hours}` }))

  return (
    <div className="flex h-full flex-col-reverse bg-background text-foreground md:flex-row">
      <aside className="flex h-80 shrink-0 flex-col border-t md:h-full md:w-80 md:border-t-0 md:border-r">
        <div className="space-y-3 border-b p-4">
          <h1 className="text-lg font-semibold">Find a store</h1>

          <div className="space-y-2">
            <Label htmlFor={`${formId}-query`}>Name or area</Label>

            <Input
              id={`${formId}-query`}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <Label>
            <Checkbox
              checked={pickup}
              onCheckedChange={setPickup}
              className="border-muted-foreground"
            />
            Pick up today
          </Label>

          <output className="block text-sm text-muted-foreground">
            {found.length === 1 ? '1 store' : `${found.length} stores`}
          </output>
        </div>

        <div ref={setPanel} className="min-h-0 flex-1 overflow-y-auto" />

        {found.length === 0 && (
          <p className="flex-1 p-4 text-sm">
            No store matches. Try another area or clear the pick up filter.
          </p>
        )}
      </aside>

      <Map label="Stores in Lisbon" center={[-9.15, 38.73]} zoom={11} className="min-h-0 flex-1">
        {found.map(({ id, label, at, address, hours, pickup: hasPickup }) => (
          <MapMarker key={id} at={at} label={label}>
            <MarkerContent
              data-selected={id === selectedId}
              className="grid size-9 place-items-center rounded-full border-2 border-background bg-foreground text-background shadow-md data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:ring-3 data-[selected=true]:ring-primary"
            >
              <ShoppingBag aria-hidden className="size-4" />
            </MarkerContent>

            <MarkerPopup>
              <p className="font-semibold">{label}</p>
              <p>{address}</p>
              <p>{hours}</p>
              {hasPickup && <p className="mt-1 font-medium">Pick up today</p>}
            </MarkerPopup>
          </MapMarker>
        ))}

        <MapList
          label="Stores"
          items={found}
          selectedId={selectedId}
          onSelect={({ id }) => setSelectedId(id)}
          zoom={13}
          target={panel}
        />

        <MapControls locate compass={false} />
      </Map>
    </div>
  )
}
