import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';
import { joinChallenge } from '../services/challenges';

export default function ChallengeDetails() {
  const { id } = useParams();
  const { challenges, loading, reload } = useChallenges();
  const [error, setError] = useState('');
  const c = challenges.find((item) => item.id === id);
  if (loading) return <p>Loading…</p>;
  if (!c) return <p>Challenge not found.</p>;

  const join = () => joinChallenge(c.id).then(reload).catch((e) => setError(e.message));

  return (
    <>
      <div className="lux"><span className="eyebrow">{c.category} · {c.days} days</span><h2>{c.title}</h2><div className="lnum">{c.pool.toLocaleString()}<small>ETB prize pool</small></div></div>
      <div className="c">
        <p><b>{c.daily_task}</b></p>
        <p>Starts {c.start_date}</p>
        <p style={{ whiteSpace: 'pre-line' }}>{c.rules}</p>
      </div>
      <div className="c"><p>Entry: {c.entry_etb} ETB</p><p>Prize pool share: {c.entry_etb * 0.9} ETB</p><p>AVEN commission: {c.entry_etb * 0.1} ETB</p><p className="m">Test mode. No money is charged.</p></div>
      <p role="alert">{error}</p>
      <button className="b" disabled={c.enrolled} onClick={join}>{c.enrolled ? 'Joined' : 'Accept rules and join'}</button>
    </>
  );
}
