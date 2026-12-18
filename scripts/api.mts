import { readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

import ts from 'typescript'

interface Prop {
  name: string
  type: string
  required: boolean
  default?: string
  description: string
}

const DIRECTORY = 'src/registry/map'

export function generateApi() {
  const config = ts.getParsedCommandLineOfConfigFile(
    'tsconfig.json',
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  )!
  const files = readdirSync(DIRECTORY).map((file) => join(DIRECTORY, file))
  const program = ts.createProgram(files, config.options)
  const checker = program.getTypeChecker()
  const api: Record<string, { file: string; html: boolean; props: Prop[] }> = {}

  const defaultsOf = (source: ts.SourceFile, component: string) => {
    const defaults: Record<string, string> = {}

    source.forEachChild((node) => {
      if (!ts.isFunctionDeclaration(node) || node.name?.text !== component) return

      const pattern = node.parameters[0]?.name

      if (!pattern || !ts.isObjectBindingPattern(pattern)) return

      for (const { name, propertyName, initializer } of pattern.elements) {
        if (initializer)
          defaults[(propertyName ?? name).getText(source)] = initializer.getText(source)
      }
    })

    return defaults
  }

  for (const file of files) {
    const source = program.getSourceFile(file)!
    const symbol = checker.getSymbolAtLocation(source)

    if (!symbol) continue

    for (const exported of checker.getExportsOfModule(symbol)) {
      if (!/^(Map|Marker|Route)\w*Props$/.test(exported.name)) continue

      const component = exported.name.replace(/Props$/, '')
      const type = checker.getDeclaredTypeOfSymbol(exported)
      const members = type.isUnion() ? type.types : [type]
      const defaults = defaultsOf(source, component)
      const props = new Map<string, Prop>()
      let html = false

      for (const member of members) {
        for (const property of checker.getPropertiesOfType(member)) {
          const declaration = property.declarations?.[0]

          if (!declaration) continue

          if (declaration.getSourceFile().fileName.includes('node_modules')) {
            html = true
            continue
          }

          if (props.has(property.name)) continue

          const declared = (declaration as ts.PropertySignature).type?.getText()

          props.set(property.name, {
            name: property.name,
            type: (declared ?? checker.typeToString(checker.getTypeOfSymbol(property))).replace(
              /\s+/g,
              ' ',
            ),
            required: members.every((each) => {
              const own = checker.getPropertyOfType(each, property.name)

              return own && !(own.flags & ts.SymbolFlags.Optional)
            }),
            default: defaults[property.name],
            description: ts.displayPartsToString(property.getDocumentationComment(checker)),
          })
        }
      }

      api[component] = { file: basename(file), html, props: [...props.values()] }
    }
  }

  return `${JSON.stringify(api, null, 2)}\n`
}

if (import.meta.main) writeFileSync('src/generated/api.json', generateApi())
