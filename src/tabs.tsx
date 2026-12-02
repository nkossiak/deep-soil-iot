import type { SoilNode } from './data'

// field map and troubleshooting are still empty, their own tasks fill them in

export function FieldMap({ node }: { node: SoilNode }) {
  const place = [node.location_label, node.depth_cm != null && `${node.depth_cm} cm deep`]
  return (
    <>
      <div className="pagehead">
        <h1>Field map</h1>
      </div>
      <div className="maplayout">
        <section className="panel">
          <div className="fieldmap">
            <div className="mapblank" />
          </div>
        </section>
        <aside className="panel mapdetail">
          <p className="eyebrow">Measured conditions</p>
          <h2 className="selectedname">{node.name}</h2>
          <p className="small">{place.filter(Boolean).join(' · ')}</p>
        </aside>
      </div>
    </>
  )
}

const rawColumns = [
  'Node ID', 'Gateway ID', 'Measured at (UTC)', 'Moisture (%)', 'Temp (°C)',
  'EC (µS/cm)', 'pH', 'N (mg/kg)', 'P (mg/kg)', 'K (mg/kg)',
]

export function Troubleshooting() {
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Troubleshooting</h1>
          <p className="subline">Inspect sensor records and export readings for review.</p>
        </div>
      </div>
      <section className="panel">
        <div className="tablescroll">
          <table>
            <thead>
              <tr>{rawColumns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              <tr><td colSpan={rawColumns.length} className="empty">No readings yet.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
