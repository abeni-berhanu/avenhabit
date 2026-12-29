import { supabase, unwrap } from '../lib/supabase';

export const listPeople = async () => unwrap(await supabase.from('profiles').select('*').order('full_name'));
export const setSuspended = async (id, value) => unwrap(await supabase.rpc('set_suspended', { p_user: id, p_value: value }));
export const listLog = async () => unwrap(await supabase.from('audit_log').select('*').order('at', { ascending: false }).limit(50));
export const listApprovals = async () => unwrap(await supabase.from('payout_approvals').select('*'));
export const approvePayout = async (id) => unwrap(await supabase.rpc('approve_payout', { p_challenge: id }));
export const setCover = async (id, cover) => unwrap(await supabase.from('challenges').update({ cover }).eq('id', id));
