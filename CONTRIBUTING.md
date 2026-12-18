# Contributing

## Start

You need Node 24 and pnpm 10.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

## Where things are

| Path                                             | What it has                                   |
| ------------------------------------------------ | --------------------------------------------- |
| `src/registry/map`                               | The contract (`engine.ts`) and the components |
| `src/registry/engines`                           | One adapter for each map library              |
| `src/registry/examples`                          | One file for each example of the docs         |
| `src/registry/blocks`                            | One folder for each block                     |
| `src/content/docs`                               | The documentation, in MDX                     |
| `src/lib/registry-items.ts`, `src/lib/blocks.ts` | What the registry publishes                   |
| `src/lib/engine-matrix.ts`                       | Support for each feature, with its evidence   |

## Rules

- Only `src/registry/engines` imports a map library. A lint rule and a test check it.
- A feature that an engine does not have is a missing property. Never a method that throws, never a fake.
- Coordinates are `[lng, lat]`.
- Every action made by dragging or with a gesture has an alternative with a button or the keyboard.
- Write `tested` in the engine matrix only after the tests ran on that engine.
- Comments are only for exported types of the registry, because they become the props tables.

## Checks

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm size
pnpm test:unit && pnpm test:browser && pnpm test:e2e
```

Tests never call the public tile servers.

Run the command that fits your change:

| You changed                        | Run                                                    |
| ---------------------------------- | ------------------------------------------------------ |
| Props or their comments            | `pnpm api`                                             |
| The look of an example or block    | `pnpm build && pnpm start`, then `pnpm capture <name>` |
| The size of the core or an adapter | `pnpm size:save`                                       |
| Files of the registry              | `pnpm registry && pnpm test:install maplibre`          |

`pnpm capture` uses the real OpenFreeMap tiles. Capture only what changed.

## Add an engine

Read the page "Writing an Engine" of the documentation. Add the adapter to `tests/contract/engines.ts`, `src/lib/engines.ts`, `src/lib/engine-info.ts`, `src/lib/engine-matrix.ts` and `src/lib/registry-items.ts`.

## Add a block

Create `src/registry/blocks/<name>/<name>.tsx` with a named export in PascalCase, and add it to `src/lib/blocks.ts` and `src/components/live-block.ts`. A block needs a list or table with the same data of the map, and has to work at 320 pixels.
