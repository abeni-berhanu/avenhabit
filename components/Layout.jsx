import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/auth';

const icons = {
  Home: 'M3 11 12 4l9 7v9h-6v-6H9v6H3z',
  Progress: 'M5 20v-8m7 8V4m7 16v-5',
  Admin: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',
  Explore: 'M11 4a7 7 0 100 14 7 7 0 000-14zm5 12 4 4',
  'Check in': 'M4 8h4l2-3h4l2 3h4v11H4zm8 2a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
  Create: 'M12 5v14M5 12h14',
  Review: 'm5 12 5 5 9-10',
};

export default function Layout() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const tabs = [['/', 'Home'], ['/explore', 'Explore'], ['/mine', 'Check in'], ['/progress', 'Progress']];
  if (profile?.role === 'admin') tabs.push(['/admin', 'Admin']);
  const focused = pathname.startsWith('/challenges/') || pathname.startsWith('/pay/');
  return (
    <>
      <main key={pathname}>
        {!focused && <header className="top">
          <b>AVEN <span style={{ color: '#108981' }}>HABITS</span></b>
          <button className="av" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen(!open)}>{profile?.full_name?.[0]?.toUpperCase()}</button>
          {open && <div className="pop" id="pop"><div><b>{profile?.full_name}</b></div><Link to="/mine" onClick={() => setOpen(false)}>My challenges</Link><button onClick={signOut}>Log out</button></div>}
        </header>}
        <Outlet />
      </main>
      <nav style={{ display: focused ? 'none' : undefined }}>
        {tabs.map(([to, label]) => (
          <NavLink key={to} to={to} end style={({ isActive }) => ({ flex: 1, textAlign: 'center', fontSize: 11, textDecoration: 'none', color: isActive ? '#34D399' : '#A7B0C0' })}>
            <svg viewBox="0 0 24 24"><path d={icons[label]} /></svg><br />{label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
