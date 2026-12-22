// Owner: Dev 1. Jira: US4 FE "Leaflet map with user and drone markers", US2 FE (click to pick).
// Props:
//   user      {lat,lng} | null        – user position (red marker)
//   drones    [{id,name,lat,lng,status?}] – drones to show (🚁 marker)
//   onPick    (lat, lng) => void       – optional: click on map to choose a location
//   showRoute boolean                  – draw a dashed line from the first drone to the user
//   fitOnce   boolean                  – zoom to show user + drones once, on first data
//   height    number (px)              – map height, default 400
import { useEffect, useRef } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";

const ANKARA = [39.94, 32.78];

const droneIcon = (busy) =>
  L.divIcon({
    className: "",
    html: `<div class="drone-icon ${busy ? "drone-busy" : ""}">🚁</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const userIcon = L.divIcon({
  className: "",
  html: `<div class="user-icon"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function ClickToPick({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Fits the map to the given points the first time they are all available
function FitOnce({ points }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current || points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 14);
    else map.fitBounds(points, { padding: [50, 50], maxZoom: 15 });
    done.current = true;
  }, [map, points]);
  return null;
}

// Re-centres when the user location changes (e.g. after geolocation or a click)
function FollowUser({ user }) {
  const map = useMap();
  useEffect(() => {
    if (user) map.setView([user.lat, user.lng], Math.max(map.getZoom(), 13));
  }, [map, user?.lat, user?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function DroneMap({
  user = null,
  drones = [],
  onPick,
  showRoute = false,
  fitOnce = false,
  followUser = false,
  height = 400,
}) {
  const points = [
    ...(user ? [[user.lat, user.lng]] : []),
    ...drones.map((d) => [d.lat, d.lng]),
  ];
  const routeDrone = showRoute && user && drones[0];

  return (
    <MapContainer
      center={user ? [user.lat, user.lng] : ANKARA}
      zoom={12}
      zoomAnimation={false}
      className={`map ${onPick ? "map-pickable" : ""}`}
      style={{ height }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      {onPick && <ClickToPick onPick={onPick} />}
      {fitOnce && <FitOnce points={points} />}
      {followUser && <FollowUser user={user} />}

      {user && (
        <Marker position={[user.lat, user.lng]} icon={userIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {drones.map((d) => (
        <Marker key={d.id} position={[d.lat, d.lng]} icon={droneIcon(d.status === "busy")}>
          <Popup>
            <b>{d.name}</b>
            {d.status && <> · {d.status}</>}
            {d.battery != null && <> · 🔋 {d.battery}%</>}
          </Popup>
        </Marker>
      ))}

      {routeDrone && (
        <Polyline
          positions={[[routeDrone.lat, routeDrone.lng], [user.lat, user.lng]]}
          pathOptions={{ color: "#d62828", dashArray: "6 8", weight: 3 }}
        />
      )}
    </MapContainer>
  );
}
