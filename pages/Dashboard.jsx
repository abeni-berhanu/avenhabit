import { Link } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';

export default function Dashboard() {
  const { challenges } = useChallenges();
  const total = challenges.reduce((sum, c) => sum + c.joined * c.entry_etb, 0);
  const max = Math.max(1, ...challenges.map((c) => c.joined * c.entry_etb));
  const stats = [['CONTRIBUTIONS', total], ['COMMISSION', total * 0.1], ['PRIZE LIABILITY', total * 0.9], ['ENTRIES', challenges.reduce((sum, c) => sum + c.joined, 0)]];
  return (
    <div className="dash">
      <h1>Overview</h1>
      <p className="m">Test-mode figures. No money has been collected.</p>
      <div className="kpis">{stats.map(([label, value]) => <div className="kpi" key={label}><span>{label}</span><b>{value.toLocaleString()}</b></div>)}</div>
      <div className="panel">
        <div className="ph"><i />CONTRIBUTIONS BY CHALLENGE</div>
        {challenges.map((c) => <div className="hb" key={c.id}><div className="r"><span>{c.title}</span><code>{(c.joined * c.entry_etb).toLocaleString()}</code></div><div><i style={{ width: `${(100 * c.joined * c.entry_etb) / max}%` }} /></div></div>)}
      </div>
      <Link className="b" style={{ display: 'block', textAlign: 'center' }} to="/review">Review queue</Link>
      <Link className="b s" style={{ display: 'block', textAlign: 'center' }} to="/admin/new">New challenge</Link>
    </div>
  );
}
