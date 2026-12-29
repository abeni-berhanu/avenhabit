import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';
import { coverStyle, format } from '../lib/format';

export default function Explore() {
  const { challenges, loading, error } = useChallenges();
  const [filter, setFilter] = useState('All');
  const categories = ['All', ...new Set(challenges.map((c) => c.category))];
  const list = challenges.filter((c) => filter === 'All' || c.category === filter);
  return (
    <>
      <span className="eyebrow">{loading ? 'Loading' : `${list.length} challenges`}</span>
      <h1 className="hi">Challenges</h1>
      <p role="alert">{error}</p>
      <div className="tabs">{categories.map((k) => <button key={k} className={k === filter ? 'on' : ''} onClick={() => setFilter(k)}>{k}</button>)}</div>
      {list.map((c) => (
        <Link key={c.id} to={`/challenges/${c.id}`} className="lux chal" style={coverStyle(c)}>
          <div className="r"><span className="eyebrow">{c.category} · {c.days} days</span>{c.enrolled && <span className="tag green">Joined</span>}</div>
          <h2>{c.title}</h2>
          <p className="m">{c.daily_task}</p>
          <div className="meta">
            <div><span className="m">Prize pool</span><b>{format(c.pool)} ETB</b></div>
            <div><span className="m">Entry</span><b>{c.entry_etb} ETB</b></div>
            <div><span className="m">Joined</span><b>{format(c.joined)}</b></div>
          </div>
          <span className="go">{c.enrolled ? 'View challenge' : 'View and join'} →</span>
        </Link>
      ))}
    </>
  );
}
