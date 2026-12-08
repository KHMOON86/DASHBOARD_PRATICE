export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bullet'
  | 'numbered'
  | 'todo'
  | 'toggle'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'code'

export interface Block {
  id: string
  type: BlockType
  text?: string
  checked?: boolean
  icon?: string
  children?: Block[]
}

export interface Page {
  id: string
  title: string
  icon?: string
  cover?: string
  coverType?: 'gradient' | 'image'
  blocks: Block[]
}

export interface PageTreeItem {
  id: string
  title: string
  icon?: string
  children?: PageTreeItem[]
}