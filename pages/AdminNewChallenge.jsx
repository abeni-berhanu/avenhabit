import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { methods, stepName } from '../lib/format';
import { createChallenge } from '../services/challenges';
import { uploadImage } from '../services/media';

const fields = [['title', 'Title'], ['daily_task', 'Daily task'], ['category', 'Category'], ['entry_etb', 'Entry, ETB', 'number'], ['days', 'Number of days', 'number'], ['start_date', 'Start date', 'date']];

export default function AdminNewChallenge() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [steps, setSteps] = useState([]);
  const [type, setType] = useState('photo');
  const [amount, setAmount] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState('');
  const [example, setExample] = useState(null);
  const pick = (e) => e.target.files[0] && uploadImage('media', session.user.id, e.target.files[0]).then(setExample).catch((err) => setError(err.message));
  const needsAmount = type === 'timer' || type === 'steps';

  function add() {
    if (needsAmount && !(Number(amount) > 0)) return setError('Enter the minutes or step target.');
    setSteps([...steps, { type, label: label.trim(), ...(example && { example }), ...(type === 'timer' && { minutes: Math.round(amount) }), ...(type === 'steps' && { target: Math.round(amount) }) }]);
    setLabel(''); setAmount(''); setExample(null); setError('');
  }
  const up = (i) => setSteps(steps.map((s, n) => (n === i - 1 ? steps[i] : n === i ? steps[i - 1] : s)));

  async function submit(e) {
    e.preventDefault();
    if (!steps.length) return setError('Add at least one proof method.');
    const { cover, ...values } = Object.fromEntries(new FormData(e.target));
    try {
      await createChallenge({ ...values, steps, cover: cover.size ? await uploadImage('media', session.user.id, cover) : null });
      navigate('/admin');
    } catch (err) { setError(err.message); }
  }

  return (
    <form onSubmit={submit}>
      <h1 className="hi">New challenge</h1>
      {fields.map(([name, text, kind = 'text']) => <label key={name}>{text}<input name={name} type={kind} required /></label>)}
      <label>Rules, one per line<textarea name="rules" rows={4} /></label>
      <label>Cover photo (optional)<input name="cover" type="file" accept="image/*" /></label>
      <div className="c">
        <b>Proof methods, in order</b>
        {steps.map((s, i) => <div className="r" key={i}><span>{i + 1}. {stepName(s)}</span><span>{i > 0 && <button type="button" onClick={() => up(i)}>↑</button>}<button type="button" onClick={() => setSteps(steps.filter((_, n) => n !== i))}>✕</button></span></div>)}
        <select id="mt" value={type} onChange={(e) => setType(e.target.value)}>{Object.entries(methods).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input placeholder="Step title, e.g. Start photo" value={label} onChange={(e) => setLabel(e.target.value)} />
        {needsAmount && <input type="number" min="1" placeholder={type === 'timer' ? 'Minutes' : 'Step target'} value={amount} onChange={(e) => setAmount(e.target.value)} />}
        <label className="b s" style={{ display: 'block', textAlign: 'center' }}>{example ? '✓ Example added' : 'Example photo (optional)'}<input hidden type="file" accept="image/*" onChange={pick} /></label>
        <button type="button" className="b s" onClick={add}>Add method</button>
      </div>
      <p role="alert">{error}</p>
      <button className="b">Publish</button>
    </form>
  );
}
