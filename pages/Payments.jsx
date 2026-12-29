import { useState } from 'react';
import Art from '../components/Art';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { format } from '../lib/format';
import { supabase, unwrap } from '../lib/supabase';

export default function Payments() {
  const { session } = useAuth();
  const { challenges, loading } = useChallenges();
  const [error, setError] = useState('');
  const payTo = session.user.user_metadata.payout_method ?? 'Telebirr';
  const choose = (payout_method) => supabase.auth.updateUser({ data: { payout_method } }).then(unwrap).catch((e) => setError(e.message));
  const mine = challenges.filter((c) => c.enrolled);
  return (
    <>
      <h1 className="hi">Payments</h1>
      <p className="m">Test mode. No money has been charged or paid.</p>
      <div className="tiles">
        {[[format(mine.reduce((s, c) => s + c.entry_etb, 0)), 'ETB entries'], [0, 'ETB paid'], [mine.length, 'challenges']].map(([v, l]) => <div key={l}><b>{v}</b><span className="m">{l}</span></div>)}
      </div>
      <div className="c">
        <b>Receive rewards on</b>
        <div className="tabs">{['Telebirr', 'CBE Birr'].map((m) => <button key={m} className={m === payTo ? 'on' : ''} onClick={() => choose(m)}>{m}</button>)}</div>
        <p className="m">Account: {session.user.user_metadata.phone ?? 'no phone on file'}</p>
        <p role="alert">{error}</p>
      </div>
      <div className="c"><b>History</b>
        {!loading && !mine.length && <><Art name="done" /><p className="m">No payments yet.</p></>}
        {mine.map((c) => <div className="r" key={c.id}><div><b>{c.title}</b><div className="m">Entry · {c.reference}</div></div><div style={{ textAlign: 'right' }}><b>−{c.entry_etb}</b><br /><span className="tag amber">Test</span></div></div>)}
      </div>
    </>
  );
}
