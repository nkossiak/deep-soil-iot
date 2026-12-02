import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { SignIn, useSession } from './auth'
import { useNodes } from './data'
import { Rail, Sidebar, TopBar, type Page, type Unit } from './layout'
import { Overview } from './overview'
import { FieldMap } from './fieldmap'
import { Troubleshooting } from './troubleshooting'

export default function App() {
  const session = useSession()
  if (session === undefined) return null
  if (!session) return <SignIn />
  return <Dashboard user={session.user} />
}

function Dashboard({ user }: { user: User }) {
  const [page, setPage] = useState<Page>('overview')
  const [nodeId, setNodeId] = useState('')
  const [unit, setUnit] = useState<Unit>('C')
  const { nodes, error } = useNodes()
  const node = nodes?.find((n) => n.id === nodeId) ?? nodes?.[0]

  return (
    <div className="app">
      <Rail page={page} onPage={setPage} />
      <Sidebar nodes={nodes ?? []} selected={node?.id} onSelect={setNodeId} />
      <div className="main">
        <TopBar node={node} unit={unit} onUnit={setUnit} user={user} />
        <main id="main">
          {error && <p className="empty">Couldn't load nodes: {error}</p>}
          {nodes?.length === 0 && <p className="empty">No nodes are shared with this account yet.</p>}
          {node && (
            <>
              <section id="overview" role="tabpanel" aria-labelledby="tab-overview" hidden={page !== 'overview'}>
                <Overview node={node} unit={unit} onInspect={() => setPage('troubleshoot')} />
              </section>
              <section id="map" role="tabpanel" aria-labelledby="tab-map" hidden={page !== 'map'}>
                <FieldMap node={node} />
              </section>
              <section id="troubleshoot" role="tabpanel" aria-labelledby="tab-troubleshoot" hidden={page !== 'troubleshoot'}>
                <Troubleshooting node={node} nodes={nodes ?? []} active={page === 'troubleshoot'} />
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
