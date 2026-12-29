import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PoolAnimation from '../components/PoolAnimation';
import { useChallenges } from '../hooks/useChallenges';
import { joinChallenge } from '../services/challenges';

export default function Payment() {
  const { id } = useParams();
  const { challenges, loading } = useChallenges();
  const [method, setMethod] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const c = challenges.find((item) => item.id === id);
  if (loading) return <p>Loading…</p>;
  if (!c) return <p>Challenge not found.</p>;
  const share = c.entry_etb * 0.9;

  const pay = () => {
    setBusy(true);
    joinChallenge(c.id, method).then((reference) => setReceipt({ pool: c.pool + share, reference })).catch((e) => { setError(e.message); setBusy(false); });
  };

  if (receipt) return (
    <div style={{ textAlign: 'center' }}>
      <PoolAnimation title={c.title} pool={receipt.pool} added={share} />
      <span className="tag green">You’re in</span>
      <p className="m">Test payment with {method}. No money was charged.<br />Reference {receipt.reference}</p>
      <Link className="b" style={{ display: 'block' }} to={`/checkin/${c.id}`}>Go to check-in</Link>
      <Link className="b s" style={{ display: 'block' }} to="/">Back to home</Link>
    </div>
  );

  return (
    <>
      <Link className="back" to={`/challenges/${c.id}`}>‹ Back</Link>
      <h1 className="hi">Payment</h1>
      <div className="lux">
        <span className="eyebrow">{c.title}</span>
        <div className="lnum">{c.entry_etb}<small>ETB</small></div>
        <div className="r"><span className="m">To prize pool, 90%</span><b>{share} ETB</b></div>
        <div className="r"><span className="m">AVEN commission, 10%</span><b>{c.entry_etb * 0.1} ETB</b></div>
        <div className="split"><i /><i /></div>
      </div>
      <h2>Pay with</h2>
      {[['Telebirr', 'tb'], ['CBE Birr', 'CBE']].map(([name, mark]) => (
        <button key={name} className={`c pm ${method === name ? 'sel' : ''}`} aria-pressed={method === name} onClick={() => setMethod(name)}><em>{mark}</em><b>{name}</b><span className="dot" /></button>
      ))}
      <p role="alert">{error}</p>
      <button className="gold" disabled={!method || busy || c.enrolled} onClick={pay}>{c.enrolled ? 'Already joined' : method ? `Pay ${c.entry_etb} ETB with ${method}` : 'Choose a payment method'}</button>
      <p className="m" style={{ textAlign: 'center' }}>Test mode. No money is charged.</p>
    </>
  );
}
