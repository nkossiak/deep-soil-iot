import { useState } from 'react'
import { downloadCsv, RAW_LIMIT, useRawReadings, type SoilNode } from './data'

// the table only draws this many rows, the csv gets all of them
const SHOWN = 100
const dash = '—'

const utc = (iso: string) => new Date(iso).toISOString().replace('T', ' ').slice(0, 19)
const cell = (v: number | null, digits?: number) => (v == null ? dash : digits == null ? v : v.toFixed(digits))

type Props = { node: SoilNode; nodes: SoilNode[]; active: boolean }

export function Troubleshooting({ node, nodes, active }: Props) {
  const [scope, setScope] = useState<'selected' | 'all'>('selected')
  const [search, setSearch] = useState('')
  const raw = useRawReadings(scope === 'all' ? null : node.id, active)

  const gateway = (id: string) => nodes.find((n) => n.id === id)?.gateway_id ?? dash
  const query = search.trim().toLowerCase()
  const rows = (raw?.rows ?? []).filter(
    (r) => !query || r.node_id.toLowerCase().includes(query) || utc(r.measured_at).includes(query),
  )

  let empty = ''
  if (raw?.error) empty = `Couldn't load readings: ${raw.error}`
  else if (!raw) empty = 'Loading readings…'
  else if (!rows.length) empty = 'No readings match. Try a node ID or a date like 2026-11-08.'

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Troubleshooting</h1>
          <p className="subline">Inspect sensor records and export readings for review.</p>
        </div>
      </div>

      <div className="rawtools">
        <label className="field">
          Sensor
          <select value={scope} onChange={(e) => setScope(e.target.value as 'selected' | 'all')}>
            <option value="selected">Selected sensor ({node.name})</option>
            <option value="all">All sensors</option>
          </select>
        </label>
        <label className="field">
          Find a record
          <input
            type="search"
            placeholder="Node ID or measurement date"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <button
          className="primary"
          disabled={!rows.length}
          onClick={() => downloadCsv(rows, `readings-${scope === 'all' ? 'all' : node.id}.csv`)}
        >
          Export filtered CSV
        </button>
      </div>

      <section className="panel">
        <div className="rawsummary">
          <span><b>{rows.length}</b> readings</span>
          <span>Measurement time: <b>UTC</b></span>
          <span>Temperature: <b>Celsius as stored</b></span>
          {rows.length > SHOWN && <span>Showing latest {SHOWN}, CSV has all {rows.length}</span>}
          {raw?.rows?.length === RAW_LIMIT && <span>Only the newest {RAW_LIMIT} are loaded</span>}
        </div>
        <div className="tablescroll">
          <table>
            <caption className="sr">Stored readings. Blank values mean no measurement.</caption>
            <thead>
              <tr>
                <th scope="col">Node ID</th>
                <th scope="col">Gateway ID</th>
                <th scope="col">Measured at (UTC)</th>
                <th scope="col">Moisture (%)</th>
                <th scope="col">Temp (°C)</th>
                <th scope="col">EC (µS/cm)</th>
                <th scope="col">pH</th>
                <th scope="col">N (mg/kg)</th>
                <th scope="col">P (mg/kg)</th>
                <th scope="col">K (mg/kg)</th>
              </tr>
            </thead>
            <tbody>
              {empty ? (
                <tr>
                  <td colSpan={10} className="empty">{empty}</td>
                </tr>
              ) : (
                rows.slice(0, SHOWN).map((r) => (
                  <tr key={r.node_id + r.measured_at}>
                    <td>{r.node_id}</td>
                    <td>{gateway(r.node_id)}</td>
                    <td>{utc(r.measured_at)}</td>
                    <td>{cell(r.moisture_pct, 1)}</td>
                    <td>{cell(r.temperature_c, 1)}</td>
                    <td>{cell(r.ec_us_cm)}</td>
                    <td>{cell(r.ph)}</td>
                    <td>{cell(r.n_mg_kg)}</td>
                    <td>{cell(r.p_mg_kg)}</td>
                    <td>{cell(r.k_mg_kg)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      <p className="notice">— means no value, not zero. The CSV leaves those cells blank and keeps Celsius.</p>
    </>
  )
}
