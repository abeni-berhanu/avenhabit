import { useState } from 'react';
import Art from '../components/Art';
import Logo from '../components/Logo';
import { signIn, signUp } from '../services/auth';

const codes = ['+251', '+254', '+253', '+249', '+971', '+966', '+44', '+1'];

export default function Auth() {
  const [isNew, setNew] = useState(true);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const { code, phone, ...values } = Object.fromEntries(new FormData(e.target));
    try {
      await (isNew ? signUp({ ...values, phone: `${code} ${phone}` }) : signIn(values));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <form onSubmit={submit}>
        <div style={{ textAlign: 'center' }}><Logo size={44} /></div>
        <Art name="phone" />
        <span className="eyebrow">{isNew ? 'Start your first habit' : 'AVEN Habits'}</span>
        <h1 className="hi">{isNew ? 'Create your account' : 'Welcome back'}</h1>
        {isNew && <>
          <label>Full name<input name="full_name" placeholder="Your name" required /></label>
          <label>Phone number</label>
          <div className="phone"><select name="code" aria-label="Country code">{codes.map((c) => <option key={c}>{c}</option>)}</select><input name="phone" type="tel" placeholder="9__ ___ ___" aria-label="Phone number" required /></div>
          <label>Date of birth<input name="date_of_birth" type="date" required /></label>
        </>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength={8} required /></label>
        {isNew && <label><input type="checkbox" required /> I accept the Terms and Privacy Policy</label>}
        <p role="alert">{error}</p>
        <button className="b">{isNew ? 'Create account' : 'Sign in'}</button>
        <button type="button" className="b s" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'Create an account'}</button>
      </form>
    </main>
  );
}
