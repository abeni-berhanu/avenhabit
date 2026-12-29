import { Link } from 'react-router-dom';
import Art from '../components/Art';
import { useChallenges } from '../hooks/useChallenges';
import { useMySubmissions } from '../hooks/useMySubmissions';
import { coverStyle, todayStatus } from '../lib/format';

export default function MyChallenges() {
  const { challenges, loading } = useChallenges();
  const rows = useMySubmissions();
  const mine = challenges.filter((c) => c.enrolled);
  const due = mine.filter((c) => ['blue', 'red'].includes(todayStatus(c, rows)[0]) && todayStatus(c, rows)[1] !== 'Not started').length;
  return (
    <>
      <span className="eyebrow">Closes 11:59 PM, Addis Ababa</span>
      <h1 className="hi">Check in</h1>
      {!loading && !mine.length ? <div className="lux" style={{ textAlign: 'center' }}><Art name="book" /><p>Join a challenge first.</p><Link className="gold" to="/explore">Explore challenges</Link></div>
        : <p className="m">{due ? `${due} still due today` : 'Nothing due right now'}</p>}
      {mine.map((c) => {
        const [color, label, sent] = todayStatus(c, rows);
        return (
          <Link key={c.id} to={`/checkin/${c.id}`} className="lux chal" style={coverStyle(c)}>
            <span className={`tag ${color}`}>{label}</span>
            <h2>{c.title}</h2><p className="m">{c.daily_task}</p>
            <div className="segs">{c.steps.map((s, i) => <i key={i} className={sent ? 'on' : ''} />)}</div>
            <div className="r m"><span>{c.steps.length} steps</span><span className="go">Open →</span></div>
          </Link>
        );
      })}
    </>
  );
}
