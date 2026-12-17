// Owner: Dev 1. Jira: US5 FE "Status timeline and Delivered notification".
// Props: status – one of the strings from TECHNICAL_PLAN.md section 7
const STEPS = [
  { key: "Assigned", label: "Drone assigned" },
  { key: "En route", label: "On the way" },
  { key: "Delivered", label: "Delivered" },
];

const MESSAGES = {
  Cancelled: "This request was cancelled.",
  NoDrone: "No drone was available for this request.",
  Created: "Looking for the nearest drone…",
};

export default function StatusTimeline({ status }) {
  if (MESSAGES[status]) {
    const bad = status === "Cancelled" || status === "NoDrone";
    return <div className={`status-banner ${bad ? "status-bad" : ""}`}>{MESSAGES[status]}</div>;
  }

  const current = STEPS.findIndex((s) => s.key === status);

  return (
    <ol className="timeline">
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "pending";
        // the last step is "done" (green) once reached, not "current"
        const cls = s.key === "Delivered" && i === current ? "done" : state;
        return (
          <li key={s.key} className={`timeline-step ${cls}`}>
            <span className="timeline-dot">{cls === "done" ? "✓" : i + 1}</span>
            <span className="timeline-label">{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
