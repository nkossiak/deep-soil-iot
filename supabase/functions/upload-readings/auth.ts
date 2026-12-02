import { db } from "./db.ts";

// looks up the gateway by its hashed token and grabs its nodes too
export async function findGateway(token: string | null) {
  if (!token) return null;

  const { data, error } = await db
    .from("gateways")
    .select("id, nodes(id)")
    .eq("token_hash", await sha256(token))
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
