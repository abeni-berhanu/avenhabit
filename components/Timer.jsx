import { useEffect, useRef, useState } from 'react';

const nextCheck = () => Date.now() + (240 + Math.random() * 360) * 1000;

export default function Timer({ minutes, canSkip, onStart, onDone }) {
  const [now, setNow] = useState(Date.now());
  const [run, setRun] = useState(null);
  const askedAt = useRef(null);
  const start = () => onStart().then(() => { askedAt.current = null; setNow(Date.now()); setRun({ end: Date.now() + minutes * 60000 + 2000, check: nextCheck() }); });
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= run.end) { clearInterval(id); onDone(); }
      else if (time >= run.check) {
        askedAt.current ??= time;
        if (time - askedAt.current > 60000) { setRun(null); askedAt.current = null; }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [run]);
  const left = run ? Math.max(0, Math.ceil((run.end - now) / 1000)) : minutes * 60;
  return (
    <>
      <div className="lnum">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
      {!run && <><p className="m">If you miss an “I’m still here” check for a minute, the timer restarts.</p><button className="b" onClick={start}>Start timer</button></>}
      {run && now >= run.check && <button className="b" onClick={() => { askedAt.current = null; setRun({ ...run, check: nextCheck() }); }}>I’m still here</button>}
      {canSkip && <button className="b s" onClick={onDone}>Skip timer (admin testing)</button>}
    </>
  );
}
