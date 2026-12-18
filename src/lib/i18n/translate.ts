import { createElement, Fragment, type ReactNode } from 'react'

export type Messages = Record<string, string>

export type Translate = (text: string, values?: Record<string, string | number>) => string

export const createTranslate =
  (messages: Messages): Translate =>
  (text, values = {}) =>
    (messages[text] ?? text).replaceAll(/\{(\w+)\}/g, (match, name: string) =>
      String(values[name] ?? match),
    )

export function withNodes(text: string, nodes: Record<string, ReactNode>) {
  return text
    .split(/\{(\w+)\}/)
    .map((part, index) => createElement(Fragment, { key: index }, index % 2 ? nodes[part] : part))
}
