'use client';
import {useState, type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {login, register} from '../auth/client';
import {languages, type Language} from '../auth/types';
import {Brand} from './Brand';

export function AuthForm({mode}: {mode: 'login' | 'signup'}) {
  const signup = mode === 'signup';
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState<Language>('ENGLISH');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (signup && new TextEncoder().encode(password).length > 72) {
      setError('Your password must be at most 72 UTF-8 bytes.'); return;
    }
    setBusy(true);
    let created = false;
    try {
      if (signup) {
        await register({displayName: name, email, password, language});
        created = true;
      }
      await login(email, password);
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      if (created) {
        router.replace('/login');
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to continue.');
    } finally {setBusy(false);}
  }
  return <main className="auth-page">
    <aside className="auth-art">
      <Brand/>
      <div className="auth-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-center">g.</div><div className="floating-label floating-top">Explore →</div><div className="floating-label floating-bottom">Practice · Grow</div></div>
      <div><h2>Make room<br/>for curiosity<span>.</span></h2><p>Your own space to learn, discover, and grow a little every day.</p></div>
    </aside>
    <section className="auth-main">
      <div className="mobile-brand"><Brand/></div>
      <div className="auth-form">
        <p className="kicker">YOUR LEARNING SPACE</p>
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="subtext">{signup ? 'Set up your profile in a few simple steps.' : 'Sign in to pick up where you left off.'}</p>
        <form onSubmit={submit}>
          {signup && <label>Display name<input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
          <label>Email address<input autoComplete="email" type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>Password<div className="password-field"><input autoComplete={signup?'new-password':'current-password'} type={visible?'text':'password'} required minLength={signup?12:undefined} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} placeholder={signup?'At least 12 characters':'Your password'}/><button type="button" onClick={()=>setVisible(!visible)}>{visible?'Hide':'Show'}</button></div></label>
          {signup && <fieldset><legend>Preferred teaching language</legend><div className="language-options">{languages.map(l=><label key={l.value} className={language===l.value?'selected':''}><input type="radio" name="language" value={l.value} checked={language===l.value} onChange={()=>setLanguage(l.value)}/>{l.label}</label>)}</div><p className="field-help">Saved for the upcoming AI teacher.</p></fieldset>}
          {error && <p role="alert" className="error-text">{error}</p>}
          <button className="primary full" disabled={busy} type="submit">{busy?'Please wait…':signup?'Create account':'Sign in'} <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">{signup?'Already have an account?':'New to GuruLearner?'} <Link href={signup?'/login':'/signup'}>{signup?'Sign in':'Create an account'}</Link></p>
      </div>
      <p className="auth-footer">Development preview · Use test credentials only.</p>
    </section>
  </main>;
}
