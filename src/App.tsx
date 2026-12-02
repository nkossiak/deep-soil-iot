import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { SignIn, useSession } from './auth'
import { Rail, Sidebar, TopBar, type Page, type Unit } from './layout'
import { sampleNodes } from './nodes'
import { FieldMap, Overview, Troubleshooting } from './tabs'

export default function App() {
  const session = useSession()
  if (session === undefined) return null
  if (!session) return <SignIn />
  return <Dashboard user={session.user} />
}

function Dashboard({ user }: { user: User }) {
  const [page, setPage] = useState<Page>('overview')
  const [nodeId, setNodeId] = useState(sampleNodes[0].id)
  const [unit, setUnit] = useState<Unit>('C')
  const node = sampleNodes.find((n) => n.id === nodeId) ?? sampleNodes[0]

  return (
    <div className="app">
      <Rail page={page} onPage={setPage} />
      <Sidebar nodes={sampleNodes} selected={node.id} onSelect={setNodeId} />
      <div className="main">
        <TopBar node={node} unit={unit} onUnit={setUnit} user={user} />
        <main id="main">
          <section id="overview" role="tabpanel" aria-labelledby="tab-overview" hidden={page !== 'overview'}>
            <Overview node={node} unit={unit} />
          </section>
          <section id="map" role="tabpanel" aria-labelledby="tab-map" hidden={page !== 'map'}>
            <FieldMap node={node} />
          </section>
          <section id="troubleshoot" role="tabpanel" aria-labelledby="tab-troubleshoot" hidden={page !== 'troubleshoot'}>
            <Troubleshooting />
          </section>
        </main>
      </div>
    </div>
  )
}
