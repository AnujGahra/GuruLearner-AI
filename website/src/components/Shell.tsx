'use client';
import {useState, type ReactNode} from 'react';
import Link from 'next/link';
import {usePathname, useRouter} from 'next/navigation';
import {logout} from '../auth/client';
import type {Student} from '../auth/types';
import {Brand} from './Brand';

const links = [{label:'Overview', path:'/dashboard', glyph:'⌂'}, {label:'Classroom', path:'/classroom', glyph:'▣'}, {label:'Settings', path:'/settings', glyph:'⚙'}];
export function Shell({student, children}: {student: Student; children: ReactNode}) {
  const path = usePathname();
  const router = useRouter();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function signOut() {
    setBusy(true);setError('');
    try {await logout();router.replace('/login');router.refresh();}
    catch(e){setError(e instanceof Error?e.message:'Unable to sign out.');}
    finally{setBusy(false);}
  }
  return <div className="workspace">
    <aside className="sidebar"><Brand/><nav aria-label="Learning navigation">{links.map(l=><Link key={l.path} href={l.path} aria-current={path===l.path?'page':undefined} className={path===l.path?'active':''}><span aria-hidden="true">{l.glyph}</span>{l.label}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="userbox"><div className="avatar">{student.displayName.slice(0,1).toUpperCase()}</div><div><strong>{student.displayName}</strong><small>Student account</small></div></div><button className="signout" onClick={signOut} disabled={busy}>{busy?'Signing out…':'Sign out ↗'}</button>{error&&<p role="alert" className="error-text">{error}</p>}</div>
    </aside>
    <main className="workspace-main"><header className="workspace-header"><div><span>My workspace</span><span className="slash">/</span><strong>{links.find(l=>l.path===path)?.label || 'Overview'}</strong></div><Link className="avatar" href="/settings" aria-label="Account settings">{student.displayName.slice(0,1).toUpperCase()}</Link></header><div className="workspace-content">{children}</div></main>
  </div>;
}
