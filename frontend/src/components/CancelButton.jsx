import {useState} from 'react';
import {cancelRequest,errorMessage} from '../api.js';
export default function CancelButton({request,onCancelled}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  if (!request || !['Assigned','En route'].includes(request.status)) return null;
  async function cancel(){
    if(busy || !window.confirm('Cancel this emergency request?')) return;
    setBusy(true);setError('');
    try {const updated=await cancelRequest(request.id);onCancelled(updated);}
    catch(err){setError(errorMessage(err));} finally{setBusy(false);}
  }
  return <div><button style={{padding:"10px 16px",border:"1px solid #a12020",borderRadius:6,background:"#fde8e8",color:"#a12020",cursor:busy?"wait":"pointer"}} type="button" disabled={busy} onClick={cancel}>{busy?'Cancelling…':'Cancel request'}</button>{error&&<p role="alert">{error}</p>}</div>;
}
