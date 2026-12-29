import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';
import { format } from '../lib/format';
import { listLog } from '../services/admin';
import { listPending } from '../services/submissions';

export default function Dashboard() {
  const { challenges } = useChallenges();
  const [queue, setQueue] = useState(0);
  const [log, setLog] = useState([]);
  useEffect(() => {
    listPending().then((rows) => setQueue(rows.length)).catch(console.error);
    listLog().then(setLog).catch(console.error);
  }, []);
  const total = challenges.reduce((sum, c) => sum + c.joined * c.entry_etb, 0);
  const max = Math.max(1, ...challenges.map((c) => c.joined * c.entry_etb));
  const stats = [['CONTRIBUTIONS', total, 'ETB'], ['COMMISSION', total * 0.1, 'ETB, 10%'], ['PRIZE LIABILITY', total * 0.9, 'ETB, 90%'], ['ENTRIES', challenges.reduce((sum, c) => sum + c.joined, 0), `${challenges.length} challenges`]];
  return (
    <div className="dash">
      <h1 className="hi">AVEN admin</h1>
      <p className="m">Test-mode figures. No money has been collected.</p>
      <div className="kpis">{stats.map(([label, value, note]) => <div className="kpi" key={label}><span>{label}</span><b>{format(value)}</b><small>{note}</small></div>)}</div>
      <div className="panel">
        <div className="ph"><i />CONTRIBUTIONS BY CHALLENGE</div>
        {challenges.map((c) => <div className="hb" key={c.id}><div className="r"><span>{c.title}</span><code>{format(c.joined * c.entry_etb)}</code></div><div><i style={{ width: `${(100 * c.joined * c.entry_etb) / max}%` }} /></div></div>)}
      </div>
      <div className="panel"><div className="ph"><i />REVIEW QUEUE</div><div className="r"><code style={{ fontSize: 34 }}>{String(queue).padStart(2, '0')}</code><Link className="pill" to="/review">Open queue →</Link></div></div>
      <div className="panel"><div className="ph"><i />ACTIVITY LOG</div>{log.slice(0, 4).map((l) => <p key={l.id}><code>› {l.action}</code></p>)}{!log.length && <p><code>› No actions yet</code></p>}</div>
    </div>
  );
}
