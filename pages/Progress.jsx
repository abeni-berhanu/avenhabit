import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { getResult } from '../services/challenges';
import { listMySubmissions } from '../services/submissions';

export default function Progress() {
  const { session } = useAuth();
  const { challenges, loading } = useChallenges();
  const [data, setData] = useState({ rows: [], results: {} });
  const [past, setPast] = useState(false);
  const mine = challenges.filter((c) => c.enrolled);

  useEffect(() => {
    if (loading) return;
    Promise.all([listMySubmissions(session.user.id), Promise.all(mine.map(async (c) => [c.id, await getResult(c.id)]))])
      .then(([rows, results]) => setData({ rows, results: Object.fromEntries(results) }))
      .catch(console.error);
  }, [loading]);

  const list = mine.filter((c) => Boolean(data.results[c.id]?.final) === past);
  return (
    <>
      <div className="r"><h1 className="hi">{past ? 'History' : 'Progress'}</h1><button className="pill mini" onClick={() => setPast(!past)}>{past ? 'Active' : 'History'}</button></div>
      {!list.length && <p className="c">Nothing here yet.</p>}
      {list.map((c) => {
        const rows = data.rows.filter((r) => r.challenge_id === c.id);
        const done = rows.filter((r) => r.status === 'approved').length;
        const percent = Math.round((100 * done) / c.days);
        const result = data.results[c.id];
        return (
          <div className="lux prog" key={c.id} style={{ textAlign: 'center', margin: '14px 0' }}>
            <h2>{c.title}</h2>
            <div className="ring">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" /><circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${percent} 100`} style={{ stroke: '#34D399', opacity: percent ? 1 : 0 }} /></svg>
              <div><b>{percent}%</b><span className="m">{done} of {c.days} days</span></div>
            </div>
            {past ? (
              <>
                <span className={`tag ${result.completed ? 'green' : 'red'}`}>{result.completed ? 'Completed' : 'Failed'}</span>
                <p>{result.completed ? `Your share: ${result.reward} ETB (not paid in test mode)` : result.winners ? 'No share this time.' : `Refund due: ${result.refund} ETB (test mode)`}</p>
              </>
            ) : <Link className="b" style={{ display: 'block' }} to={`/checkin/${c.id}`}>Check in</Link>}
          </div>
        );
      })}
    </>
  );
}
