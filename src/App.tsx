import { useEffect, useState } from 'react'
import { modules } from './modules/registry'

const STORAGE_KEY = 'active-module'

function idFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  return modules.some((m) => m.id === id) ? id : null
}

function initialId() {
  const fromHash = idFromHash()
  if (fromHash) return fromHash
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && modules.some((m) => m.id === stored)) return stored
  } catch {
    // Storage unavailable: fall through to the first module.
  }
  return modules[0].id
}

export default function App() {
  const [activeId, setActiveId] = useState(initialId)

  useEffect(() => {
    const onHash = () => {
      const id = idFromHash()
      if (id) setActiveId(id)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (idFromHash() !== activeId) window.history.replaceState(null, '', `#/${activeId}`)
    try {
      localStorage.setItem(STORAGE_KEY, activeId)
    } catch {
      // Not persisted; harmless.
    }
  }, [activeId])

  // On a phone the tab row scrolls sideways; keep the selected tab in view.
  useEffect(() => {
    document
      .querySelector('.tabs [aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeId])

  const active = modules.find((m) => m.id === activeId) ?? modules[0]

  return (
    <div className="app">
      <header>
        <h1>Doomsday Trainer</h1>
        <nav aria-label="Training modules">
          <div className="tabs">
            {modules.map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-current={m.id === active.id ? 'page' : undefined}
                onClick={(e) => {
                  e.currentTarget.blur()
                  setActiveId(m.id)
                }}
              >
                {i + 1}. {m.title}
              </button>
            ))}
          </div>
        </nav>
      </header>
      <main>
        <p className="description">{active.description}</p>
        <active.Component key={active.id} />
      </main>
    </div>
  )
}
