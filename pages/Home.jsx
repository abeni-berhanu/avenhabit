import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { useMySubmissions } from '../hooks/useMySubmissions';
import { coverStyle, format, todayStatus } from '../lib/format';

export default function Home() {
  const { profile } = useAuth();
  const { challenges, error } = useChallenges();
  const rows = useMySubmissions();
  const joined = challenges.filter((c) => c.enrolled);
  const mine = joined.find((c) => ['blue', 'red'].includes(todayStatus(c, rows)[0])) ?? joined[0];
  const open = challenges.filter((c) => !c.enrolled);
  const total = challenges.reduce((sum, c) => sum + c.pool, 0);
  return (
    <>
      <span className="eyebrow">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <h1 className="hi">Hello, <em>{profile?.full_name.split(' ')[0]}</em></h1>
      <p role="alert">{error}</p>
      <div className="lux">
        <span className="eyebrow">{mine ? todayStatus(mine, rows)[1] : 'Open prize pools'}</span>
        {mine && <><h2>{mine.title}</h2><p className="m">{mine.daily_task}</p></>}
        <div className="lnum">{format(mine ? mine.pool : total)}<small>{mine ? 'ETB pool' : 'ETB'}</small></div>
        {!mine && <p className="m">Pick a challenge. Finish every day. Share the pool.</p>}
        <Link className="gold" to={mine ? `/checkin/${mine.id}` : '/explore'}>{mine ? 'Check in now' : 'Explore challenges'} →</Link>
      </div>
      {joined.length > 1 && <>
        <h2>Your challenges</h2>
        {joined.map((c) => <Link key={c.id} to={`/challenges/${c.id}`} className="c r"><div><span className={`tag ${todayStatus(c, rows)[0]}`}>{todayStatus(c, rows)[1]}</span><br /><b>{c.title}</b></div><span>›</span></Link>)}
      </>}
      {open.length > 0 && <>
        <div className="r"><h2>Discover</h2><Link className="back" to="/explore">See all</Link></div>
        <div className="rail">
          {open.map((c) => (
            <Link key={c.id} to={`/challenges/${c.id}`} className="tile" style={coverStyle(c)}>
              <em>{c.title.replace(/^\d+-Day /, '')[0]}</em><span className="eyebrow">{c.days} days</span><b>{c.title}</b><span className="m">{c.entry_etb} ETB entry</span><span className="pool">{format(c.pool)} ETB</span>
            </Link>
          ))}
        </div>
      </>}
    </>
  );
}
