// pretends to be gateway-a and uploads the last hour of readings
const url = process.env.UPLOAD_URL ?? "http://127.0.0.1:54321/functions/v1/upload-readings";
const token = process.env.GATEWAY_TOKEN ?? "local-dev-token-gateway-a";
const nodes = ["soil-001", "soil-002", "soil-003", "soil-004"];

// lined up on the quarter hour, so running it twice shows the duplicate check
const step = 15 * 60 * 1000;
const now = Math.floor(Date.now() / step) * step;

const readings = [];
for (const node_id of nodes) {
  for (let i = 3; i >= 0; i--) {
    readings.push({
      node_id,
      measured_at: new Date(now - i * step).toISOString(),
      moisture_pct: random(20, 32, 1),
      temperature_c: random(10, 13, 1),
      ec_us_cm: random(380, 470, 0),
      ph: random(6.5, 7, 2),
      n_mg_kg: random(18, 25, 0),
      p_mg_kg: random(12, 17, 0),
      k_mg_kg: random(170, 200, 0),
    });
  }
}

const res = await fetch(url, {
  method: "POST",
  headers: { "content-type": "application/json", "x-gateway-token": token },
  body: JSON.stringify({ readings }),
});

console.log(res.status, await res.json());

function random(min, max, decimals) {
  return Number((min + Math.random() * (max - min)).toFixed(decimals));
}
