import type { SoilNode } from './data'

// still empty, the field map story fills this in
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
