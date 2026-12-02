import { createClient } from "@supabase/supabase-js";

// backend client with the server key, so RLS doesn't block it
export const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// saves the rows and quietly skips ones we already have
export async function saveReadings(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return 0;

  const { data, error } = await db
    .from("readings")
    .upsert(rows, { onConflict: "node_id,measured_at", ignoreDuplicates: true })
    .select("id");

  if (error) throw error;
  return data.length;
}
