import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/auth';

export default function Layout() {
  const { profile } = useAuth();
  return (
    <>
      <main>
        <header className="top">
          <b>AVEN <span style={{ color: '#108981' }}>HABITS</span></b>
          <button className="back" style={{ marginLeft: 'auto' }} onClick={signOut}>Log out</button>
        </header>
        <Outlet />
      </main>
      <nav>
        <NavLink to="/">Explore</NavLink>
        <NavLink to="/mine">My challenges</NavLink>
        {profile?.role === 'admin' && <NavLink to="/admin">Create</NavLink>}
      </nav>
    </>
  );
}
