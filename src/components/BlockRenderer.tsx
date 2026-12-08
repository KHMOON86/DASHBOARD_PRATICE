import { useState } from 'react'
import type { Block } from '../types'
import { IconChevronRight } from './Icons'

function BlockRow({ block }: { block: Block }) {
  const [toggleOpen, setToggleOpen] = useState(true)

  switch (block.type) {
    case 'divider':
      return <hr className="block-divider" />
    case 'heading1':
      return <h1 className="block-h1">{block.text}</h1>
    case 'heading2':
      return <h2 className="block-h2">{block.text}</h2>
    case 'heading3':
      return <h3 className="block-h3">{block.text}</h3>
    case 'bullet':
      return (
        <div className="block-bullet">
          <span className="bullet-marker" aria-hidden />
          <span>{block.text}</span>
        </div>
      )
    case 'numbered':
      return (
        <div className="block-numbered">
          <span className="numbered-marker">1.</span>
          <span>{block.text}</span>
        </div>
      )
    case 'todo':
      return (
        <label className="block-todo">
          <input type="checkbox" checked={block.checked} readOnly tabIndex={-1} />
          <span className={block.checked ? 'todo-done' : undefined}>{block.text}</span>
        </label>
      )
    case 'quote':
      return <blockquote className="block-quote">{block.text}</blockquote>
    case 'callout':
      return (
        <div className="block-callout">
          <span className="callout-icon">{block.icon ?? '💡'}</span>
          <div>{block.text}</div>
        </div>
      )
    case 'code':
      return (
        <pre className="block-code">
          <code>{block.text}</code>
        </pre>
      )
    case 'toggle':
      return (
        <div className="block-toggle">
          <button
            type="button"
            className="toggle-trigger"
            onClick={() => setToggleOpen((o) => !o)}
            aria-expanded={toggleOpen}
          >
            <IconChevronRight className={`toggle-chevron ${toggleOpen ? 'open' : ''}`} />
            <span>{block.text}</span>
          </button>
          {toggleOpen && block.children && (
            <div className="toggle-children">
              {block.children.map((child) => (
                <BlockRow key={child.id} block={child} />
              ))}
            </div>
          )}
        </div>
      )
    case 'paragraph':
    default:
      return <p className="block-paragraph">{block.text}</p>
  }
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="block-list">
      {blocks.map((block) => (
        <div key={block.id} className="block-row group">
          <span className="block-gutter">
            <button type="button" className="block-add" aria-label="블록 추가">
              +
            </button>
          </span>
          <div className="block-content">
            <BlockRow block={block} />
          </div>
        </div>
      ))}
      <div className="block-row group block-row--phantom">
        <span className="block-gutter" />
        <div className="block-content">
          <p className="block-placeholder">글을 쓰거나 '/'를 입력해 보세요.</p>
        </div>
      </div>
    </div>
  )
}