import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';
import { format } from '../lib/format';
import { getResult } from '../services/challenges';

export default function Result() {
  const { id } = useParams();
  const { challenges, loading } = useChallenges();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { getResult(id).then(setResult).catch((e) => setError(e.message)); }, [id]);
  const c = challenges.find((item) => item.id === id);
  if (error) return <p role="alert">{error}</p>;
  if (loading || !result) return <p>Loading…</p>;
  if (!c?.enrolled || !result.final) return <p className="c">Results are not ready yet.</p>;
  const amount = result.completed ? result.reward : result.winners ? 0 : result.refund;
  return (
    <>
      <Link className="back" to="/progress?view=history">‹ Back</Link>
      <div className="lux" style={{ textAlign: 'center' }}>
        <span className={`tag ${result.completed ? 'green' : 'red'}`}>{result.completed ? 'Completed' : 'Failed'}</span>
        <h2>{c.title}</h2>
        <div className="lnum">{format(amount)}<small>ETB</small></div>
        <p className="m">{result.completed ? 'Your share of the prize pool' : result.winners ? 'No share this time' : 'Your refund'}</p>
      </div>
      <div className="c">
        {[['Participants', c.joined], ['Completed', result.winners], ['Prize pool', `${format(c.pool)} ETB`], ['Reference', c.reference]].map(([l, v]) => <div className="r" key={l}><span className="m">{l}</span><b>{v}</b></div>)}
      </div>
      <p className="m">Test mode. No money is sent.</p>
    </>
  );
}
