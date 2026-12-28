import { useRef, useState } from 'react';
import { getSlides } from '../lib/slides';

const slides = getSlides();

export default function Onboarding({ onDone }) {
  const [index, setIndex] = useState(0);
  const track = useRef(null);
  const last = index === slides.length - 1;
  const next = () => (last ? onDone() : track.current.scrollTo({ left: (index + 1) * track.current.clientWidth, behavior: 'smooth' }));
  return (
    <main>
      <div className="onb">
        <button className="back" style={{ alignSelf: 'flex-end' }} onClick={onDone}>Skip</button>
        <div className="slides" ref={track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {slides.map(([label, title, text, art], i) => (
            <section key={label} className={i === index ? 'live' : ''}>
              <div className="art"><svg viewBox="0 0 240 240" dangerouslySetInnerHTML={{ __html: art }} /></div>
              <span className="eyebrow">{label}</span><h1>{title}</h1><p className="m">{text}</p>
            </section>
          ))}
        </div>
        <div className="dots">{slides.map((s, i) => <i key={s[0]} className={i === index ? 'on' : ''} />)}</div>
        <button className="gold" onClick={next}>{last ? 'Get started' : 'Next'}</button>
      </div>
    </main>
  );
}
