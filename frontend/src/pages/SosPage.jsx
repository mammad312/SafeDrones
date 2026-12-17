// Route "/". Owner: Dev 1 (Dev 4 provides <KitSelector />).
// Jira: US1 FE "SOS screen with emergency button", US2 FE "Geolocation + manual map pick fallback".
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRequest, errorMessage } from "../api.js";
import KitSelector from "../components/KitSelector.jsx";
import DroneMap from "../components/DroneMap.jsx";

// geo states: "locating" | "found" | "picked" | "denied" | "unsupported"
export default function SosPage() {
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [geo, setGeo] = useState("locating");
  const [kitType, setKitType] = useState("General");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function locate() {
    if (!("geolocation" in navigator)) {
      setGeo("unsupported");
      return;
    }
    setGeo("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeo("found");
      },
      () => setGeo("denied"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  useEffect(locate, []);

  function handlePick(lat, lng) {
    setLocation({ lat, lng });
    setGeo("picked");
    setError("");
  }

  async function handleSos() {
    if (!location) return;
    setSending(true);
    setError("");
    try {
      const req = await createRequest({ lat: location.lat, lng: location.lng, kit_type: kitType });
      navigate(`/track/${req.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  const locationText = {
    locating: "📡 Detecting your location…",
    found: "📍 Location detected automatically. Wrong spot? Click on the map to correct it.",
    picked: "📍 Location chosen on the map.",
    denied: "⚠️ Location access was denied. Click on the map to choose where you are.",
    unsupported: "⚠️ Your browser can't detect location. Click on the map to choose where you are.",
  }[geo];

  return (
    <div className="sos-page">
      <h1>Need first aid?</h1>
      <p className="muted">Press SOS and the nearest drone will bring a first-aid kit to you.</p>

      <p className={geo === "denied" || geo === "unsupported" ? "error" : ""}>
        {locationText}
        {(geo === "denied" || geo === "unsupported") && (
          <> <button className="link-button" onClick={locate}>Try again</button></>
        )}
      </p>

      <DroneMap user={location} onPick={handlePick} followUser height={300} />

      {location && (
        <p className="muted small">
          {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
        </p>
      )}

      <div className="sos-controls">
        <KitSelector value={kitType} onChange={setKitType} />
        <button
          className="sos-button"
          onClick={handleSos}
          disabled={!location || sending}
          title={location ? "Send emergency request" : "Choose your location first"}
        >
          {sending ? "…" : "SOS"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}
