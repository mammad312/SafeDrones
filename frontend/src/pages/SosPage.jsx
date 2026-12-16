// Route "/". Owner: Dev 1 (Dev 4 provides <KitSelector />).
// Jira: US1 FE, US2 FE. Spec: section 9.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRequest, errorMessage } from "../api.js";
import KitSelector from "../components/KitSelector.jsx";

export default function SosPage() {
  const navigate = useNavigate();
  const [location, setLocation] = useState({ lat: 39.97, lng: 32.76 }); // TODO: from geolocation
  const [kitType, setKitType] = useState("General");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // TODO (Dev 1, US2): on mount call navigator.geolocation.getCurrentPosition
  //   -> setLocation; if denied, show a small map (DroneMap) and let user click to choose.

  async function handleSos() {
    setSending(true);
    setError("");
    try {
      const req = await createRequest({ ...location, kit_type: kitType });
      navigate(`/track/${req.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Need first aid?</h1>
      <p>Your location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
      <KitSelector value={kitType} onChange={setKitType} />
      <p>
        <button className="sos-button" onClick={handleSos} disabled={sending}>SOS</button>
      </p>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
