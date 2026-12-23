import {requireStudent} from '../../src/auth/server';
import {Shell} from '../../src/components/Shell';
import {StatusCheck} from '../../src/components/StatusCheck';
export default async function Classroom(){
  const student=await requireStudent();
  return <Shell student={student}><p className="kicker">CLASSROOM PREVIEW</p><h1>Learn visually.</h1><p className="subtext">An interactive teacher experience is coming in the next development phases.</p><section className="lesson-board"><div className="board-heading"><span>Java · Object-oriented programming</span><span>Preview</span></div><h2>One blueprint.<br/>Many possibilities.</h2><div className="diagram"><div className="blueprint">Class: Car<small>color · speed · drive()</small></div><div className="diagram-connector"/><div className="objects"><strong>Red car</strong><strong>Blue car</strong></div></div><div className="board-foot">A class defines the structure. An object is an instance.</div></section><section className="panel connection-panel"><h2>Classroom foundation</h2><p className="subtext">AI voice, animation, and interruption handling are not active yet. Check the shared backend connection below.</p><StatusCheck/></section></Shell>;
}
