// allowed range for each value (16-bit sensor registers top out at 65535)
const LIMITS: Record<string, [number, number]> = {
  moisture_pct: [0, 100],
  temperature_c: [-50, 100],
  ec_us_cm: [0, 65535],
  ph: [0, 14],
  n_mg_kg: [0, 65535],
  p_mg_kg: [0, 65535],
  k_mg_kg: [0, 65535],
};

const WHOLE_NUMBERS = ["ec_us_cm", "n_mg_kg", "p_mg_kg", "k_mg_kg"];

// returns what's wrong with a reading (null means it's good)
export function checkReading(reading: any, nodeIds: string[]): string | null {
  if (typeof reading !== "object" || reading === null) return "reading must be an object";
  if (!nodeIds.includes(reading.node_id)) return "node_id is not on this gateway";
  if (!isTimestamp(reading.measured_at)) return "measured_at needs a full timestamp with timezone";

  for (const [field, [min, max]] of Object.entries(LIMITS)) {
    const value = reading[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== "number" || value < min || value > max) return `${field} should be ${min} to ${max}`;
    if (WHOLE_NUMBERS.includes(field) && !Number.isInteger(value)) return `${field} should be a whole number`;
  }

  return null;
}

// only keeps the columns we store (missing ones turn into null)
export function toRow(reading: any) {
  const row: Record<string, unknown> = { node_id: reading.node_id, measured_at: reading.measured_at };
  for (const field of Object.keys(LIMITS)) row[field] = reading[field] ?? null;
  return row;
}

// strict on purpose, Date.parse happily turns Feb 30 into Mar 2
function isTimestamp(value: unknown) {
  const match = typeof value === "string" &&
    value.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(\.\d+)?(Z|[+-](\d\d):\d\d)$/);
  if (!match) return false;

  const [year, month, day, hour, minute, second] = match.slice(1, 7).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const realDay = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;

  return realDay && hour < 24 && minute < 60 && second < 60 && Number(match[9] ?? 0) <= 14;
}
