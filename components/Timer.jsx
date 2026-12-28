import { useEffect, useState } from 'react';

export default function Timer({ minutes, onDone }) {
  const [endsAt, setEndsAt] = useState(null);
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(seconds);
      if (!seconds) { clearInterval(id); onDone(); }
    }, 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  return (
    <div className="c">
      <b>Focus timer</b>
      <div className="lnum">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
      {!endsAt && <button className="b" onClick={() => setEndsAt(Date.now() + left * 1000)}>Start timer</button>}
      <button className="b s" onClick={onDone}>Skip timer (testing)</button>
    </div>
  );
}
