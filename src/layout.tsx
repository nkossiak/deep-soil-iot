import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { initials } from './auth'
import { nodeStatus, statusText, type SoilNode } from './data'
import { supabase } from './supabase'

export type Page = 'overview' | 'map' | 'troubleshoot'
export type Unit = 'C' | 'F'

const pages: { id: Page; label: string; icon: ReactNode }[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'map',
    label: 'Field map',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M3 17l5-6 4 3 6-8 3 3" />
      </svg>
    ),
  },
  {
    id: 'troubleshoot',
    label: 'Troubleshooting',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <ellipse cx="12" cy="6" rx="8" ry="3" />
        <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </svg>
    ),
  },
]

export function Rail({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  // arrow keys hop between tabs like in the mockup
  function onKey(e: KeyboardEvent, i: number) {
    const moves: Record<string, number> = {
      ArrowDown: i + 1,
      ArrowRight: i + 1,
      ArrowUp: i - 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: pages.length - 1,
    }
    if (!(e.key in moves)) return
    e.preventDefault()
    const next = pages[(moves[e.key] + pages.length) % pages.length].id
    onPage(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <nav className="rail" role="tablist" aria-label="Main pages" aria-orientation="vertical">
      <img className="lg" src="/logo.svg" alt="" />
      {pages.map((p, i) => (
        <button
          key={p.id}
          id={`tab-${p.id}`}
          className="ic"
          role="tab"
          title={p.label}
          aria-label={p.label}
          aria-controls={p.id}
          aria-selected={page === p.id}
          tabIndex={page === p.id ? 0 : -1}
          onClick={() => onPage(p.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {p.icon}
        </button>
      ))}
      <div className="sp" />
      <span className="rail-label">SDS</span>
    </nav>
  )
}

const dotClass = { online: '', delayed: 'warn', check: 'old', none: 'old' }

type SidebarProps = { nodes: SoilNode[]; selected?: string; onSelect: (id: string) => void }

export function Sidebar({ nodes, selected, onSelect }: SidebarProps) {
  return (
    <aside className="side">
      <div className="ttl">Deep Soil Monitor</div>
      <section className="sensorsection" aria-label="Select sensor">
        <h2>Nodes</h2>
        <div className="nodes">
          {nodes.map((n) => (
            <button
              key={n.id}
              className="node"
              aria-pressed={n.id === selected}
              aria-label={`${n.name}, ${statusText[nodeStatus(n)]}`}
              onClick={() => onSelect(n.id)}
            >
              <span className={`dot ${dotClass[nodeStatus(n)]}`} aria-hidden="true" />
              {n.name}
              {n.depth_cm != null && <span className="depth">{n.depth_cm} cm</span>}
            </button>
          ))}
        </div>
      </section>
    </aside>
  )
}

type TopBarProps = { node?: SoilNode; unit: Unit; onUnit: (unit: Unit) => void; user: User }

export function TopBar({ node, unit, onUnit, user }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        Team SDS<i>/</i>UI Plant Science Farm
        {node && (
          <>
            <i>/</i>
            <strong>{node.name}</strong>
          </>
        )}
      </div>
      <div className="topright">
        <div className="units" role="group" aria-label="Temperature unit">
          {(['C', 'F'] as const).map((u) => (
            <button key={u} aria-pressed={unit === u} onClick={() => onUnit(u)}>
              °{u}
            </button>
          ))}
        </div>
        <UserMenu user={user} />
      </div>
    </header>
  )
}

function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // clicking anywhere else or hitting escape closes it
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="usermenu" ref={box}>
      <button
        className="av"
        title={user.email}
        aria-label="Account"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {initials(user)}
      </button>
      {open && (
        <div className="menu" role="menu">
          <p className="menuemail">{user.email}</p>
          <button role="menuitem" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
