import { Link } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';

export default function ChallengeList({ title, onlyMine = false }) {
  const { challenges, loading, error } = useChallenges();
  const list = onlyMine ? challenges.filter((c) => c.enrolled) : challenges;
  return (
    <>
      <h1>{title}</h1>
      {loading && <p>Loading…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !list.length && <p className="c">Nothing here yet.</p>}
      {list.map((c) => (
        <Link key={c.id} to={onlyMine ? `/checkin/${c.id}` : `/challenges/${c.id}`} className="lux chal" style={{ display: 'block' }}>
          <span className="eyebrow">{c.enrolled ? 'Joined' : c.category} · {c.days} days</span>
          <h2>{c.title}</h2>
          <p className="m">{c.daily_task}</p>
          <div className="r"><b>{c.pool.toLocaleString()} ETB pool</b><span className="m">{c.entry_etb} ETB entry</span></div>
        </Link>
      ))}
    </>
  );
}
