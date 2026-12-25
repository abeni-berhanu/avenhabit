import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getProfile } from '../services/auth';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setProfile(null);
    if (session) getProfile(session.user.id).then(setProfile).catch(console.error);
  }, [session?.user.id]);

  if (session === undefined) return <main>Loading…</main>;
  return <AuthContext.Provider value={{ session, profile }}>{children}</AuthContext.Provider>;
}
