import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {login,errorMessage} from '../api.js';
export default function LoginPage() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const navigate=useNavigate();
  async function submit(e) {
    e.preventDefault(); if(busy)return; setBusy(true);setError('');
    try {await login(email.trim(),password);navigate('/');}
    catch(err){setError(errorMessage(err));}finally{setBusy(false);}
  }
  return <section style={{maxWidth:420,margin:'32px auto',padding:24,background:'white',border:'1px solid #d5dcd7',borderRadius:12}}><h1>Login</h1><form onSubmit={submit} style={{display:'grid',gap:12}}>
    <label>Email <input style={{display:'block',width:'100%',boxSizing:'border-box',padding:10,border:'1px solid #adbcb2',borderRadius:6}} type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
    <label>Password <input style={{display:'block',width:'100%',boxSizing:'border-box',padding:10,border:'1px solid #adbcb2',borderRadius:6}} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
    {error&&<p role="alert">{error}</p>}<button style={{padding:12,background:"#234032",color:"white",border:0,borderRadius:6,cursor:busy?"wait":"pointer"}} disabled={busy} type="submit">{busy?'Please wait…':'Login'}</button>
  </form><p><Link to="/register">Create an account</Link></p></section>;
}
