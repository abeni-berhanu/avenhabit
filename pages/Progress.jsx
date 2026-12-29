import { useEffect, useState } from 'react';
import Art from '../components/Art';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { getResult } from '../services/challenges';
import { listMySubmissions } from '../services/submissions';

export default function Progress() {
  const { session } = useAuth();
  const { challenges, loading } = useChallenges();
  const [data, setData] = useState({ rows: [], results: {} });
  const [params, setParams] = useSearchParams();
  const past = params.get('view') === 'history';
  const setPast = (value) => setParams(value ? { view: 'history' } : {});
  const [selected, setSelected] = useState(null);
  const mine = challenges.filter((c) => c.enrolled);

  useEffect(() => {
    if (loading) return;
    Promise.all([listMySubmissions(session.user.id), Promise.all(mine.map(async (c) => [c.id, await getResult(c.id)]))])
      .then(([rows, results]) => setData({ rows, results: Object.fromEntries(results) }))
      .catch(console.error);
  }, [loading]);

  const [outcome, setOutcome] = useState(true);
  const list = mine.filter((c) => Boolean(data.results[c.id]?.final) === past && (!past || data.results[c.id].completed === outcome));
  return (
    <>
      <div className="r"><h1 className="hi">{past ? 'History' : 'Progress'}</h1><button className="pill mini" onClick={() => setPast(!past)}>{past ? 'Active' : 'History'}</button></div>
      {past && <div className="tabs">{[['Completed', true], ['Failed', false]].map(([label, value]) => <button key={label} className={outcome === value ? 'on' : ''} onClick={() => setOutcome(value)}>{label}</button>)}</div>}
      {!list.length && <div className="c" style={{ textAlign: 'center' }}><Art name="walk" /><p>Nothing here yet.</p></div>}
      <div className="tabs">{list.map((c, i) => <button key={c.id} className={(selected ?? list[0].id) === c.id ? 'on' : ''} onClick={() => setSelected(c.id)}>{c.title}</button>)}</div>
      {list.filter((c, i) => (list.some((x) => x.id === selected) ? c.id === selected : i === 0)).map((c) => {
        const rows = data.rows.filter((r) => r.challenge_id === c.id);
        const done = rows.filter((r) => r.status === 'approved').length;
        const percent = Math.round((100 * done) / c.days);
                return (
          <div className="lux prog" key={c.id} style={{ textAlign: 'center', margin: '14px 0' }}>
            <h2>{c.title}</h2>
            <div className="ring">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${percent} 100`} style={{ stroke: '#34D399', opacity: percent ? 1 : 0 }} /></svg>
              <div><b>{percent}%</b><span className="m">complete</span></div>
            </div>
            <div className="meta"><div><span className="m">Approved</span><b>{done}</b></div><div><span className="m">Remaining</span><b>{c.days - done}</b></div><div><span className="m">Total days</span><b>{c.days}</b></div></div>
            <div className="cal">{Array.from({ length: c.days }, (_, i) => { const row = rows.find((r) => r.day === i + 1); return <span key={i} className={row?.status === 'approved' ? 'ok' : row ? 'now' : ''}>{i + 1}</span>; })}</div>
            {past ? (
              <Link className="b" style={{ display: 'block' }} to={`/result/${c.id}`}>View result</Link>
            ) : <Link className="b" style={{ display: 'block' }} to={`/checkin/${c.id}`}>Check in</Link>}
          </div>
        );
      })}
    </>
  );
}
