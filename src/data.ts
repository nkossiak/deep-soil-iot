import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// row shapes from the database, blanks come back as null and never as 0
export type Reading = {
  node_id: string
  measured_at: string
  moisture_pct: number | null
  temperature_c: number | null
  ec_us_cm: number | null
  ph: number | null
  n_mg_kg: number | null
  p_mg_kg: number | null
  k_mg_kg: number | null
}

export type Prediction = {
  node_id: string
  predicted_for: string
  model_version: string
  moisture_pct: number | null
  temperature_c: number | null
}

export type SoilNode = {
  id: string
  gateway_id: string
  name: string
  location_label: string | null
  depth_cm: number | null
  latitude: number | null
  longitude: number | null
  last: Reading | null
}

const HOUR = 3600_000

// rls already trims this down to the nodes the signed in user can see
async function loadNodes(): Promise<SoilNode[]> {
  const { data, error } = await supabase
    .from('nodes')
    .select('*, readings(*)')
    .order('id')
    .order('measured_at', { referencedTable: 'readings', ascending: false })
    .limit(1, { referencedTable: 'readings' })
  if (error) throw error
  return data.map(({ readings, ...node }) => ({ ...node, last: readings[0] ?? null }))
}

// the week leading up to the node's latest reading, fetched in pages
// since supabase hands back at most 1000 rows per request
const PAGE = 1000

async function loadHistory(node: SoilNode): Promise<Reading[]> {
  if (!node.last) return []
  const since = new Date(Date.parse(node.last.measured_at) - 168 * HOUR).toISOString()
  const rows: Reading[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('readings')
      .select('*')
      .eq('node_id', node.id)
      .gte('measured_at', since)
      .order('measured_at')
      .range(from, from + PAGE - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < PAGE) return rows
  }
}

// furthest prediction inside the next 24 hours
async function loadPrediction(nodeId: string): Promise<Prediction | null> {
  const now = Date.now()
  const { data, error } = await supabase
    .from('predictions')
    .select('*')
    .eq('node_id', nodeId)
    .gt('predicted_for', new Date(now).toISOString())
    .lte('predicted_for', new Date(now + 24 * HOUR).toISOString())
    .order('predicted_for', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}

export const RAW_LIMIT = 1000

// newest raw rows for one node, or every node the user can see
async function loadRaw(nodeId: string | null): Promise<Reading[]> {
  let query = supabase.from('readings').select('*')
  if (nodeId) query = query.eq('node_id', nodeId)
  const { data, error } = await query.order('measured_at', { ascending: false }).limit(RAW_LIMIT)
  if (error) throw error
  return data
}

// only fetches while the tab is open, and again every time it's opened
export function useRawReadings(nodeId: string | null, active: boolean) {
  const [result, setResult] = useState<{ key: string; rows?: Reading[]; error?: string }>()
  const key = nodeId ?? 'all'

  useEffect(() => {
    if (!active) return
    let current = true
    loadRaw(nodeId).then(
      (rows) => current && setResult({ key, rows }),
      (e) => current && setResult({ key, error: e.message }),
    )
    return () => {
      current = false
    }
  }, [key, active])

  return result?.key === key ? result : undefined
}

// shared loader: keeps the last good data per id, remembers the error, and can retry
// data for a different id is hidden so switching nodes never shows the old node
function useQuery<T>(id: string, version: string, load: () => Promise<T>, everyMs = 0) {
  const [state, setState] = useState<{ id: string; data?: T; error?: string }>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    const run = () =>
      load().then(
        (data) => current && setState({ id, data }),
        (e) => current && setState((old) => ({ id, data: old?.id === id ? old.data : undefined, error: e.message })),
      )
    run()
    const timer = everyMs ? setInterval(run, everyMs) : undefined
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [id, version, attempt, everyMs])

  const mine = state?.id === id ? state : undefined
  return { data: mine?.data, error: mine?.error, retry: () => setAttempt((n) => n + 1) }
}

// reloads every minute so new readings and the "x min ago" bits stay fresh
export function useNodes() {
  const { data, error } = useQuery('nodes', '', loadNodes, 60_000)
  return { nodes: data, error }
}

// refetches when the node gets a newer reading
export function useHistory(node: SoilNode) {
  return useQuery(node.id, node.last?.measured_at ?? '', () => loadHistory(node))
}

// predictions get written on their own schedule, so poll them every minute
export function usePrediction(nodeId: string) {
  return useQuery(nodeId, '', () => loadPrediction(nodeId), 60_000)
}

export type NodeStatus = 'online' | 'delayed' | 'check' | 'none'

export const statusText: Record<NodeStatus, string> = {
  online: 'Online',
  delayed: 'Readings delayed',
  check: 'Check sensor',
  none: 'No readings yet',
}

export function minutesAgo(iso: string) {
  return Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000))
}

// online under 2 hours since the last sample, delayed under a day
export function nodeStatus(n: SoilNode): NodeStatus {
  if (!n.last) return 'none'
  const minutes = minutesAgo(n.last.measured_at)
  if (minutes < 120) return 'online'
  return minutes < 1440 ? 'delayed' : 'check'
}

export function ago(iso: string | undefined) {
  if (!iso) return 'never'
  const minutes = minutesAgo(iso)
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 1440) return `${Math.round(minutes / 60)} hours ago`
  return `${Math.round(minutes / 1440)} days ago`
}

const csvKeys = [
  'node_id', 'measured_at', 'moisture_pct', 'temperature_c', 'ec_us_cm',
  'ph', 'n_mg_kg', 'p_mg_kg', 'k_mg_kg',
] as const

// blanks stay blank in the file and temperatures stay in celsius like the database
export function downloadCsv(rows: Reading[], filename: string) {
  const lines = [csvKeys.join(','), ...rows.map((r) => csvKeys.map((k) => r[k] ?? '').join(','))]
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
