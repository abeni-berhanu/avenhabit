import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';
import AdminNewChallenge from './pages/AdminNewChallenge';
import { useState } from 'react';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Payment from './pages/Payment';
import Info from './pages/Info';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import People from './pages/People';
import Finance from './pages/Finance';
import Result from './pages/Result';
import Onboarding from './pages/Onboarding';
import Progress from './pages/Progress';
import CheckIn from './pages/CheckIn';
import Review from './pages/Review';
import ChallengeDetails from './pages/ChallengeDetails';
import Explore from './pages/Explore';
import MyChallenges from './pages/MyChallenges';

function AppRoutes() {
  const { session, profile } = useAuth();
  const [intro, setIntro] = useState(true);
  if (!session) return intro ? <Onboarding onDone={() => setIntro(false)} /> : <Auth />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="progress" element={<Progress />} />
        <Route path="mine" element={<MyChallenges />} />
        <Route path="challenges/:id" element={<ChallengeDetails />} />
        <Route path="pay/:id" element={<Payment />} />
        <Route path="profile" element={<Profile />} />
        <Route path="payments" element={<Payments />} />
        <Route path="info/:page" element={<Info />} />
        {profile?.role === 'admin' && <Route path="people" element={<People />} />}
        <Route path="result/:id" element={<Result />} />
        {profile?.role === 'admin' && <Route path="finance" element={<Finance />} />}
        <Route path="checkin/:id" element={<CheckIn />} />
        {profile?.role === 'admin' && <Route path="admin" element={<Dashboard />} />}
        {profile?.role === 'admin' && <Route path="admin/new" element={<AdminNewChallenge />} />}
        {profile?.role === 'admin' && <Route path="review" element={<Review />} />}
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
