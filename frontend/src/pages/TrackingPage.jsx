// Route "/track/:id". Owner: Dev 1 (Dev 4 provides <CancelButton />).
// Jira: US4 FE "Poll every 2s and show ETA", US5 FE "Status timeline + Delivered notification".
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { errorMessage, getRequest } from "../api.js";
import DroneMap from "../components/DroneMap.jsx";
import StatusTimeline from "../components/StatusTimeline.jsx";
import CancelButton from "../components/CancelButton.jsx";

const POLL_MS = 2000;
const FINAL_STATUSES = ["Delivered", "Cancelled", "NoDrone"];

function formatEta(seconds) {
  if (seconds == null) return "";
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s} min`;
}

function formatTime(iso) {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "";
}

export default function TrackingPage() {
  const { id } = useParams();
  const [req, setReq] = useState(null);
  const [error, setError] = useState("");
  const timer = useRef(null);

  useEffect(() => {
    let stopped = false;

    function stop() {
      stopped = true;
      clearInterval(timer.current);
    }

    async function load() {
      try {
        const data = await getRequest(id);
        if (stopped) return;
        setReq(data);
        setError("");
        if (FINAL_STATUSES.includes(data.status)) stop(); // no need to poll any more
      } catch (err) {
        if (stopped) return;
        setError(errorMessage(err));
        if (err?.response?.status === 404) stop();
      }
    }

    load();
    timer.current = setInterval(load, POLL_MS);
    return stop;
  }, [id]);

  // CancelButton (Dev 4) gives back the updated request
  function handleCancelled(updated) {
    clearInterval(timer.current);
    setReq(updated);
  }

  if (error && !req) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/">← Back to SOS</Link>
      </div>
    );
  }
  if (!req) return <p>Loading…</p>;

  const finished = FINAL_STATUSES.includes(req.status);

  return (
    <div className="tracking-page">
      <h2>
        Request #{req.id} <span className="muted">· {req.kit_type} kit</span>
      </h2>

      <StatusTimeline status={req.status} />

      {req.eta_seconds != null && !finished && (
        <p className="eta">
          🚁 {req.drone?.name} arriving in <b>{formatEta(req.eta_seconds)}</b>
        </p>
      )}

      {req.status === "Delivered" && (
        <div className="status-banner status-good">
          ✅ Your first-aid kit was delivered{req.delivered_at && <> at {formatTime(req.delivered_at)}</>}.
        </div>
      )}

      {error && <p className="error small">Connection problem: {error}. Retrying…</p>}

      <DroneMap
        user={{ lat: req.lat, lng: req.lng }}
        drones={req.drone ? [req.drone] : []}
        showRoute={!finished}
        fitOnce
      />

      <div className="tracking-actions">
        <CancelButton request={req} onCancelled={handleCancelled} />
        {finished && <Link to="/">New request</Link>}
      </div>
    </div>
  );
}
