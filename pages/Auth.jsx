import { useState } from 'react';
import { signIn, signUp } from '../services/auth';

export default function Auth() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await (isNew ? signUp : signIn)(Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <form onSubmit={submit}>
        <span className="eyebrow">AVEN Habits</span>
        <h1>{isNew ? 'Create your account' : 'Welcome back'}</h1>
        {isNew && <>
          <label>Full name<input name="full_name" placeholder="Your name" required /></label>
          <label>Date of birth (18 or older)<input name="date_of_birth" type="date" required /></label>
        </>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength={8} required /></label>
        <p role="alert">{error}</p>
        <button className="b">{isNew ? 'Create account' : 'Sign in'}</button>
        <button type="button" className="b s" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'Create an account'}</button>
      </form>
    </main>
  );
}
