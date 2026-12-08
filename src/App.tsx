import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthScreen } from './components/AuthScreen'
import { PageView } from './components/PageView'
import { Sidebar } from './components/Sidebar'
import { useAuth } from './context/AuthContext'
import * as pagesApi from './api/pages'
import type { PageTreeNode } from './api/pages'
import { apiTreeToSidebar, findTreePath, firstPageId, recordToViewPage } from './lib/pageTree'
import type { Block, Page } from './types'
import './App.css'

function AppWorkspace() {
  const { user, logout } = useAuth()
  const [tree, setTree] = useState<PageTreeNode[]>([])
  const [activePageId, setActivePageId] = useState<string | null>(null)
  const [activePage, setActivePage] = useState<Page | null>(null)
  const [pagesLoading, setPagesLoading] = useState(true)
  const [pageLoading, setPageLoading] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [creatingPage, setCreatingPage] = useState(false)

  const workspaceName = user?.displayName?.trim() || user?.email || '워크스페이스'
  const workspaceInitial = workspaceName.charAt(0).toUpperCase()

  const refreshTree = useCallback(async () => {
    const { tree: t } = await pagesApi.listPages()
    setTree(t)
    return t
  }, [])

  useEffect(() => {
    if (!user) return

    let cancelled = false
    ;(async () => {
      setPagesLoading(true)
      setError(null)
      try {
        await pagesApi.ensureWelcomePage()
        const t = await refreshTree()
        if (cancelled) return
        const first = firstPageId(t)
        setActivePageId(first)
      } catch (err) {
        if (!cancelled) {
          const detail = err instanceof Error ? err.message : ''
          setError(detail ? `페이지 목록을 불러오지 못했습니다. (${detail})` : '페이지 목록을 불러오지 못했습니다.')
        }
      } finally {
        if (!cancelled) setPagesLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user?.id, refreshTree])

  useEffect(() => {
    if (!activePageId) {
      setActivePage(null)
      return
    }
    let cancelled = false
    ;(async () => {
      setPageLoading(true)
      try {
        const { page } = await pagesApi.getPage(activePageId)
        if (!cancelled) setActivePage(recordToViewPage(page))
      } catch {
        if (!cancelled) {
          setActivePage(null)
          setError('페이지를 불러오지 못했습니다.')
        }
      } finally {
        if (!cancelled) setPageLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [activePageId])

  const sidebarTree = useMemo(() => apiTreeToSidebar(tree), [tree])
  const breadcrumb = useMemo(() => {
    if (!activePageId) return []
    return findTreePath(tree, activePageId) ?? (activePage ? [activePage.title] : [])
  }, [tree, activePageId, activePage])

  const handleCreatePage = async (parentId?: string | null) => {
    if (creatingPage) return
    try {
      setCreatingPage(true)
      setError(null)
      const { page } = await pagesApi.createPage({
        parentId: parentId ?? null,
        title: '제목 없음',
        icon: '📄',
      })
      await refreshTree()
      setActivePageId(page.id)
    } catch (err) {
      const detail = err instanceof Error ? err.message : ''
      setError(
        detail
          ? `페이지를 만들지 못했습니다. (${detail})`
          : '페이지를 만들지 못했습니다.',
      )
    } finally {
      setCreatingPage(false)
    }
  }

  const handleDeletePage = async () => {
    if (!activePageId || !window.confirm('이 페이지를 삭제할까요? 하위 페이지도 함께 삭제됩니다.')) {
      return
    }
    try {
      setError(null)
      await pagesApi.deletePage(activePageId)
      const t = await refreshTree()
      const next = firstPageId(t)
      setActivePageId(next)
      if (!next) setActivePage(null)
    } catch {
      setError('페이지를 삭제하지 못했습니다.')
    }
  }

  const handleTitleChange = async (title: string) => {
    if (!activePageId || !activePage) return
    const trimmed = title.trim() || '제목 없음'
    try {
      setError(null)
      const { page } = await pagesApi.updatePage(activePageId, { title: trimmed })
      setActivePage(recordToViewPage(page))
      await refreshTree()
    } catch {
      setError('제목을 저장하지 못했습니다.')
    }
  }

  const handleBlocksSave = async (blocks: Block[]) => {
    if (!activePageId) return
    setError(null)
    try {
      await pagesApi.updatePage(activePageId, { blocks })
    } catch {
      setError('본문을 저장하지 못했습니다.')
      throw new Error('save failed')
    }
  }

  if (pagesLoading) {
    return <div className="app-loading">불러오는 중…</div>
  }

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <Sidebar
        workspaceName={workspaceName}
        workspaceInitial={workspaceInitial}
        tree={sidebarTree}
        activePageId={activePageId ?? ''}
        collapsed={sidebarCollapsed}
        onSelectPage={setActivePageId}
        onToggleCollapse={() => setSidebarCollapsed(false)}
        onCreatePage={() => void handleCreatePage(null)}
        onCreateChildPage={(parentId) => void handleCreatePage(parentId)}
        creatingPage={creatingPage}
        onLogout={() => void logout()}
      />
      <div className="main-column">
        {error && (
          <div className="app-banner-error" role="status" onClick={() => setError(null)}>
            {error}
          </div>
        )}
        {!sidebarCollapsed && (
          <button
            type="button"
            className="sidebar-edge-toggle"
            onClick={() => setSidebarCollapsed(true)}
            aria-label="사이드바 닫기"
          />
        )}
        {activePage && !pageLoading ? (
          <PageView
            page={activePage}
            breadcrumb={breadcrumb}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed(false)}
            onTitleChange={handleTitleChange}
            onBlocksSave={handleBlocksSave}
            onDeletePage={handleDeletePage}
          />
        ) : (
          <div className="page-empty-state">
            {pageLoading ? (
              <p>페이지 불러오는 중…</p>
            ) : (
              <>
                <p>아직 페이지가 없습니다.</p>
                <button type="button" className="btn-share" onClick={() => void handleCreatePage(null)}>
                  새 페이지 만들기
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AppRoot() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="app-loading">불러오는 중…</div>
  }

  if (!user) {
    return <AuthScreen />
  }

  return <AppWorkspace />
}

export default function App() {
  return <AppRoot />
}