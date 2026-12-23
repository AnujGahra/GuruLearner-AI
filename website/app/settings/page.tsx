import {requireStudent} from '../../src/auth/server';
import {Shell} from '../../src/components/Shell';
import {ProfileForm} from '../../src/components/ProfileForm';
export default async function SettingsPage(){
  const student=await requireStudent();
  return <Shell student={student}><p className="kicker">ACCOUNT</p><h1>Settings</h1><p className="subtext">Make your learning space feel like yours.</p><ProfileForm student={student}/></Shell>;
}
