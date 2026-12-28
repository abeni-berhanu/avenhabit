import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createChallenge } from '../services/challenges';

const fields = [['title', 'Title'], ['daily_task', 'Daily task'], ['category', 'Category'], ['entry_etb', 'Entry, ETB', 'number'], ['days', 'Number of days', 'number'], ['start_date', 'Start date', 'date']];

export default function AdminNewChallenge() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    const { minutes, ...values } = Object.fromEntries(new FormData(e.target));
    const steps = [{ type: 'photo' }, ...(minutes ? [{ type: 'timer', minutes: Number(minutes) }] : [])];
    createChallenge({ ...values, steps }).then(() => navigate('/')).catch((err) => setError(err.message));
  }

  return (
    <form onSubmit={submit}>
      <h1>New challenge</h1>
      {fields.map(([name, label, type = 'text']) => <label key={name}>{label}<input name={name} type={type} required /></label>)}
      <label>Timer minutes (optional)<input name="minutes" type="number" min="1" /></label>
      <label>Rules<textarea name="rules" rows={4} /></label>
      <p role="alert">{error}</p>
      <button className="b">Publish</button>
    </form>
  );
}
