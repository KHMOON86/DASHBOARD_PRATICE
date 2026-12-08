import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Block, BlockType } from '../types'
import {
  SLASH_OPTIONS,
  changeBlockType,
  createBlock,
  getNumberedIndex,
  insertBlockAfter,
  removeBlock,
  updateBlockInList,
} from '../lib/blockUtils'
import { IconChevronRight } from './Icons'

type BlockEditorProps = {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
}

type SlashState = { blockId: string; query: string; index: number } | null

function textClassForType(type: BlockType): string {
  switch (type) {
    case 'heading1':
      return 'block-h1 block-editable'
    case 'heading2':
      return 'block-h2 block-editable'
    case 'heading3':
      return 'block-h3 block-editable'
    case 'quote':
      return 'block-quote block-editable'
    case 'code':
      return 'block-code block-editable block-editable--code'
    default:
      return 'block-paragraph block-editable'
  }
}

function filterSlashOptions(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return SLASH_OPTIONS
  return SLASH_OPTIONS.filter(
    (o) =>
      o.label.toLowerCase().includes(q) ||
      o.type.includes(q) ||
      o.keywords.split(' ').some((k) => k.includes(q)),
  )
}

function EditableText({
  block,
  placeholder,
  onTextChange,
  onKeyDown,
}: {
  block: Block
  placeholder: string
  onTextChange: (text: string) => void
  onKeyDown: (e: React.KeyboardEvent, block: Block) => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (document.activeElement === el) return
    const next = block.text ?? ''
    if (el.textContent !== next) el.textContent = next
  }, [block.id, block.type, block.text])

  return (
    <div
      ref={ref}
      role="textbox"
      contentEditable
      suppressContentEditableWarning
      data-block-id={block.id}
      className={textClassForType(block.type)}
      data-placeholder={placeholder}
      onInput={(e) => onTextChange(e.currentTarget.textContent ?? '')}
      onKeyDown={(e) => onKeyDown(e, block)}
    />
  )
}

export function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  const [slash, setSlash] = useState<SlashState>(null)
  const [toggleOpen, setToggleOpen] = useState<Record<string, boolean>>({})
  const focusAfterRef = useRef<string | null>(null)

  useEffect(() => {
    if (!focusAfterRef.current) return
    const id = focusAfterRef.current
    focusAfterRef.current = null
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-block-id="${id}"]`) as HTMLElement | null
      el?.focus()
    })
  }, [blocks])

  const patch = useCallback(
    (next: Block[]) => {
      onChange(next)
    },
    [onChange],
  )

  const updateText = (id: string, text: string) => {
    patch(updateBlockInList(blocks, id, { text }))
  }

  const onTextInput = (block: Block, text: string) => {
    if (text.startsWith('/')) {
      setSlash({ blockId: block.id, query: text.slice(1), index: 0 })
    } else {
      setSlash((s) => (s?.blockId === block.id ? null : s))
    }
    updateText(block.id, text)
  }

  const applySlashType = (blockId: string, type: BlockType) => {
    const block = blocks.find((b) => b.id === blockId)
    if (!block) return
    const changed = changeBlockType(block, type)
    patch(updateBlockInList(blocks, blockId, { ...changed, text: type === 'divider' ? undefined : '' }))
    setSlash(null)
    focusAfterRef.current = blockId
  }

  const addBelow = (afterId: string, type: BlockType = 'paragraph') => {
    const nb = createBlock(type, '')
    patch(insertBlockAfter(blocks, afterId, nb))
    focusAfterRef.current = nb.id
    setSlash(null)
  }

  const addAtEnd = () => {
    const nb = createBlock('paragraph', '')
    patch([...blocks, nb])
    focusAfterRef.current = nb.id
  }

  const removeAt = (id: string) => {
    patch(removeBlock(blocks, id))
    setSlash(null)
  }

  const onEditableKeyDown = (e: React.KeyboardEvent, block: Block) => {
    const text = block.text ?? ''

    if (slash?.blockId === block.id) {
      const options = filterSlashOptions(slash.query)
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSlash((s) => (s ? { ...s, index: Math.min(s.index + 1, Math.max(0, options.length - 1)) } : s))
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSlash((s) => (s ? { ...s, index: Math.max(0, s.index - 1) } : s))
        return
      }
      if (e.key === 'Enter' && options.length > 0) {
        e.preventDefault()
        const pick = options[slash.index] ?? options[0]
        applySlashType(block.id, pick.type)
        return
      }
      if (e.key === 'Escape') {
        setSlash(null)
        return
      }
    }

    if (e.key === 'Enter' && !e.shiftKey && block.type !== 'code') {
      e.preventDefault()
      addBelow(block.id, 'paragraph')
      return
    }

    if (e.key === 'Backspace' && text === '' && block.type !== 'divider') {
      e.preventDefault()
      const idx = blocks.findIndex((b) => b.id === block.id)
      const prev = idx > 0 ? blocks[idx - 1] : null
      removeAt(block.id)
      if (prev) focusAfterRef.current = prev.id
    }
  }

  const renderBlockBody = (block: Block, numberedIndex: number) => {
    switch (block.type) {
      case 'divider':
        return (
          <hr
            className="block-divider"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' || e.key === 'Delete') removeAt(block.id)
              if (e.key === 'Enter') addBelow(block.id)
            }}
          />
        )
      case 'bullet':
        return (
          <div className="block-bullet">
            <span className="bullet-marker" aria-hidden />
            <EditableText
              block={block}
              placeholder="목록 항목"
              onTextChange={(t) => onTextInput(block, t)}
              onKeyDown={onEditableKeyDown}
            />
          </div>
        )
      case 'numbered':
        return (
          <div className="block-numbered">
            <span className="numbered-marker">{numberedIndex}.</span>
            <EditableText
              block={block}
              placeholder="번호 항목"
              onTextChange={(t) => onTextInput(block, t)}
              onKeyDown={onEditableKeyDown}
            />
          </div>
        )
      case 'todo':
        return (
          <label className="block-todo">
            <input
              type="checkbox"
              checked={Boolean(block.checked)}
              onChange={() =>
                patch(updateBlockInList(blocks, block.id, { checked: !block.checked }))
              }
            />
            <EditableText
              block={block}
              placeholder="할 일"
              onTextChange={(t) => onTextInput(block, t)}
              onKeyDown={onEditableKeyDown}
            />
          </label>
        )
      case 'callout':
        return (
          <div className="block-callout">
            <span className="callout-icon">{block.icon ?? '💡'}</span>
            <EditableText
              block={block}
              placeholder="콜아웃 내용"
              onTextChange={(t) => onTextInput(block, t)}
              onKeyDown={onEditableKeyDown}
            />
          </div>
        )
      case 'toggle': {
        const open = toggleOpen[block.id] ?? true
        return (
          <div className="block-toggle">
            <div className="toggle-trigger">
              <button
                type="button"
                className="toggle-chevron-btn"
                onClick={() => setToggleOpen((t) => ({ ...t, [block.id]: !open }))}
                aria-expanded={open}
                aria-label={open ? '접기' : '펼치기'}
              >
                <IconChevronRight className={`toggle-chevron ${open ? 'open' : ''}`} />
              </button>
              <EditableText
                block={block}
                placeholder="토글 제목"
                onTextChange={(t) => onTextInput(block, t)}
                onKeyDown={onEditableKeyDown}
              />
            </div>
            {open && block.children && block.children.length > 0 && (
              <div className="toggle-children read-only-nested">
                {block.children.map((child) => (
                  <div key={child.id} className="block-paragraph nested-preview">
                    {child.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      }
      default:
        return (
          <EditableText
            block={block}
            placeholder={block.type === 'code' ? '코드' : "글을 쓰거나 '/' 를 입력하세요"}
            onTextChange={(t) => onTextInput(block, t)}
            onKeyDown={onEditableKeyDown}
          />
        )
    }
  }

  const displayBlocks = blocks.length > 0 ? blocks : []

  return (
    <div className="block-list">
      {displayBlocks.map((block) => (
        <div key={`${block.id}-${block.type}`} className="block-row group">
          <span className="block-gutter">
            <button
              type="button"
              className="block-add"
              aria-label="아래에 블록 추가"
              onClick={() => addBelow(block.id)}
            >
              +
            </button>
          </span>
          <div className="block-content block-content--editor">
            {renderBlockBody(block, getNumberedIndex(displayBlocks, block.id))}
            {slash?.blockId === block.id && (
              <ul className="slash-menu" role="listbox">
                {filterSlashOptions(slash.query).map((opt, i) => (
                  <li key={opt.type}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === slash.index}
                      className={i === slash.index ? 'active' : undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applySlashType(block.id, opt.type)}
                    >
                      {opt.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
      <div className="block-row group block-row--phantom">
        <span className="block-gutter">
          <button type="button" className="block-add" aria-label="블록 추가" onClick={addAtEnd}>
            +
          </button>
        </span>
        <div className="block-content">
          <button type="button" className="block-placeholder block-placeholder-btn" onClick={addAtEnd}>
            글을 쓰거나 &apos;/&apos;를 입력해 보세요.
          </button>
        </div>
      </div>
    </div>
  )
}