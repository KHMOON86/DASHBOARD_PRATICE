import { useEffect, useState } from 'react'
import type { Block } from '../types'
import type { Page } from '../types'
import { BlockEditor } from './BlockEditor'
import { MSG_COMING_SOON, useToast } from './Toast'
import { IconComment, IconClock, IconDots, IconSidebar, IconStar, IconTrash } from './Icons'
import { useDebouncedCallback } from '../hooks/useDebouncedCallback'

type PageViewProps = {
  page: Page
  breadcrumb: string[]
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
  onTitleChange?: (title: string) => void
  onBlocksSave?: (blocks: Block[]) => Promise<void>
  onDeletePage?: () => void
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function PageView({
  page,
  breadcrumb,
  sidebarCollapsed,
  onToggleSidebar,
  onTitleChange,
  onBlocksSave,
  onDeletePage,
}: PageViewProps) {
  const { notify } = useToast()
  const [titleDraft, setTitleDraft] = useState(page.title)
  const [blocks, setBlocks] = useState<Block[]>(page.blocks)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  useEffect(() => {
    setTitleDraft(page.title)
    setBlocks(page.blocks)
    setSaveStatus('idle')
  }, [page.id])

  useEffect(() => {
    setTitleDraft(page.title)
  }, [page.title])

  const debouncedSave = useDebouncedCallback(async (nextBlocks: Block[]) => {
    if (!onBlocksSave) return
    setSaveStatus('saving')
    try {
      await onBlocksSave(nextBlocks)
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }, 500)

  const commitTitle = () => {
    if (titleDraft.trim() !== page.title.trim() && onTitleChange) {
      onTitleChange(titleDraft)
    }
  }

  const handleBlocksChange = (next: Block[]) => {
    setBlocks(next)
    setSaveStatus('idle')
    debouncedSave(next)
  }

  const saveLabel =
    saveStatus === 'saving'
      ? '저장 중…'
      : saveStatus === 'saved'
        ? '저장됨'
        : saveStatus === 'error'
          ? '저장 실패'
          : ''

  return (
    <main className="page-main">
      <header className="page-topbar">
        <div className="page-topbar-left">
          {sidebarCollapsed && (
            <button type="button" className="icon-btn" onClick={onToggleSidebar} aria-label="사이드바 열기">
              <IconSidebar />
            </button>
          )}
          <nav className="breadcrumb" aria-label="경로">
            {breadcrumb.map((crumb, i) => (
              <span key={`${crumb}-${i}`} className="breadcrumb-part">
                {i > 0 && <span className="breadcrumb-sep">/</span>}
                <button type="button" className="breadcrumb-link">
                  {crumb}
                </button>
              </span>
            ))}
          </nav>
        </div>
        <div className="page-topbar-right">
          {saveLabel && (
            <span className={`topbar-meta topbar-save topbar-save--${saveStatus}`}>{saveLabel}</span>
          )}
          <button
            type="button"
            className="topbar-icon-btn"
            aria-label="업데이트"
            onClick={() => notify(MSG_COMING_SOON)}
          >
            <IconClock />
          </button>
          <button
            type="button"
            className="topbar-icon-btn"
            aria-label="댓글"
            onClick={() => notify(MSG_COMING_SOON)}
          >
            <IconComment />
          </button>
          <button
            type="button"
            className="topbar-icon-btn"
            aria-label="즐겨찾기"
            onClick={() => notify(MSG_COMING_SOON)}
          >
            <IconStar />
          </button>
          {onDeletePage && (
            <button type="button" className="topbar-icon-btn" aria-label="페이지 삭제" onClick={onDeletePage}>
              <IconTrash />
            </button>
          )}
          <button
            type="button"
            className="topbar-icon-btn"
            aria-label="더 보기"
            onClick={() => notify(MSG_COMING_SOON)}
          >
            <IconDots />
          </button>
          <button type="button" className="btn-share" onClick={() => notify(MSG_COMING_SOON)}>
            공유
          </button>
        </div>
      </header>

      <div className="page-scroll">
        {page.cover && (
          <div
            className="page-cover"
            style={{
              background: page.coverType === 'gradient' ? page.cover : `url(${page.cover}) center/cover`,
            }}
          >
            <button type="button" className="cover-action" onClick={() => notify(MSG_COMING_SOON)}>
              커버 변경
            </button>
          </div>
        )}

        <article className="page-doc">
          <div className="page-title-wrap">
            <button
              type="button"
              className="page-icon"
              aria-label="아이콘 변경"
              onClick={() => notify(MSG_COMING_SOON)}
            >
              {page.icon ?? '📄'}
            </button>
            <input
              className="page-title page-title--editable"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  e.currentTarget.blur()
                }
              }}
              aria-label="페이지 제목"
            />
          </div>

          <div className="page-properties">
            <button type="button" className="property-pill" onClick={() => notify(MSG_COMING_SOON)}>
              <span className="property-key">태그</span>
              <span className="property-value">내 페이지</span>
            </button>
          </div>

          <BlockEditor blocks={blocks} onChange={handleBlocksChange} />
        </article>
      </div>
    </main>
  )
}