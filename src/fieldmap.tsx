import { useEffect, useMemo, useRef, useState } from 'react'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ago, type SoilNode } from './data'
import type { Unit } from './layout'

type LocatedNode = SoilNode & { latitude: number; longitude: number }
type Measurement = 'moisture_pct' | 'temperature_c'
type Props = { node: SoilNode; nodes: SoilNode[]; onSelect: (id: string) => void; unit: Unit }

function located(node: SoilNode): node is LocatedNode {
  return typeof node.latitude === 'number' && Number.isFinite(node.latitude) && Math.abs(node.latitude) <= 90
    && typeof node.longitude === 'number' && Number.isFinite(node.longitude) && Math.abs(node.longitude) <= 180
}

function valueText(node: SoilNode, measurement: Measurement, unit: Unit) {
  const value = node.last?.[measurement]
  if (value == null) return '—'
  return measurement === 'moisture_pct' ? `${value.toFixed(1)}%`
    : `${(unit === 'F' ? value * 9 / 5 + 32 : value).toFixed(1)} °${unit}`
}

export function FieldMap({ node, nodes, onSelect, unit }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const [measurement, setMeasurement] = useState<Measurement>('moisture_pct')
  const [depth, setDepth] = useState('all')
  const [grid, setGrid] = useState(true)
  const [tileError, setTileError] = useState(false)
  const depths = [...new Set(nodes.map((n) => n.depth_cm).filter((d) => d != null))].sort((a, b) => a - b)
  const filtered = useMemo(() => nodes.filter((n) => depth === 'all' || String(n.depth_cm) === depth), [nodes, depth])
  const points = useMemo(() => filtered.filter(located), [filtered])
  const coordinates = points.map((n) => `${n.id}:${n.latitude}:${n.longitude}`).join('|')

  function fitField() {
    if (!points.length || !map.current) return
    const bounds = L.latLngBounds(points.map((n) => [n.latitude, n.longitude]))
    map.current.fitBounds(bounds.pad(.25), { padding: [35, 35], maxZoom: 18, animate: false })
  }

  useEffect(() => {
    const instance = L.map(host.current!, { scrollWheelZoom: false }).setView([0, 0], 2)
    map.current = instance
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, className: 'digital-basemap',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).on('tileerror', () => setTileError(true)).addTo(instance)
    L.control.scale({ imperial: false }).addTo(instance)
    const observer = new ResizeObserver(() => {
      if (host.current?.clientWidth && host.current?.clientHeight) instance.invalidateSize({ pan: false })
    })
    observer.observe(host.current!)
    return () => { observer.disconnect(); instance.remove(); map.current = null }
  }, [])

  // keep the view steady while readings update
  useEffect(() => { fitField() }, [coordinates])

  useEffect(() => {
    const markers = L.layerGroup().addTo(map.current!)
    points.forEach((point) => {
      const dot = document.createElement('span')
      dot.className = `field-dot${point.id === node.id ? ' selected' : ''}`
      const marker = L.marker([point.latitude, point.longitude], {
        icon: L.divIcon({ html: dot, className: 'field-marker', iconSize: [18, 18], iconAnchor: [9, 9] }),
        title: `${point.name}: ${valueText(point, measurement, unit)}`, keyboard: true,
      }).addTo(markers)
      const label = document.createElement('div')
      label.textContent = `${point.name} · ${valueText(point, measurement, unit)}`
      marker.bindTooltip(label, { direction: 'top', offset: [0, -8], className: 'field-tooltip' })
      marker.on('click', () => onSelect(point.id))
      const element = marker.getElement()!
      element.setAttribute('aria-label', `${point.name}: ${valueText(point, measurement, unit)}`)
      element.setAttribute('aria-pressed', String(point.id === node.id))
      element.addEventListener('keydown', (event) => {
        if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); onSelect(point.id) }
      })
      if (point.id === node.id) marker.openTooltip()
    })
    return () => { markers.remove() }
  }, [points, node.id, measurement, unit, onSelect])

  useEffect(() => {
    const instance = map.current!
    if (located(node) && points.some((p) => p.id === node.id) && !instance.getBounds().contains([node.latitude, node.longitude])) {
      instance.panTo([node.latitude, node.longitude], { animate: false })
    }
  }, [node.id, coordinates])

  useEffect(() => {
    const instance = map.current!
    const lines = L.layerGroup().addTo(instance)
    function draw() {
      lines.clearLayers()
      if (!grid || !points.length) return
      const anchor = L.latLng(points[0].latitude, points[0].longitude)
      const origin = L.CRS.EPSG3857.project(anchor)
      const step = 50 / Math.max(.01, Math.cos(anchor.lat * Math.PI / 180))
      const bounds = instance.getBounds()
      const sw = L.CRS.EPSG3857.project(bounds.getSouthWest())
      const ne = L.CRS.EPSG3857.project(bounds.getNorthEast())
      const firstX = Math.floor((sw.x - origin.x) / step), lastX = Math.ceil((ne.x - origin.x) / step)
      const firstY = Math.floor((sw.y - origin.y) / step), lastY = Math.ceil((ne.y - origin.y) / step)
      // leave the overview clear at distant zoom levels
      if (lastX - firstX + lastY - firstY > 180) return
      const latlng = (x: number, y: number) => L.CRS.EPSG3857.unproject(L.point(x, y))
      const style = { color: '#75a88a', weight: 1, opacity: .2, interactive: false }
      for (let x = firstX; x <= lastX; x++) {
        const px = origin.x + x * step
        L.polyline([latlng(px, sw.y), latlng(px, ne.y)], style).addTo(lines)
      }
      for (let y = firstY; y <= lastY; y++) {
        const py = origin.y + y * step
        L.polyline([latlng(sw.x, py), latlng(ne.x, py)], style).addTo(lines)
      }
    }
    draw()
    instance.on('moveend resize', draw)
    return () => { instance.off('moveend resize', draw); lines.remove() }
  }, [grid, coordinates])

  return (
    <section className="panel fieldpanel">
      <div className="panelhead">
        <h2>Field view</h2>
        <div className="fieldcontrols">
          <label><span className="sr">Measurement</span><select value={measurement} onChange={(e) => setMeasurement(e.target.value as Measurement)}>
            <option value="moisture_pct">Soil moisture</option><option value="temperature_c">Temperature</option>
          </select></label>
          <label><span className="sr">Sensor depth</span><select value={depth} onChange={(e) => setDepth(e.target.value)}>
            <option value="all">All depths</option>{depths.map((d) => <option key={d} value={String(d)}>{d} cm</option>)}
          </select></label>
          <label className="gridtoggle"><input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} />50 m grid</label>
          <button className="fieldfit" disabled={!points.length} onClick={fitField}>Fit field</button>
        </div>
      </div>
      <div className="fieldmap">
        <div className="leaflet-host" ref={host} aria-label="Sensor locations" />
        {!points.length && <p className="mapmessage" role="status">{filtered.length ? 'Add node coordinates to show their locations.' : 'No nodes at this depth.'}</p>}
        {tileError && points.length > 0 && <p className="mapmessage mapwarning" role="status">Map background unavailable. Sensor positions still shown.</p>}
      </div>
      <div className="fieldsummary">
        <span>{node.name} · {valueText(node, measurement, unit)} · {ago(node.last?.measured_at)}</span>
        <span>{points.length} mapped{filtered.length > points.length ? ` · ${filtered.length - points.length} without coordinates` : ''}{!points.some((p) => p.id === node.id) ? ' · selected node outside map filter' : ''}</span>
      </div>
    </section>
  )
}
