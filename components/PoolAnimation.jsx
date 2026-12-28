import { useEffect, useState } from 'react';
import { format } from '../lib/format';

export default function PoolAnimation({ title, pool, added }) {
  const [value, setValue] = useState(pool - added);
  useEffect(() => {
    let frame;
    let start;
    const step = (time) => {
      start ??= time;
      const progress = Math.min(Math.max((time - start - 500) / 1400, 0), 1);
      setValue(Math.round(pool - added + added * progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [pool, added]);
  return (
    <>
      <div className="art live mid">
        <svg viewBox="0 0 240 240">
          <path d="M62 112h116l-12 88q-2 12-14 12H88q-12 0-14-12z" stroke="#fff" strokeWidth="5" />
          <path d="M52 112h136" stroke="#fff" strokeWidth="6" />
          {[92, 120, 148, 106, 134].map((x, i) => <circle key={x} className="coin" style={{ animationDelay: `${i * 0.22}s` }} cx={x} cy="40" r="13" fill="#047857" stroke="#34D399" strokeWidth="3" />)}
        </svg>
      </div>
      <div className="eyebrow">{title} prize pool</div>
      <div className="lnum">{format(value)}<small>ETB</small></div>
      <p className="m">+{added} ETB from your entry</p>
    </>
  );
}
