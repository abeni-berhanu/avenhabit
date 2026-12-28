import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Timer from '../components/Timer';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { listMySubmissions, submitCheckin } from '../services/submissions';

export default function CheckIn() {
  const { id } = useParams();
  const { session } = useAuth();
  const { challenges, loading } = useChallenges();
  const [rows, setRows] = useState([]);
  const [file, setFile] = useState(null);
  const [timed, setTimed] = useState(false);
  const [message, setMessage] = useState('');
  const c = challenges.find((item) => item.id === id);
  const load = useCallback(() => listMySubmissions(session.user.id).then((all) => setRows(all.filter((r) => r.challenge_id === id))).catch((e) => setMessage(e.message)), [id, session.user.id]);
  useEffect(() => { load(); }, [load]);

  if (loading) return <p>Loading…</p>;
  if (!c?.enrolled) return <p>Join this challenge first.</p>;
  const timer = c.steps.find((s) => s.type === 'timer');
  const approved = rows.filter((r) => r.status === 'approved').length;
  const send = () => {
    setMessage('Uploading…');
    submitCheckin(session.user.id, id, file).then(() => { setFile(null); setMessage('Submitted for review.'); return load(); }).catch((e) => setMessage(e.message));
  };

  return (
    <>
      <span className="eyebrow">Checking in for</span>
      <h1>{c.title}</h1>
      <p className="m">{c.daily_task}. Closes 11:59 PM, Addis Ababa time.</p>
      {timer && <Timer minutes={timer.minutes} onDone={() => setTimed(true)} />}
      <label className="b s" style={{ textAlign: 'center' }}>{file ? 'Photo ready. Retake' : 'Take photo'}<input hidden type="file" accept="image/*" capture="environment" onChange={(e) => setFile(e.target.files[0])} /></label>
      <button className="b" disabled={!file || (timer && !timed)} onClick={send}>Submit check-in</button>
      <p role="status">{message}</p>
      <h2>Progress: {approved} of {c.days} days</h2>
      <div className="cal">{Array.from({ length: c.days }, (_, i) => {
        const row = rows.find((r) => r.day === i + 1);
        return <span key={i} className={row?.status === 'approved' ? 'ok' : row ? 'now' : ''}>{i + 1}</span>;
      })}</div>
      {rows.map((r) => <p key={r.id} className="m">Day {r.day}: {r.status}{r.review_reason && `, ${r.review_reason}`}</p>)}
    </>
  );
}
