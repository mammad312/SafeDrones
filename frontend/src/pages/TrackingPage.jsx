// Route "/track/:id". Owner: Dev 1 (Dev 4 provides <CancelButton />).
// Jira: US4 FE (map, polling, ETA), US5 FE. Spec: section 9.
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { errorMessage, getRequest } from "../api.js";
import DroneMap from "../components/DroneMap.jsx";
import StatusTimeline from "../components/StatusTimeline.jsx";
import CancelButton from "../components/CancelButton.jsx";

export default function TrackingPage() {
  const { id } = useParams();
  const [req, setReq] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let timer;
    async function load() {
      try {
        const data = await getRequest(id);
        setReq(data);
        setError("");
        // TODO (Dev 1): stop polling when status is Delivered / Cancelled / NoDrone
      } catch (err) {
        setError(errorMessage(err));
      }
    }
    load();
    timer = setInterval(load, 2000);
    return () => clearInterval(timer);
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!req) return <p>Loading…</p>;

  return (
    <div>
      <h2>Request #{req.id} — {req.kit_type} kit</h2>
      <StatusTimeline status={req.status} />
      {req.eta_seconds != null && <p><b>Arriving in {req.eta_seconds} s</b></p>}
      {req.status === "Delivered" && <p><b>Delivered ✅</b></p>}
      <DroneMap user={{ lat: req.lat, lng: req.lng }} drones={req.drone ? [req.drone] : []} />
      <CancelButton request={req} onCancelled={setReq} />
    </div>
  );
}
