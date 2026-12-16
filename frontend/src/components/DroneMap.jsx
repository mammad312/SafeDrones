// Owner: Dev 1. Jira: US4 FE "Leaflet map with user and drone markers".
// Props: user {lat,lng} | null, drones [{id,name,lat,lng}], onPick(lat,lng) optional
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

export default function DroneMap({ user, drones = [], onPick }) {
  // TODO (Dev 1): different icon for drones (e.g. L.divIcon with 🚁),
  //               onPick: useMapEvents click handler (for US2 fallback),
  //               optionally draw a Polyline drone -> user
  return (
    <MapContainer center={[39.94, 32.78]} zoom={12} className="map">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      {user && (
        <Marker position={[user.lat, user.lng]}>
          <Popup>You</Popup>
        </Marker>
      )}
      {drones.map((d) => (
        <Marker key={d.id} position={[d.lat, d.lng]}>
          <Popup>{d.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
