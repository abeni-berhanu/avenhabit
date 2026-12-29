import { supabase, unwrap } from '../lib/supabase';

export const signIn = async ({ email, password }) => unwrap(await supabase.auth.signInWithPassword({ email, password }));
export const signUp = async ({ email, password, full_name, date_of_birth, phone }) =>
  unwrap(await supabase.auth.signUp({ email, password, options: { data: { full_name, date_of_birth, phone } } }));
export const signOut = () => supabase.auth.signOut();
export const getProfile = async (id) => unwrap(await supabase.from('profiles').select('*').eq('id', id).single());
