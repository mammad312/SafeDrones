import {useEffect,useState} from 'react';
import DroneMap from '../components/DroneMap.jsx';
import {listDrones,listRequests,errorMessage} from '../api.js';
const cell={padding:10,borderBottom:'1px solid #ddd',textAlign:'left'};
function Table({headers,rows,empty}){
 return <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse'}}><thead><tr>{headers.map(h=><th scope="col" key={h} style={cell}>{h}</th>)}</tr></thead><tbody>{rows.length?rows.map(({id,values})=><tr key={id}>{values.map((v,i)=><td key={i} style={cell}>{v}</td>)}</tr>):<tr><td colSpan={headers.length} style={cell}>{empty}</td></tr>}</tbody></table></div>;
}
export default function DashboardPage(){
 const [data,setData]=useState({requests:[],drones:[]});
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [updated,setUpdated]=useState(null);
 useEffect(()=>{
   let active=true;let timer;let pending=false;
   async function refresh(){
     if(pending)return;pending=true;
     try{const [requests,drones]=await Promise.all([listRequests(),listDrones()]);if(active){setData({requests,drones});setError('');setUpdated(new Date());}}
     catch(err){if(active)setError(errorMessage(err));}
     finally{pending=false;if(active)setLoading(false);}
   }
   refresh();timer=setInterval(refresh,3000);
   return ()=>{active=false;clearInterval(timer);};
 },[]);
 const {requests,drones}=data;
 const available=drones.filter(d=>d.status==='available').length;
 return <section style={{maxWidth:1100,margin:'auto',padding:16}}>
   <h1>Operator dashboard</h1><p>{updated?`Last updated: ${updated.toLocaleTimeString()}`:'Waiting for data'} · Refresh every 3 seconds</p>
   {loading&&<p role="status">Loading dashboard…</p>}{error&&<p role="alert">{error} — retrying automatically.</p>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:12}}>{[['Requests',requests.length],['Available drones',available],['Busy drones',drones.filter(d=>d.status==='busy').length]].map(([label,count])=><div key={label} style={{padding:16,border:'1px solid #ccd8d0',borderRadius:10,background:'white'}}><strong>{count}</strong><div>{label}</div></div>)}</div>
   <h2>Drone locations</h2><DroneMap drones={drones} height={460}/><p>Select a drone marker to view its status and battery.</p>
   <h2>Emergency requests</h2><Table headers={['ID','Kit','Status','Drone','Time']} rows={requests.map(r=>({id:r.id,values:[r.id,r.kit_type,r.status,r.drone?.name??'—',r.created_at?new Date(r.created_at).toLocaleString():'—']}))} empty="No requests"/>
   <h2>Drones</h2><Table headers={['Name','Status','Battery']} rows={drones.map(d=>({id:d.id,values:[d.name,d.status,`${d.battery}%`]}))} empty="No drones"/>
 </section>;
}
