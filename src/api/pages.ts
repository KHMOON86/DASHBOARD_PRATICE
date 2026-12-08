import type { Database, Json } from '../types/database'
import { supabase } from '../lib/supabase'
import type { Block } from '../types'

export type PageRecord = {
  id: string
  userId: string
  parentId: string | null
  title: string
  icon: string | null
  cover: string | null
  coverType: string | null
  blocks: Block[]
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type PageTreeNode = {
  id: string
  title: string
  icon?: string | null
  parentId: string | null
  sortOrder: number
  children: PageTreeNode[]
}

type PageRow = Database['public']['Tables']['pages']['Row']
type PageUpdate = Database['public']['Tables']['pages']['Update']

function blocksToJson(blocks: Block[]): NonNullable<Json> {
  return blocks as unknown as NonNullable<Json>
}

function jsonToBlocks(value: Json): Block[] {
  return (Array.isArray(value) ? value : []) as unknown as Block[]
}

const welcomeBlocks: Block[] = [
  {
    id: 'b1',
    type: 'callout',
    icon: '💡',
    text: '워크스페이스에 오신 것을 환영합니다. 사이드바에서 페이지를 만들고 관리해 보세요.',
  },
  { id: 'b2', type: 'heading2', text: '시작하기' },
  {
    id: 'b3',
    type: 'paragraph',
    text: '왼쪽에서 새 페이지를 추가하고, 각 페이지의 제목과 블록 내용이 자동으로 저장됩니다.',
  },
]

export class PagesError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    throw new PagesError('NOT_AUTHENTICATED', '로그인이 필요합니다.')
  }
  return data.user.id
}

function toRecord(row: PageRow): PageRecord {
  return {
    id: row.id,
    userId: row.user_id,
    parentId: row.parent_id,
    title: row.title,
    icon: row.icon,
    cover: row.cover,
    coverType: row.cover_type,
    blocks: jsonToBlocks(row.blocks),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function buildTree(pages: PageRecord[]): PageTreeNode[] {
  const byParent = new Map<string | null, PageRecord[]>()
  for (const p of pages) {
    const key = p.parentId
    const list = byParent.get(key) ?? []
    list.push(p)
    byParent.set(key, list)
  }

  const sort = (items: PageRecord[]) =>
    [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))

  const walk = (parentId: string | null): PageTreeNode[] => {
    const children = sort(byParent.get(parentId) ?? [])
    return children.map((p) => ({
      id: p.id,
      title: p.title,
      icon: p.icon,
      parentId: p.parentId,
      sortOrder: p.sortOrder,
      children: walk(p.id),
    }))
  }

  return walk(null)
}

async function assertParentOwned(userId: string, parentId: string | null | undefined) {
  if (!parentId) return
  const { data, error } = await supabase
    .from('pages')
    .select('id')
    .eq('id', parentId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new PagesError('DB_ERROR', error.message)
  if (!data) throw new PagesError('INVALID_PARENT', '상위 페이지를 찾을 수 없습니다.')
}

/** DB 트리거가 실패했거나 기존 계정에 페이지가 없을 때 웰컴 페이지 1건 생성 */
export async function ensureWelcomePage(): Promise<void> {
  const userId = await requireUserId()
  const { count, error: countError } = await supabase
    .from('pages')
    .select('*', { count: 'exact', head: true })

  if (countError) throw new PagesError('DB_ERROR', countError.message)
  if ((count ?? 0) > 0) return

  const { error } = await supabase.from('pages').insert({
    user_id: userId,
    title: '시작하기',
    icon: '👋',
    cover_type: 'gradient',
    cover: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    blocks: blocksToJson(welcomeBlocks),
  })

  if (error) throw new PagesError('DB_ERROR', error.message)
}

export async function listPages() {
  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('title', { ascending: true })

  if (error) throw new PagesError('DB_ERROR', error.message)

  const pages = (data ?? []).map(toRecord)
  return { pages, tree: buildTree(pages) }
}

export async function getPage(id: string) {
  const { data, error } = await supabase.from('pages').select('*').eq('id', id).maybeSingle()
  if (error) throw new PagesError('DB_ERROR', error.message)
  if (!data) throw new PagesError('NOT_FOUND', '페이지를 찾을 수 없습니다.')
  return { page: toRecord(data) }
}

export async function createPage(input: {
  title?: string
  parentId?: string | null
  icon?: string | null
  blocks?: Block[]
}) {
  const userId = await requireUserId()
  const parentId = input.parentId ?? null
  await assertParentOwned(userId, parentId)

  let sortOrder = 0
  if (parentId) {
    const { count, error } = await supabase
      .from('pages')
      .select('*', { count: 'exact', head: true })
      .eq('parent_id', parentId)
    if (error) throw new PagesError('DB_ERROR', error.message)
    sortOrder = count ?? 0
  }

  const { data, error } = await supabase
    .from('pages')
    .insert({
      user_id: userId,
      title: input.title?.trim() || '제목 없음',
      parent_id: parentId,
      icon: input.icon ?? null,
      blocks: blocksToJson(input.blocks ?? []),
      sort_order: sortOrder,
    })
    .select('*')
    .single()

  if (error) throw new PagesError('DB_ERROR', error.message)
  return { page: toRecord(data) }
}

export async function updatePage(
  id: string,
  input: Partial<{
    title: string
    parentId: string | null
    icon: string | null
    cover: string | null
    coverType: 'gradient' | 'image' | null
    blocks: Block[]
    sortOrder: number
  }>,
) {
  const userId = await requireUserId()

  const { data: existing, error: fetchError } = await supabase
    .from('pages')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()

  if (fetchError) throw new PagesError('DB_ERROR', fetchError.message)
  if (!existing) throw new PagesError('NOT_FOUND', '페이지를 찾을 수 없습니다.')

  if (input.parentId !== undefined) {
    if (input.parentId === id) {
      throw new PagesError('INVALID_PARENT', '페이지를 자신의 하위로 둘 수 없습니다.')
    }
    await assertParentOwned(userId, input.parentId)
  }

  const patch: PageUpdate = {}
  if (input.title !== undefined) patch.title = input.title.trim() || '제목 없음'
  if (input.parentId !== undefined) patch.parent_id = input.parentId
  if (input.icon !== undefined) patch.icon = input.icon
  if (input.cover !== undefined) patch.cover = input.cover
  if (input.coverType !== undefined) patch.cover_type = input.coverType
  if (input.blocks !== undefined) patch.blocks = blocksToJson(input.blocks)
  if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder

  const { data, error } = await supabase.from('pages').update(patch).eq('id', id).select('*').single()

  if (error) throw new PagesError('DB_ERROR', error.message)
  return { page: toRecord(data) }
}

export async function deletePage(id: string) {
  const userId = await requireUserId()

  const { data: existing, error: fetchError } = await supabase
    .from('pages')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()

  if (fetchError) throw new PagesError('DB_ERROR', fetchError.message)
  if (!existing) return { ok: false as const }

  const { error } = await supabase.from('pages').delete().eq('id', id)
  if (error) throw new PagesError('DB_ERROR', error.message)
  return { ok: true as const }
}