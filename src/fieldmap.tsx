import type { SoilNode } from './data'

// still empty, the field map story fills this in
export function FieldMap({ node }: { node: SoilNode }) {
  const place = [node.location_label, node.depth_cm != null && `${node.depth_cm} cm deep`]
  return (
    <section className="panel fieldpanel">
      <div className="panelhead">
        <h2>Field view</h2>
        <span className="small">{node.name} · {place.filter(Boolean).join(' · ')}</span>
      </div>
      <div className="fieldmap">
        <div className="mapblank" role="status">Field map coming soon</div>
      </div>
    </section>
  )
}
