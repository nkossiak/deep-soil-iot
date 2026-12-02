// sample nodes for the sidebar, the overview task swaps these for the real nodes table
export type SoilNode = {
  id: string
  gateway_id: string
  name: string
  location_label: string
  depth_cm: number
  minutes_ago: number
}

export const sampleNodes: SoilNode[] = [
  { id: 'soil-001', gateway_id: 'gateway-a', name: 'Node 1', location_label: 'West plot', depth_cm: 30, minutes_ago: 12 },
  { id: 'soil-002', gateway_id: 'gateway-a', name: 'Node 2', location_label: 'Central plot', depth_cm: 30, minutes_ago: 18 },
  { id: 'soil-003', gateway_id: 'gateway-a', name: 'Node 3', location_label: 'East plot', depth_cm: 30, minutes_ago: 25 },
  { id: 'soil-004', gateway_id: 'gateway-a', name: 'Node 4', location_label: 'Central plot', depth_cm: 60, minutes_ago: 240 },
  { id: 'soil-005', gateway_id: 'gateway-b', name: 'Node 5', location_label: 'East plot', depth_cm: 90, minutes_ago: 2880 },
]

export type NodeStatus = 'online' | 'delayed' | 'check'

// same cutoffs as the mockup: 2 hours and 1 day since the last sample
export function nodeStatus(n: SoilNode): NodeStatus {
  if (n.minutes_ago < 120) return 'online'
  return n.minutes_ago < 1440 ? 'delayed' : 'check'
}

export const statusText: Record<NodeStatus, string> = {
  online: 'Online',
  delayed: 'Readings delayed',
  check: 'Check sensor',
}

export function ago(minutes: number) {
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 1440) return `${Math.round(minutes / 60)} hours ago`
  return `${Math.round(minutes / 1440)} days ago`
}
