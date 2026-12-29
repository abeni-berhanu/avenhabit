import { useCallback, useEffect, useState } from 'react';
import { listLog, listPeople, setSuspended } from '../services/admin';

export default function People() {
  const [people, setPeople] = useState([]);
  const [log, setLog] = useState([]);
  const [error, setError] = useState('');
  const load = useCallback(() => Promise.all([listPeople(), listLog()]).then(([p, l]) => { setPeople(p); setLog(l); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <h1 className="hi">People</h1>
      <p role="alert">{error}</p>
      {people.map((p) => (
        <div className="c r" key={p.id}>
          <div><b>{p.full_name}</b><br /><span className={`tag ${p.suspended ? 'red' : 'green'}`}>{p.suspended ? 'Suspended' : p.role}</span></div>
          {p.role !== 'admin' && <button className="pill" onClick={() => setSuspended(p.id, !p.suspended).then(load).catch((e) => setError(e.message))}>{p.suspended ? 'Restore' : 'Suspend'}</button>}
        </div>
      ))}
      <h2>Activity log</h2>
      <div className="c">{log.map((l) => <p key={l.id} className="m">{new Date(l.at).toLocaleString()}: {l.action}</p>)}</div>
    </>
  );
}
