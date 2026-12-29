import { supabase, unwrap } from '../lib/supabase';

export const listMySubmissions = async (userId) => unwrap(await supabase.from('submissions').select('*').eq('user_id', userId).order('day'));
export const submitCheckin = async (id, proof) => unwrap(await supabase.rpc('submit_checkin', { p_challenge: id, p_proof: proof }));
export const startTimer = async (id, step) => unwrap(await supabase.rpc('start_timer', { p_challenge: id, p_step: step }));
export const getDailyCode = async (id) => unwrap(await supabase.rpc('daily_code', { p_challenge: id }));
export const reviewSubmission = async (id, status, reason) => unwrap(await supabase.rpc('review_submission', { p_id: id, p_status: status, p_reason: reason }));

const sign = async (path) => unwrap(await supabase.storage.from('evidence').createSignedUrl(path, 3600)).signedUrl;

export async function listPending() {
  const rows = unwrap(await supabase.from('submissions').select('*').eq('status', 'pending'));
  const people = unwrap(await supabase.from('profiles').select('id, full_name'));
  const challenges = unwrap(await supabase.from('challenges').select('id, title, steps'));
  return Promise.all(rows.map(async (row) => {
    const challenge = challenges.find((c) => c.id === row.challenge_id);
    const items = await Promise.all((row.proof.items ?? [row.proof.photo]).map(async (value, i) => {
      const step = challenge.steps[i];
      const isPhoto = ['photo', 'steps'].includes(step.type);
      return { step, value, url: isPhoto ? await sign(value) : null };
    }));
    return { ...row, items, title: challenge.title, name: people.find((p) => p.id === row.user_id)?.full_name };
  }));
}
