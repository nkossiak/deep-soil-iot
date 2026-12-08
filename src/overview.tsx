import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ago, downloadCsv, nodeStatus, statusText, useHistory, usePrediction, type Reading, type SoilNode } from './data'
import type { Unit } from './layout'
import { FieldMap } from './fieldmap'

const HOUR = 3600_000
const dash = '—'

const toUnit = (c: number, unit: Unit) => (unit === 'F' ? (c * 9) / 5 + 32 : c)
const fixed = (v: number | null | undefined, digits = 1) => (v == null ? dash : v.toFixed(digits))
const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function phNote(ph: number | null) {
  if (ph == null) return 'no reading'
  if (ph < 6.5) return 'acidic'
  if (ph < 7) return 'slightly acidic'
  if (ph === 7) return 'neutral'
  return ph <= 7.5 ? 'slightly alkaline' : 'alkaline'
}

function Change({ now, before }: { now: number | null | undefined; before: number | null | undefined }) {
  if (now == null || before == null) return null
  const diff = now - before
  return (
    <>
      <span className={diff < 0 ? 'down' : 'good'}>
        {diff < 0 ? '▼ ' : '▲ '}
        {Math.abs(diff).toFixed(1)}
      </span>{' '}
      vs 24h
    </>
  )
}

type OverviewProps = { node: SoilNode; unit: Unit }

export function Overview({ node, unit }: OverviewProps) {
  const [hours, setHours] = useState<24 | 168>(168)
  const historyQuery = useHistory(node)
  const forecast = usePrediction(node.id)
  const status = nodeStatus(node)
  const last = node.last
  const history = historyQuery.data ?? []

  // newest reading that's at least a day older than the latest one
  const dayBefore = last && history.filter((r) => Date.parse(r.measured_at) <= Date.parse(last.measured_at) - 24 * HOUR).at(-1)
  const temp = (c: number | null | undefined) => (c == null ? null : toUnit(c, unit))

  const end = last ? Date.parse(last.measured_at) : 0
  const shown = history.filter((r) => Date.parse(r.measured_at) >= end - hours * HOUR)
  // a prediction whose time already passed isn't "next 24h" anymore
  const prediction = forecast.data && Date.parse(forecast.data.predicted_for) > Date.now() ? forecast.data : null

  const meta = [node.depth_cm != null && `depth ${node.depth_cm} cm`, node.gateway_id, `measured ${ago(last?.measured_at)}`]

  return (
    <>
      <div className="pagehead">
        <div className="overviewheading">
          <h1>{node.name}</h1>
          <span className={status === 'online' ? 'badge' : 'badge warn'}>● {statusText[status].toLowerCase()}</span>
          <p className="subline">{meta.filter(Boolean).join(' · ')}</p>
        </div>
        <div className="headtools">
          <button className="primary" disabled={!shown.length} onClick={() => downloadCsv(shown, `${node.id}-readings.csv`)}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="overviewgrid">
        <aside className="readingscolumn" aria-label="Soil readings">
          <div className="cards">
            <article className="card">
              <div className="metriclabel"><span className="metricname"><ReadingIcon kind="moisture" />Soil moisture</span><span>%</span></div>
              <div className="metricvalue">{fixed(last?.moisture_pct)}<small>%</small></div>
              <div className="metricnote"><Change now={last?.moisture_pct} before={dayBefore?.moisture_pct} /></div>
              <PredictionValue value={prediction?.moisture_pct} unit="%" predictedFor={prediction?.predicted_for} error={forecast.error} onRetry={forecast.retry} />
            </article>
            <article className="card">
              <div className="metriclabel"><span className="metricname"><ReadingIcon kind="temperature" />Soil temperature</span><span>°{unit}</span></div>
              <div className="metricvalue">{fixed(temp(last?.temperature_c))}<small>°{unit}</small></div>
              <div className="metricnote"><Change now={temp(last?.temperature_c)} before={temp(dayBefore?.temperature_c)} /></div>
              <PredictionValue value={temp(prediction?.temperature_c)} unit={`°${unit}`} predictedFor={prediction?.predicted_for} error={forecast.error} onRetry={forecast.retry} />
            </article>
            <article className="card">
              <div className="metriclabel"><span className="metricname"><ReadingIcon kind="conductivity" />Conductivity</span><span>EC</span></div>
              <div className="metricvalue">{fixed(last?.ec_us_cm, 0)}<small>µS/cm</small></div>
              <div className="metricnote">{last?.ec_us_cm != null && 'sensor reading'}</div>
            </article>
            <article className="card">
              <div className="metriclabel"><span className="metricname"><ReadingIcon kind="ph" />pH</span><span>H⁺</span></div>
              <div className="metricvalue">{fixed(last?.ph)}</div>
              <div className="metricnote">{last && phNote(last.ph)}</div>
            </article>
          </div>
          <section className="panel">
            <div className="ph">
              <h3>Nutrients</h3>
              <div className="sp" />
              <small>mg/kg</small>
            </div>
            <div className="pb">
              <div className="npk">
                {(
                  [
                    ['N', last?.n_mg_kg],
                    ['P', last?.p_mg_kg],
                    ['K', last?.k_mg_kg],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <b>{v ?? dash}</b>
                    <small>{k}</small>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </aside>
        <FieldMap node={node} />
          <section className="panel historypanel">
            <div className="panelhead">
              <h2>History</h2>
              <div className="seg" role="group" aria-label="History period">
                <button aria-pressed={hours === 24} onClick={() => setHours(24)}>24h</button>
                <button aria-pressed={hours === 168} onClick={() => setHours(168)}>7d</button>
              </div>
            </div>
            <div className="panelbody">
              <div className="charttools">
                <div className="legend">
                  <span><i className="linekey" />Moisture (%)</span>
                  <span><i className="linekey temp" />Temperature (°{unit})</span>
                  {historyQuery.error && <Retry text="Couldn't load history" onRetry={historyQuery.retry} />}
                </div>
              </div>
              <HistoryChart rows={shown} start={end - hours * HOUR} end={end} hours={hours} unit={unit} ready={historyQuery.data !== undefined} />
            </div>
          </section>
      </div>
    </>
  )
}

function ReadingIcon({ kind }: { kind: 'moisture' | 'temperature' | 'conductivity' | 'ph' }) {
  const paths = {
    moisture: <path d="M12 3C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-12Z" />,
    temperature: <><path d="M9 14.5V5a3 3 0 0 1 6 0v9.5a5 5 0 1 1-6 0Z" /><path d="M12 8v10m-1 0h2" /></>,
    conductivity: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
    ph: <><path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8" /><path d="M10 18h.01m4-1h.01" /></>,
  }
  return <svg className="readingicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}

function PredictionValue({ value, unit, predictedFor, error, onRetry }: {
  value: number | null | undefined; unit: string; predictedFor?: string; error?: string; onRetry: () => void
}) {
  return (
    <div className="metricprediction">
      <div><span>Prediction</span><strong>{fixed(value)} <small>{unit}</small></strong></div>
      {predictedFor && <time dateTime={predictedFor}>{when(predictedFor)}</time>}
      {error && <Retry text="Couldn't load prediction" onRetry={onRetry} />}
    </div>
  )
}

function Retry({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <span className="loaderror">
      {text}
      <button className="textlink" onClick={onRetry}>Retry</button>
    </span>
  )
}

// plot padding: left axis, right axis, top, bottom labels
const L = 36
const R = 40
const T = 20
const B = 26
// a bigger hole than this between samples breaks the line instead of bridging it
const GAP = 3 * HOUR

type Point = { t: number; v: number; i: number }
type ChartProps = { rows: Reading[]; start: number; end: number; hours: number; unit: Unit; ready: boolean }

// splits points into runs wherever the node went quiet for a while
function runs(points: Point[]) {
  const out: Point[][] = []
  points.forEach((p, k) => {
    if (k === 0 || p.t - points[k - 1].t > GAP) out.push([])
    out[out.length - 1].push(p)
  })
  return out
}

function HistoryChart({ rows, start, end, hours, unit, ready }: ChartProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [tip, setTip] = useState<{ i: number; x: number; y: number }>()

  // draw at the real pixel size so the labels never get stretched
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) })
    })
    observer.observe(wrap.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => setTip(undefined), [rows, unit])

  const { w: W, h: H } = size
  const moisture: Point[] = []
  const temperature: Point[] = []
  rows.forEach((r, i) => {
    const t = Date.parse(r.measured_at)
    if (r.moisture_pct != null) moisture.push({ t, v: r.moisture_pct, i })
    if (r.temperature_c != null) temperature.push({ t, v: toUnit(r.temperature_c, unit), i })
  })

  const range = (points: Point[], pad: number) => {
    const values = points.map((p) => p.v)
    return values.length ? [Math.floor(Math.min(...values) - pad), Math.ceil(Math.max(...values) + pad)] : [0, 1]
  }
  const [mlo, mhi] = range(moisture, 1)
  const [tlo, thi] = range(temperature, 0.5)

  const x = (t: number) => L + ((t - start) / (end - start)) * (W - L - R)
  const ym = (v: number) => T + (1 - (v - mlo) / (mhi - mlo)) * (H - T - B)
  const yt = (v: number) => T + (1 - (v - tlo) / (thi - tlo)) * (H - T - B)
  const line = (run: Point[], y: (v: number) => number) =>
    run.map((p, k) => `${k ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join('')

  const moistureRuns = runs(moisture)
  const temperatureRuns = runs(temperature)
  const area = moistureRuns
    .map((run) => `${line(run, ym)}L${x(run.at(-1)!.t)} ${H - B}L${x(run[0].t)} ${H - B}Z`)
    .join('')

  const tickCount = Math.max(2, Math.min(hours === 24 ? 4 : 7, Math.floor((W - L - R) / 70)))
  const ticks = Array.from({ length: tickCount + 1 }, (_, k) => start + ((end - start) * k) / tickCount)

  // tooltip shows up only within 8px of either line
  function onMove(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType === 'touch') return setTip(undefined)
    const box = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - box.left
    const py = e.clientY - box.top
    let best = { d: Infinity, i: 0 }
    for (const [series, y] of [
      [moistureRuns, ym],
      [temperatureRuns, yt],
    ] as const) {
      for (const run of series) {
        run.forEach((a, k) => {
          const b = run[k + 1] ?? a
          const ax = x(a.t), ay = y(a.v), dx = x(b.t) - ax, dy = y(b.v) - ay
          const len = dx * dx + dy * dy
          const r = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
          const d = Math.hypot(px - (ax + r * dx), py - (ay + r * dy))
          if (d < best.d) best = { d, i: r < 0.5 ? a.i : b.i }
        })
      }
    }
    setTip(best.d <= 8 ? { i: best.i, x: px, y: py } : undefined)
  }

  const hovered = tip && rows[tip.i]

  return (
    <div className="chartwrap" ref={wrap}>
      {W > 0 && rows.length > 0 && (
        <svg
          className="chart"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Moisture and temperature history"
          onPointerMove={onMove}
          onPointerLeave={() => setTip(undefined)}
        >
          <defs>
            <linearGradient id="historyfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3ecf8e" stopOpacity=".28" />
              <stop offset="1" stopColor="#3ecf8e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const y = T + (1 - k / 5) * (H - T - B)
            return (
              <g key={k}>
                <line x1={L} x2={W - R} y1={y} y2={y} stroke="#2e2e2e" />
                <text x={L - 8} y={y + 4} textAnchor="end">{(mlo + ((mhi - mlo) * k) / 5).toFixed(1)}</text>
                <text x={W - R + 8} y={y + 4} className="tempaxis">{(tlo + ((thi - tlo) * k) / 5).toFixed(1)}</text>
              </g>
            )
          })}
          <text x={L} y={12}>%</text>
          <text x={W - R} y={12} textAnchor="end" className="tempaxis">°{unit}</text>
          {ticks.map((t, k) => (
            <text key={k} x={x(t)} y={H - 7} textAnchor={k === 0 ? 'start' : k === tickCount ? 'end' : 'middle'}>
              {new Date(t).toLocaleString('en-US', hours === 24 ? { hour: 'numeric' } : { month: 'short', day: 'numeric' })}
            </text>
          ))}
          <path d={area} fill="url(#historyfill)" />
          <path d={temperatureRuns.map((run) => line(run, yt)).join('')} fill="none" stroke="#f1a10d" strokeWidth="1.5" opacity=".85" />
          <path d={moistureRuns.map((run) => line(run, ym)).join('')} fill="none" stroke="#3ecf8e" strokeWidth="2" />
        </svg>
      )}
      {ready && rows.length === 0 && <p className="chartempty">No readings in this period</p>}
      {hovered && (
        <div
          className="tip"
          style={{
            left: tip.x > W - 220 ? tip.x - 14 : tip.x + 14,
            top: tip.y > H - 70 ? tip.y - 14 : tip.y + 14,
            transform: `translate(${tip.x > W - 220 ? '-100%' : '0'}, ${tip.y > H - 70 ? '-100%' : '0'})`,
          }}
        >
          <span className="tipwhen">{when(hovered.measured_at)}</span>
          <strong>
            Moisture <span className="good">{fixed(hovered.moisture_pct)}%</span> · Temperature{' '}
            <span className="warning">
              {fixed(hovered.temperature_c == null ? null : toUnit(hovered.temperature_c, unit))} °{unit}
            </span>
          </strong>
        </div>
      )}
    </div>
  )
}
