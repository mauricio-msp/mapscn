'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { Capture } from '@/components/capture'
import { MissingKeyNotice } from '@/components/engine-notice'
import { setEngineId, useEngineId } from '@/lib/engine-store'
import { engineIds, type EngineId } from '@/lib/engine-info'
import { engines } from '@/lib/engines'
import routes from '@/registry/data/routes.json'
import { useMap } from '@/registry/map/context'
import type { LngLat, MapInstance, Viewport } from '@/registry/map/engine'
import { Map } from '@/registry/map/map'
import { MapControls } from '@/registry/map/map-controls'
import { MapMarker } from '@/registry/map/map-marker'
import { MapRoute } from '@/registry/map/map-route'
import { MarkerLabel } from '@/registry/map/marker-content'
import { useTranslate } from '@/components/locale-provider'
import { EngineInstall } from '@/components/engine-install'

interface EngineDemoProps {
  files: Record<EngineId, ReactNode>
  component: ReactNode
}

const START: Viewport = { center: [-38.38, -3.93], zoom: 8.8 }
const path = routes[0].path as LngLat[]

function ShareMap({ onChange }: { onChange: (map: MapInstance | null) => void }) {
  const map = useMap()

  useEffect(() => {
    onChange(map)

    return () => onChange(null)
  }, [map, onChange])

  return null
}

export function EngineDemo({ files, component }: EngineDemoProps) {
  const t = useTranslate()
  const engineId = useEngineId()
  const { engine, missingKey } = engines[engineId]
  const [map, setMap] = useState<MapInstance | null>(null)
  const [viewport, setViewport] = useState(START)

  useEffect(() => map?.onMoveEnd(() => setViewport(map.getViewport())), [map])

  return (
    <section aria-label={t('Engine demo')}>
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)] items-end gap-4 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <fieldset>
          <legend className="sr-only">{t('Map engine')}</legend>

          <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-muted p-1">
            {engineIds.map((id) => (
              <label
                key={id}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring dark:has-checked:bg-input"
              >
                <input
                  type="radio"
                  name="engine"
                  value={id}
                  checked={id === engineId}
                  onChange={() => setEngineId(id)}
                  className="sr-only"
                />
                {engines[id].label}
              </label>
            ))}
          </div>
        </fieldset>

        <EngineInstall className="my-0" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_28rem]">
        <div className="relative h-[26rem] overflow-hidden rounded-xl border lg:h-[34rem]">
          {missingKey ? (
            <>
              <Capture
                name="route-basic"
                title={t('Drive to Cascavel')}
                className="size-full object-cover object-right-bottom"
              />
              <MissingKeyNotice engineId={engineId} />
            </>
          ) : (
            <Map
              label={t('Drive to Cascavel')}
              engine={engine}
              center={viewport.center}
              zoom={viewport.zoom}
              className="h-full"
            >
              <ShareMap onChange={setMap} />
              <MapRoute color="--primary-foreground" path={path} width={8} />
              <MapRoute color="--primary" path={path} />

              <MapMarker at={path[0]} label="Fortaleza">
                <MarkerLabel>Fortaleza</MarkerLabel>
              </MapMarker>

              <MapMarker at={path.at(-1)!} label="Cascavel">
                <MarkerLabel>Cascavel</MarkerLabel>
              </MapMarker>

              <MapControls />
            </Map>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-muted-foreground">
            {t('Pick another engine. Only this file changes, and the map stays where you left it.')}
          </p>

          {files[engineId]}
          {component}
        </div>
      </div>
    </section>
  )
}
