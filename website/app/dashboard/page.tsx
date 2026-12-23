import Link from 'next/link';
import {requireStudent} from '../../src/auth/server';
import {languages} from '../../src/auth/types';
import {Shell} from '../../src/components/Shell';
export default async function DashboardPage() {
  const student = await requireStudent();
  const language = languages.find(l=>l.value===student.language)?.label;
  return <Shell student={student}>
    <div className="heading-row"><div><p className="kicker">YOUR LEARNING JOURNEY</p><h1>Hello, {student.displayName.split(' ')[0]}.</h1><p className="subtext">A little progress every day makes a big difference.</p></div><span className="pill">Teaching language: {language}</span></div>
    <section className="dashboard-hero"><div><h2>What would you<br/>like to learn today?</h2><p>Explore the classroom preview while we build interactive AI teaching.</p><Link href="/classroom" className="primary">Explore classroom →</Link></div><div className="dash-art" aria-hidden="true"><div className="dash-ring"/><div className="dash-orb">?</div><div className="dash-chip">Concept → Clarity</div></div></section>
    <div className="dashboard-grid"><section className="panel"><div className="panel-icon">▣</div><h2>Your lessons</h2><p className="subtext">No live lessons yet. Your learning history will appear here once the teacher engine is connected.</p><Link className="text-link" href="/classroom">Open classroom →</Link></section><section className="panel"><div className="panel-icon">Aa</div><h2>Learning preferences</h2><p className="subtext">Your preferred language is {language}. Update it anytime in settings.</p><Link className="text-link" href="/settings">Manage preferences →</Link></section></div>
  </Shell>;
}
