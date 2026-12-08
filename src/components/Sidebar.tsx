import { useState } from 'react'
import { MSG_COMING_SOON, useToast } from './Toast'
import type { PageTreeItem } from '../types'
import {
  IconChevronRight,
  IconDots,
  IconHome,
  IconInbox,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTrash,
} from './Icons'

type SidebarProps = {
  workspaceName: string
  workspaceInitial: string
  tree: PageTreeItem[]
  activePageId: string
  collapsed: boolean
  onSelectPage: (id: string) => void
  onToggleCollapse: () => void
  onCreatePage: () => void
  onCreateChildPage: (parentId: string) => void
  onLogout: () => void
  creatingPage?: boolean
}

function PageTreeNode({
  item,
  depth,
  activePageId,
  expanded,
  onToggleExpand,
  onSelectPage,
  onCreateChildPage,
}: {
  item: PageTreeItem
  depth: number
  activePageId: string
  expanded: Record<string, boolean>
  onToggleExpand: (id: string) => void
  onSelectPage: (id: string) => void
  onCreateChildPage: (parentId: string) => void
}) {
  const hasChildren = Boolean(item.children?.length)
  const isOpen = expanded[item.id] ?? true
  const isActive = activePageId === item.id

  return (
    <>
      <div
        className={`sidebar-page ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: 8 + depth * 12 }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="sidebar-expand"
            aria-label={isOpen ? '접기' : '펼치기'}
            onClick={(e) => {
              e.stopPropagation()
              onToggleExpand(item.id)
            }}
          >
            <IconChevronRight className={`expand-chevron ${isOpen ? 'open' : ''}`} />
          </button>
        ) : (
          <span className="sidebar-expand sidebar-expand--spacer" />
        )}
        <button type="button" className="sidebar-page-btn" onClick={() => onSelectPage(item.id)}>
          <span className="sidebar-page-icon">{item.icon ?? '📄'}</span>
          <span className="sidebar-page-title">{item.title}</span>
        </button>
        <button
          type="button"
          className="sidebar-row-action"
          aria-label="하위 페이지 추가"
          onClick={(e) => {
            e.stopPropagation()
            onCreateChildPage(item.id)
          }}
        >
          <IconPlus size={14} />
        </button>
      </div>
      {hasChildren &&
        isOpen &&
        item.children!.map((child) => (
          <PageTreeNode
            key={child.id}
            item={child}
            depth={depth + 1}
            activePageId={activePageId}
            expanded={expanded}
            onToggleExpand={onToggleExpand}
            onSelectPage={onSelectPage}
            onCreateChildPage={onCreateChildPage}
          />
        ))}
    </>
  )
}

export function Sidebar({
  workspaceName,
  workspaceInitial,
  tree,
  activePageId,
  collapsed,
  onSelectPage,
  onToggleCollapse,
  onCreatePage,
  onCreateChildPage,
  onLogout,
  creatingPage = false,
}: SidebarProps) {
  const { notify } = useToast()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const goHome = () => {
    const first = tree[0]
    if (first) onSelectPage(first.id)
    else notify('아직 페이지가 없습니다. 새 페이지를 만들어 보세요.')
  }

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  if (collapsed) {
    return (
      <aside className="sidebar sidebar--collapsed" aria-label="사이드바">
        <button type="button" className="sidebar-icon-btn" onClick={onToggleCollapse} aria-label="사이드바 열기">
          <span className="ws-mini">{workspaceInitial}</span>
        </button>
      </aside>
    )
  }

  return (
    <aside className="sidebar" aria-label="사이드바">
      <header className="sidebar-header">
        <button type="button" className="workspace-switcher" onClick={() => notify(MSG_COMING_SOON)}>
          <span className="ws-avatar">{workspaceInitial}</span>
          <span className="ws-name">{workspaceName}</span>
          <IconChevronRight className="ws-chevron" size={10} />
        </button>
        <div className="sidebar-header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="새 페이지"
            disabled={creatingPage}
            onClick={onCreatePage}
          >
            <IconPlus />
          </button>
          <button type="button" className="icon-btn" aria-label="메뉴" onClick={() => notify(MSG_COMING_SOON)}>
            <IconDots />
          </button>
        </div>
      </header>

      <div className="sidebar-scroll">
        <button type="button" className="sidebar-search" onClick={() => notify(MSG_COMING_SOON)}>
          <IconSearch />
          <span>검색</span>
          <kbd className="sidebar-kbd">Ctrl K</kbd>
        </button>

        <nav className="sidebar-section">
          <button type="button" className="sidebar-link" onClick={goHome}>
            <IconHome />
            <span>홈</span>
          </button>
          <button type="button" className="sidebar-link" onClick={() => notify(MSG_COMING_SOON)}>
            <IconInbox />
            <span>수신함</span>
          </button>
        </nav>

        <div className="sidebar-section-label">
          <span>개인 페이지</span>
          <button
            type="button"
            className="icon-btn icon-btn--ghost"
            aria-label="페이지 추가"
            disabled={creatingPage}
            onClick={onCreatePage}
          >
            <IconPlus size={14} />
          </button>
        </div>

        <div className="sidebar-pages">
          {tree.map((item) => (
            <PageTreeNode
              key={item.id}
              item={item}
              depth={0}
              activePageId={activePageId}
              expanded={expanded}
              onToggleExpand={toggleExpand}
              onSelectPage={onSelectPage}
              onCreateChildPage={onCreateChildPage}
            />
          ))}
          <button type="button" className="sidebar-new-page" disabled={creatingPage} onClick={onCreatePage}>
            <IconPlus size={14} />
            <span>{creatingPage ? '만드는 중…' : '새 페이지'}</span>
          </button>
        </div>
      </div>

      <footer className="sidebar-footer">
        <button type="button" className="sidebar-link sidebar-link--muted" onClick={() => notify(MSG_COMING_SOON)}>
          <IconTrash />
          <span>휴지통</span>
        </button>
        <button type="button" className="sidebar-link sidebar-link--muted" onClick={() => notify(MSG_COMING_SOON)}>
          <IconSettings />
          <span>설정 및 멤버</span>
        </button>
        <button type="button" className="sidebar-link sidebar-link--muted" onClick={onLogout}>
          <span>로그아웃</span>
        </button>
      </footer>
    </aside>
  )
}