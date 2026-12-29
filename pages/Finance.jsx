import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useChallenges } from '../hooks/useChallenges';
import { format } from '../lib/format';
import { approvePayout, listApprovals, setCover } from '../services/admin';
import { uploadImage } from '../services/media';

export default function Finance() {
  const { session } = useAuth();
  const { challenges, reload } = useChallenges();
  const [approvals, setApprovals] = useState([]);
  const [message, setMessage] = useState('');
  const fail = (e) => setMessage(e.message);
  const load = useCallback(() => listApprovals().then(setApprovals).catch(fail), []);
  useEffect(() => { load(); }, [load]);
  const change = (id, file) => file && uploadImage('media', session.user.id, file).then((path) => setCover(id, path)).then(() => { setMessage('Cover updated.'); return reload(); }).catch(fail);

  return (
    <>
      <h1 className="hi">Finance</h1>
      <p role="status">{message}</p>
      {challenges.map((c) => {
        const approval = approvals.find((a) => a.challenge_id === c.id);
        const total = c.joined * c.entry_etb;
        return (
          <div className="c" key={c.id}>
            <b>{c.title}</b>
            {[['Contributions', total], ['Commission, 10%', total * 0.1], ['Prize pool, 90%', total * 0.9]].map(([l, v]) => <div className="r" key={l}><span className="m">{l}</span><b>{format(v)} ETB</b></div>)}
            {approval?.second_by ? <span className="tag green">Payout approved twice</span> : <button className="b" onClick={() => approvePayout(c.id).then(load).catch(fail)}>{approval ? 'Give second approval' : 'Give first approval'}</button>}
            <label className="b s" style={{ display: 'block', textAlign: 'center' }}>Change cover<input hidden type="file" accept="image/*" onChange={(e) => change(c.id, e.target.files[0])} /></label>
          </div>
        );
      })}
    </>
  );
}
