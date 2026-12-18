import { getEngineId } from '@/lib/engine-store'
import { engines } from '@/lib/engines'
import type { MapEngine } from '@/registry/map/engine'

/** This site switches engines at any time. An installed project has a single engine in this file. */
export const mapEngine: MapEngine = {
  get name() {
    return engines[getEngineId()].engine.name
  },

  mount: (el, options) => engines[getEngineId()].engine.mount(el, options),
}
