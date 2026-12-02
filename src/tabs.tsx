import { useState } from 'react'
import { ago, nodeStatus, statusText, type SoilNode } from './nodes'
import type { Unit } from './layout'

// empty versions of the three tabs, real readings get wired in by the next tasks
const dash = '—'

export function Overview({ node, unit }: { node: SoilNode; unit: Unit }) {
  const [period, setPeriod] = useState<24 | 168>(168)
  const status = nodeStatus(node)
  const cards = [
    ['Soil moisture', '%', '%'],
    ['Soil temperature', `°${unit}`, `°${unit}`],
    ['Conductivity', 'EC', 'µS/cm'],
    ['pH', 'H⁺', ''],
  ]

  return (
    <>
      <div className="pagehead">
        <div className="overviewheading">
          <h1>{node.name}</h1>
          <span className={status === 'online' ? 'badge' : 'badge warn'}>
            ● {status === 'check' ? 'check sensor' : status}
          </span>
          <p className="subline">
            depth {node.depth_cm} cm · {node.gateway_id} · measured {ago(node.minutes_ago)}
          </p>
        </div>
        <div className="headtools">
          <button className="primary">Export CSV</button>
        </div>
      </div>

      <div className="cards">
        {cards.map(([label, tag, small]) => (
          <article className="card" key={label}>
            <div className="metriclabel">
              {label}
              <span>{tag}</span>
            </div>
            <div className="metricvalue">
              {dash}
              <small>{small}</small>
            </div>
            <div className="metricnote" />
          </article>
        ))}
      </div>

      <div className="overviewgrid">
        <section className="panel">
          <div className="panelhead">
            <h2>History</h2>
            <div className="seg" role="group" aria-label="History period">
              <button aria-pressed={period === 24} onClick={() => setPeriod(24)}>24h</button>
              <button aria-pressed={period === 168} onClick={() => setPeriod(168)}>7d</button>
            </div>
          </div>
          <div className="panelbody">
            <div className="charttools">
              <div className="legend">
                <span><i className="linekey" />Moisture (%)</span>
                <span><i className="linekey temp" />Temperature (°{unit})</span>
              </div>
            </div>
            <div className="chartwrap" />
          </div>
        </section>

        <div className="stack">
          <section className="panel">
            <div className="ph">
              <h3>Nutrients</h3>
              <div className="sp" />
              <small>mg/kg</small>
            </div>
            <div className="pb">
              <div className="npk">
                {['N', 'P', 'K'].map((k) => (
                  <div key={k}>
                    <b>{dash}</b>
                    <small>{k}</small>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panelhead">
              <h2>Sensor status</h2>
            </div>
            <div className="panelbody">
              <div className="statusrow">
                <span>Latest sample</span>
                <strong className={status === 'online' ? 'good' : 'warning'}>{statusText[status]}</strong>
              </div>
              <div className="statusrow">
                <span>Measured</span>
                <strong>{ago(node.minutes_ago)}</strong>
              </div>
              <div className="statusrow">
                <span>Battery</span>
                <strong>{dash}</strong>
              </div>
            </div>
          </section>

          <section className="panel forecast">
            <div className="panelhead">
              <h2>Predictions (AI based)</h2>
            </div>
            <div className="panelbody">
              <p className="forecastwhen">Next 24h</p>
              <div className="forecastvalues">
                <div>
                  <span>Soil moisture</span>
                  <strong>{dash}<span> %</span></strong>
                </div>
                <div>
                  <span>Soil temperature</span>
                  <strong>{dash}<span> °{unit}</span></strong>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

export function FieldMap({ node }: { node: SoilNode }) {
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
          <p className="small">{node.location_label} · {node.depth_cm} cm deep</p>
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
