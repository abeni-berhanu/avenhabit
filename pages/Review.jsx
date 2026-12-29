import { useCallback, useEffect, useState } from 'react';
import { listPending, reviewSubmission } from '../services/submissions';

export default function Review() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => listPending().then(setRows).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  function review(id, status) {
    const reason = status === 'rejected' ? window.prompt('Reason for rejection') : null;
    if (status === 'rejected' && !reason?.trim()) return;
    reviewSubmission(id, status, reason).then(load).catch((e) => setError(e.message));
  }

  return (
    <>
      <h1>Review queue</h1>
      <p role="alert">{error}</p>
      {rows && !rows.length && <p className="c">Nothing to review.</p>}
      {rows?.map((row) => (
        <div className="c" key={row.id}>
          <p><b>{row.name}</b><br />{row.title}, day {row.day}</p>
          <p className="m">Code to look for: {row.proof.code}</p>
          {row.items.map((item, i) => <div key={i}><p><b>{item.step.label || item.step.type}</b></p>{item.url ? <img src={item.url} alt="Evidence" /> : <p className="m">{item.value}</p>}</div>)}
          <button className="b" onClick={() => review(row.id, 'approved')}>Approve</button>
          <button className="b s" onClick={() => review(row.id, 'rejected')}>Reject</button>
        </div>
      ))}
    </>
  );
}
