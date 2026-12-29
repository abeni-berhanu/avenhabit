import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useChallenges } from '../hooks/useChallenges';
import { coverStyle, format, stepIcon, stepName } from '../lib/format';

export default function ChallengeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { challenges, loading } = useChallenges();
  const [accepted, setAccepted] = useState(false);
  const c = challenges.find((item) => item.id === id);
  if (loading) return <p>Loading…</p>;
  if (!c) return <p>Challenge not found.</p>;

  const how = ['Pay the entry once to join.', 'Check in every day before 11:59 PM, Addis Ababa time.', 'A reviewer checks your proof.', `Complete all ${c.days} days and share the pool.`];
  const rules = [
    ...c.rules.split('\n').filter(Boolean).map((text) => ['Challenge rule', text]),
    ['Miss a day', 'You don’t receive a share.'],
    ['Nobody completes', `Each person gets back ${c.entry_etb * 0.9} ETB.`],
    ['Disqualification', 'Edited, reused or someone else’s evidence.'],
  ];

  return (
    <>
      <Link className="back" to="/explore">‹ Back</Link>
      <div className="lux" style={{ marginTop: 12, ...coverStyle(c) }}>
        <div className="r"><span className="eyebrow">{c.category} · {c.days} days</span>{c.enrolled && <span className="tag green">Joined</span>}</div>
        <h2>{c.title}</h2>
        <p className="m">{c.daily_task} every day. Starts {c.start_date}.</p>
        <div className="lnum">{format(c.pool)}<small>ETB prize pool</small></div>
        <div className="meta">
          <div><span className="m">Entry</span><b>{c.entry_etb} ETB</b></div>
          <div><span className="m">Duration</span><b>{c.days} days</b></div>
          <div><span className="m">Joined</span><b>{format(c.joined)}</b></div>
        </div>
      </div>
      <h2>Your daily check-in</h2>
      <div className="flow">{c.steps.map((s, i) => <div key={i}><em><svg viewBox="0 0 24 24"><path d={stepIcon(s)} /></svg></em><span>{stepName(s)}</span></div>)}</div>
      <h2>How it works</h2>
      <ol className="line">{how.map((t) => <li key={t}>{t}</li>)}</ol>
      <h2>Rules</h2>
      <div className="c">{rules.map(([title, text]) => <div className="rule" key={title + text}><b>{title}</b><span className="m">{text}</span></div>)}</div>
      <div style={{ height: 90 }} />
      <div className="cta">
        {c.enrolled ? <div><Link className="b" style={{ display: 'block', textAlign: 'center' }} to={`/checkin/${c.id}`}>Check in</Link></div> : <>
          <label><input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /> I accept the rules and financial conditions</label>
          <button className="b" disabled={!accepted} onClick={() => navigate(`/pay/${c.id}`)}>Join for {c.entry_etb} ETB</button>
        </>}
      </div>
    </>
  );
}
