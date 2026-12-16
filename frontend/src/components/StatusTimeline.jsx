// Owner: Dev 1. Jira: US5 FE. Props: status (string from section 7)
const STEPS = ["Assigned", "En route", "Delivered"];

export default function StatusTimeline({ status }) {
  // TODO (Dev 1): nicer visual steps, highlight current, special look for Cancelled / NoDrone
  return (
    <p>
      {STEPS.map((s) => (
        <span key={s} style={{ fontWeight: s === status ? 700 : 400, marginRight: 12 }}>
          {s}
        </span>
      ))}
      {!STEPS.includes(status) && <span className="error">{status}</span>}
    </p>
  );
}
