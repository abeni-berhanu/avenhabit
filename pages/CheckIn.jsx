import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase, unwrap } from '../lib/supabase';
import Timer from '../components/Timer';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { format, mediaUrl, stepName } from '../lib/format';
import { uploadImage } from '../services/media';
import { getDailyCode, listMySubmissions, startTimer, submitCheckin } from '../services/submissions';

export default function CheckIn() {
  const { id } = useParams();
  const { session, profile } = useAuth();
  const { challenges, loading } = useChallenges();
  const [proof, setProof] = useState([]);
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState('');
  const fail = (e) => setMessage(e.message);
  const load = useCallback(() => listMySubmissions(session.user.id).then((all) => setRows(all.filter((r) => r.challenge_id === id))).catch(fail), [id]);
  useEffect(() => { load(); getDailyCode(id).then(setCode).catch(fail); }, [load, id]);
  const c = challenges.find((item) => item.id === id);
  const draft = `proof-${session.user.id}-${id}-${new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' })}`;
  useEffect(() => { setProof(JSON.parse(localStorage.getItem(draft) ?? '[]')); }, [draft]);
  if (loading) return <p>Loading…</p>;
  if (!c?.enrolled) return <p>Join this challenge first.</p>;

  const today = Math.floor((new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' })) - new Date(c.start_date)) / 86400000) + 1;
  const row = rows.find((r) => r.day === today);
  const locked = row && row.status !== 'rejected';
  const add = (value) => { setMessage(''); setProof((p) => { const next = [...p, value]; localStorage.setItem(draft, JSON.stringify(next)); return next; }); };
  const clear = () => { localStorage.removeItem(draft); setProof([]); };
  const finish = () => supabase.rpc('test_finish', { p_challenge: id }).then(unwrap).then(() => window.location.assign(`/result/${id}`)).catch(fail);
  const photo = async (e) => { const file = e.target.files[0]; if (file) uploadImage('evidence', session.user.id, file).then(add).catch(fail); };
  const locate = () => navigator.geolocation.getCurrentPosition((p) => add(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`), fail);

  const control = (s, i) => {
    if (s.type === 'timer') return <Timer key={i} minutes={s.minutes} canSkip={profile?.role === 'admin'} onStart={() => startTimer(id, i).catch((e) => { fail(e); throw e; })} onDone={() => add('timer')} />;
    if (s.type === 'location') return <><button className="b" onClick={locate}>Share my location</button>{profile?.role === 'admin' && <button className="b s" onClick={() => add('9.03000, 38.74000')}>Sample location (admin testing)</button>}</>;
    if (s.type === 'note') return <><textarea rows={4} placeholder="At least 20 characters" value={note} onChange={(e) => setNote(e.target.value)} /><button className="b" disabled={note.trim().length < 20} onClick={() => { add(note); setNote(''); }}>Save summary</button></>;
    return <><p className="m">Write today’s code on paper and include it.{s.type === 'steps' && ` Show ${format(s.target)} steps.`}</p><label className="b" style={{ display: 'block', textAlign: 'center' }}>Open camera<input hidden type="file" accept="image/*" capture="environment" onChange={photo} /></label></>;
  };

  return (
    <>
      <div className="lux"><span className="eyebrow">Checking in for</span><h2>{c.title}</h2><div className="m">Day {today} of {c.days}, closes 11:59 PM Addis Ababa</div></div>
      <div className="c"><div className="m">Today’s code</div><div className="lnum">{code}</div></div>
      {locked ? <p className="c">{row.status === 'approved' ? 'Today is approved.' : 'Submitted. Staff are reviewing it.'}</p> : <>
        {row && <p className="c">Rejected: {row.review_reason}. Please check in again.</p>}
        {c.steps.map((s, i) => (
          <div key={i} className={`c ${i === proof.length ? 'cur' : i > proof.length ? 'wait' : ''}`}>
            <span className={`tag ${i < proof.length ? 'green' : 'blue'}`}>{i < proof.length ? '✓ Done' : `Step ${i + 1}`}</span>
            <p><b>{stepName(s)}</b></p>
            {i === proof.length && s.example && <div className="ex"><img src={mediaUrl(s.example)} alt="Example" /><span className="m">Like this example</span></div>}
            {i === proof.length && control(s, i)}
          </div>
        ))}
        <button className="b" disabled={proof.length !== c.steps.length} onClick={() => submitCheckin(id, proof).then(() => { clear(); return load(); }).catch((e) => { clear(); fail(e); })}>Submit check-in</button>
      </>}
      <p role="alert">{message}</p>
      {profile?.role === 'admin' && <button className="b s" onClick={finish}>Skip to final result (admin testing)</button>}
    </>
  );
}
