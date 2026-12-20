const kits = [['General','✚'],['Burns','🔥'],['Allergy','🌿'],['Bleeding','🩹']];
export default function KitSelector({value,onChange}) {
  return <fieldset style={{border:0,padding:0}}><legend>First-aid kit</legend><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8}}>{kits.map(([kit,icon])=><label key={kit} style={{border:value===kit?'2px solid #257344':'1px solid #aaa',background:value===kit?'#e6f4e9':'white',borderRadius:8,padding:12,cursor:'pointer'}}><input type="radio" name="kit_type" value={kit} checked={value===kit} onChange={()=>onChange(kit)}/> <span aria-hidden="true">{icon}</span> {kit}</label>)}</div></fieldset>;
}
