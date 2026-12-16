// Owner: Dev 4. Jira: US6 FE. Props: value, onChange(newValue)
const KIT_TYPES = ["General", "Burns", "Allergy", "Bleeding"];

export default function KitSelector({ value, onChange }) {
  // TODO (Dev 4): nicer UI (cards/icons) — keep the same props
  return (
    <label>
      First-aid kit:{" "}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {KIT_TYPES.map((k) => <option key={k}>{k}</option>)}
      </select>
    </label>
  );
}
