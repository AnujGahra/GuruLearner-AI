'use client';
import {useState, type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {saveProfile} from '../auth/client';
import {languages, type Student, type Language} from '../auth/types';
export function ProfileForm({student}:{student: Student}) {
  const [name,setName] = useState(student.displayName);
  const [language,setLanguage] = useState<Language>(student.language);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [saved,setSaved] = useState(false);
  const router = useRouter();
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setSaved(false);setError('');
    try{const profile=await saveProfile(name,language);setName(profile.displayName);setLanguage(profile.language);setSaved(true);router.refresh();}
    catch(err){setError(err instanceof Error?err.message:'Unable to save.');}
    finally{setBusy(false);}
  }
  return <form className="profile-form" onSubmit={submit}>
    <section className="panel"><h2>Personal information</h2><label>Display name<input required minLength={2} maxLength={80} value={name} onChange={e=>{setName(e.target.value);setSaved(false);}}/></label><label>Email address<input value={student.email} readOnly/></label><p className="field-help">Email changes are not available in this preview.</p></section>
    <section className="panel"><h2>Teaching language</h2><p className="subtext">Choose how the AI teacher should explain concepts once the model is integrated.</p><fieldset className="preference-list"><legend className="sr-only">Teaching language</legend>{languages.map(l=><label key={l.value} className={language===l.value?'selected':''}><input type="radio" name="language" checked={language===l.value} onChange={()=>{setLanguage(l.value);setSaved(false);}}/><span><strong>{l.label}</strong><small>{l.detail}</small></span></label>)}</fieldset></section>
    {error&&<p className="error-text" role="alert">{error}</p>}{saved&&<p className="success-text" role="status">Preferences saved.</p>}<button className="primary" type="submit" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
  </form>;
}
