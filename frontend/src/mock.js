// Fake backend in the browser, same data shapes as section 6.
// Lets the frontend be built before the backend is ready. Ready.
const SPEED_MPS = 150;
const drones = [
  { id: 1, name: "SD-01", lat: 39.976, lng: 32.745, status: "available", battery: 100 },
  { id: 2, name: "SD-02", lat: 39.9334, lng: 32.8597, status: "available", battery: 100 },
  { id: 3, name: "SD-03", lat: 39.89, lng: 32.7, status: "available", battery: 100 },
  { id: 4, name: "SD-04", lat: 39.98, lng: 32.86, status: "available", battery: 100 },
  { id: 5, name: "SD-05", lat: 39.92, lng: 32.8, status: "available", battery: 100 },
];
const requests = [];

function dist(a, b) {
  const R = 6371000, toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function out(r) {
  const d = drones.find((x) => x.id === r.drone_id);
  const active = r.status === "Assigned" || r.status === "En route";
  return {
    id: r.id, status: r.status, kit_type: r.kit_type, lat: r.lat, lng: r.lng,
    drone: d ? { id: d.id, name: d.name, lat: d.lat, lng: d.lng } : null,
    eta_seconds: active && d ? Math.round(dist(d, r) / SPEED_MPS) : null,
    created_at: r.created_at, delivered_at: r.delivered_at,
  };
}

// fake simulation, 1 tick per second
setInterval(() => {
  for (const r of requests) {
    if (r.status !== "Assigned" && r.status !== "En route") continue;
    r.status = "En route";
    const d = drones.find((x) => x.id === r.drone_id);
    const left = dist(d, r);
    if (left <= SPEED_MPS) {
      d.lat = r.lat; d.lng = r.lng; d.status = "available";
      r.status = "Delivered"; r.delivered_at = new Date().toISOString().slice(0, 19);
    } else {
      const f = SPEED_MPS / left;
      d.lat += (r.lat - d.lat) * f; d.lng += (r.lng - d.lng) * f;
      d.battery = Math.max(0, d.battery - 0.15);
    }
  }
}, 1000);

const fail = (status, detail) => Promise.reject({ response: { status, data: { detail } } });

export async function createRequest({ lat, lng, kit_type }) {
  const r = { id: requests.length + 1, lat, lng, kit_type, status: "Created", drone_id: null,
    created_at: new Date().toISOString().slice(0, 19), delivered_at: null };
  requests.push(r);
  const free = drones.filter((d) => d.status === "available");
  if (!free.length) { r.status = "NoDrone"; return fail(409, "No available drones. Please try again shortly."); }
  const d = free.reduce((a, b) => (dist(a, r) < dist(b, r) ? a : b));
  d.status = "busy"; r.drone_id = d.id; r.status = "Assigned";
  return out(r);
}
export async function getRequest(id) {
  const r = requests.find((x) => x.id === Number(id));
  return r ? out(r) : fail(404, "Request not found");
}
export async function listRequests() { return [...requests].reverse().map(out); }
export async function cancelRequest(id) {
  const r = requests.find((x) => x.id === Number(id));
  if (!r) return fail(404, "Request not found");
  if (r.status !== "Assigned" && r.status !== "En route")
    return fail(409, "Only Assigned or En route requests can be cancelled.");
  r.status = "Cancelled";
  drones.find((x) => x.id === r.drone_id).status = "available";
  return out(r);
}
export async function listDrones() { return drones.map((d) => ({ ...d, battery: Math.round(d.battery) })); }
