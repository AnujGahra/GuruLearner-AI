'use client';
import {useState} from 'react';
export function StatusCheck(){
  const [status,setStatus]=useState('Not checked');
  const [busy,setBusy]=useState(false);
  async function check(){
    setBusy(true);
    try{const res=await fetch('/api/status',{cache:'no-store'});const data=await res.json();setStatus(res.ok?'API connected · Database healthy':data.message || 'Backend unavailable');}
    catch{setStatus('Connection failed');}finally{setBusy(false);}
  }
  return <div className="status-check"><button className="secondary" disabled={busy} onClick={check}>{busy?'Checking…':'Check backend'}</button><span role="status">{status}</span></div>;
}
