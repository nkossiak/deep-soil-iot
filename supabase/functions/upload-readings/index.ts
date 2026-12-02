import { findGateway } from "./auth.ts";
import { checkReading, toRow } from "./validate.ts";
import { saveReadings } from "./db.ts";

// the gateway posts its batch of readings here
Deno.serve(async (req) => {
  if (req.method !== "POST") return reply(405, { error: "use POST" });

  try {
    const gateway = await findGateway(req.headers.get("x-gateway-token"));
    if (!gateway) return reply(401, { error: "bad gateway token" });

    const body = await req.json().catch(() => null);
    if (!Array.isArray(body?.readings)) return reply(400, { error: "body needs a readings array" });

    const nodeIds = gateway.nodes.map((node) => node.id);
    const rows = [];
    const rejected = [];

    body.readings.forEach((reading: any, index: number) => {
      const error = checkReading(reading, nodeIds);
      if (error) rejected.push({ index, error });
      else rows.push(toRow(reading));
    });

    const saved = await saveReadings(rows);
    return reply(200, { saved, duplicates: rows.length - saved, rejected });
  } catch (err) {
    console.error(err);
    return reply(500, { error: "server error" });
  }
});

function reply(status: number, body: unknown) {
  return Response.json(body, { status });
}
