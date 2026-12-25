import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';
import AdminNewChallenge from './pages/AdminNewChallenge';
import Auth from './pages/Auth';
import ChallengeDetails from './pages/ChallengeDetails';
import Explore from './pages/Explore';
import MyChallenges from './pages/MyChallenges';

function AppRoutes() {
  const { session, profile } = useAuth();
  if (!session) return <Auth />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Explore />} />
        <Route path="mine" element={<MyChallenges />} />
        <Route path="challenges/:id" element={<ChallengeDetails />} />
        {profile?.role === 'admin' && <Route path="admin" element={<AdminNewChallenge />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  if (!supabase) return <main>Add the Supabase environment variables, then redeploy.</main>;
  return (
    <AuthProvider>
      <BrowserRouter><AppRoutes /></BrowserRouter>
    </AuthProvider>
  );
}
