import type { PageTreeNode } from '../api/pages'
import type { Page, PageTreeItem } from '../types'
import type { Block } from '../types'

export function apiTreeToSidebar(tree: PageTreeNode[]): PageTreeItem[] {
  return tree.map((n) => ({
    id: n.id,
    title: n.title,
    icon: n.icon ?? undefined,
    children: n.children.length ? apiTreeToSidebar(n.children) : undefined,
  }))
}

export function findTreePath(
  tree: PageTreeNode[],
  targetId: string,
  path: string[] = [],
): string[] | null {
  for (const node of tree) {
    const next = [...path, node.title]
    if (node.id === targetId) return next
    const found = findTreePath(node.children, targetId, next)
    if (found) return found
  }
  return null
}

export function firstPageId(tree: PageTreeNode[]): string | null {
  if (tree.length === 0) return null
  return tree[0].id
}

export function recordToViewPage(record: {
  id: string
  title: string
  icon: string | null
  cover: string | null
  coverType: string | null
  blocks: unknown
}): Page {
  const blocks = Array.isArray(record.blocks) ? (record.blocks as Block[]) : []
  return {
    id: record.id,
    title: record.title,
    icon: record.icon ?? undefined,
    cover: record.cover ?? undefined,
    coverType:
      record.coverType === 'gradient' || record.coverType === 'image'
        ? record.coverType
        : undefined,
    blocks,
  }
}