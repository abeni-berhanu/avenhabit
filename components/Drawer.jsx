import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/format';
import { signOut } from '../services/auth';

const user = 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21a8 8 0 0116 0';
const items = [
  ['/profile', 'Profile', user],
  ['/mine', 'My challenges', 'm5 12 5 5 9-10'],
  ['/payments', 'Payments', 'M4 6h15v3h2v11H4z'],
  ['/progress?view=history', 'History', 'M12 4a8 8 0 100 16 8 8 0 000-16zm0 4v4l3 2'],
  ['/info/settings', 'Settings', 'M4 7h10m4 0h2M4 17h4m4 0h8M16 5v4M10 15v4'],
  ['/info/terms', 'Terms and conditions', 'M6 3h12v18H6zm3 6h6m-6 4h6'],
  ['/info/help', 'Help and support', 'M12 3a9 9 0 100 18 9 9 0 000-18zm-2.5 7a2.5 2.5 0 113 2.400V14m0 3h.1'],
];
const Icon = ({ d }) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;

export default function Drawer({ profile, onClose }) {
  const links = profile?.role === 'admin' ? [...items, ['/admin', 'Admin', 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z']] : items;
  return (
    <aside className="drawer" aria-label="Account menu">
      <button type="button" className="x" aria-label="Close menu" onClick={onClose}>✕</button>
      <span className="eyebrow">Account</span>
      <div className="who"><span className="av">{profile?.avatar ? <img src={mediaUrl(profile.avatar)} alt="" /> : profile?.full_name?.[0]?.toUpperCase()}</span><b>{profile?.full_name}</b></div>
      {links.map(([to, label, d]) => <Link key={to} to={to} onClick={onClose}><Icon d={d} />{label}</Link>)}
      <button onClick={signOut}><Icon d="M10 4H5v16h5m4-4 4-4-4-4m4 4H9" />Log out</button>
    </aside>
  );
}
