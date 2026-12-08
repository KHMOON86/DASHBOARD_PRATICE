import type { Block, BlockType } from '../types'

export function newBlockId(): string {
  return crypto.randomUUID()
}

export function createBlock(type: BlockType = 'paragraph', text = ''): Block {
  const base: Block = { id: newBlockId(), type, text }
  if (type === 'todo') base.checked = false
  if (type === 'callout') base.icon = '💡'
  if (type === 'divider') delete base.text
  return base
}

export function updateBlockInList(blocks: Block[], id: string, patch: Partial<Block>): Block[] {
  return blocks.map((b) => (b.id === id ? { ...b, ...patch } : b))
}

export function insertBlockAfter(blocks: Block[], afterId: string | null, block: Block): Block[] {
  if (afterId === null) return [...blocks, block]
  const idx = blocks.findIndex((b) => b.id === afterId)
  if (idx === -1) return [...blocks, block]
  const next = [...blocks]
  next.splice(idx + 1, 0, block)
  return next
}

export function removeBlock(blocks: Block[], id: string): Block[] {
  const filtered = blocks.filter((b) => b.id !== id)
  return filtered.length > 0 ? filtered : [createBlock('paragraph', '')]
}

export function changeBlockType(block: Block, type: BlockType): Block {
  const next = createBlock(type, block.text ?? '')
  return { ...next, id: block.id, text: type === 'divider' ? undefined : (block.text ?? '') }
}

export const SLASH_OPTIONS: { type: BlockType; label: string; keywords: string }[] = [
  { type: 'paragraph', label: '텍스트', keywords: 'text paragraph p' },
  { type: 'heading1', label: '제목 1', keywords: 'h1 heading1' },
  { type: 'heading2', label: '제목 2', keywords: 'h2 heading2' },
  { type: 'heading3', label: '제목 3', keywords: 'h3 heading3' },
  { type: 'bullet', label: '글머리 기호', keywords: 'bullet ul' },
  { type: 'numbered', label: '번호 매기기', keywords: 'numbered ol' },
  { type: 'todo', label: '할 일', keywords: 'todo checkbox' },
  { type: 'quote', label: '인용', keywords: 'quote' },
  { type: 'callout', label: '콜아웃', keywords: 'callout' },
  { type: 'code', label: '코드', keywords: 'code' },
  { type: 'divider', label: '구분선', keywords: 'divider hr' },
]

export function matchSlashCommand(query: string): BlockType | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  const hit = SLASH_OPTIONS.find(
    (o) =>
      o.label.toLowerCase().includes(q) ||
      o.type.startsWith(q) ||
      o.keywords.split(' ').some((k) => k.startsWith(q)),
  )
  return hit?.type ?? null
}

export function getNumberedIndex(blocks: Block[], blockId: string): number {
  const idx = blocks.findIndex((b) => b.id === blockId)
  if (idx < 0) return 1
  let n = 1
  for (let i = idx - 1; i >= 0; i--) {
    if (blocks[i].type === 'numbered') n++
    else break
  }
  return n
}