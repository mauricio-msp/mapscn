import world from '@/registry/data/countries.json'

/** Sample data: a made-up share for each country. Replace it with your own metric. */
export const values = new globalThis.Map(
  world.features.map(({ properties: { name } }) => {
    const seed = [...name].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7)

    return [name, 50 + (seed % 50)]
  }),
)

export const STEPS = [
  { from: 90, label: '90% or more', opacity: 0.95 },
  { from: 80, label: '80 to 89%', opacity: 0.7 },
  { from: 70, label: '70 to 79%', opacity: 0.48 },
  { from: 60, label: '60 to 69%', opacity: 0.28 },
  { from: 0, label: 'Less than 60%', opacity: 0.12 },
]

export const opacityOf = (value: number) => STEPS.find(({ from }) => value >= from)!.opacity
