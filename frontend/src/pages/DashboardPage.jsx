// Route "/dashboard". Owner: Dev 4. Jira: US7 FE. Spec: section 9.
import { useEffect, useState } from "react";
import { listDrones, listRequests } from "../api.js";

export default function DashboardPage() {
  const [requests, setRequests] = useState([]);
  const [drones, setDrones] = useState([]);

  useEffect(() => {
    async function load() {
      setRequests(await listRequests());
      setDrones(await listDrones());
    }
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div>
      <h2>Operator dashboard</h2>
      <div className="todo">
        TODO (Dev 4): requests table (id, kit, status, drone, time), drones table
        (name, status, battery), DroneMap with all drones. Raw data for now:
      </div>
      <pre>{JSON.stringify({ requests, drones }, null, 2)}</pre>
    </div>
  );
}
