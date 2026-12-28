import { supabase, unwrap } from '../lib/supabase';

export const listMySubmissions = async (userId) =>
  unwrap(await supabase.from('submissions').select('*').eq('user_id', userId).order('day'));

export async function submitCheckin(userId, challengeId, file) {
  const path = `${userId}/${challengeId}/${Date.now()}`;
  unwrap(await supabase.storage.from('evidence').upload(path, file));
  unwrap(await supabase.rpc('submit_checkin', { p_challenge: challengeId, p_photo: path }));
}

export async function listPending() {
  const rows = unwrap(await supabase.from('submissions').select('*').eq('status', 'pending'));
  const people = unwrap(await supabase.from('profiles').select('id, full_name'));
  const challenges = unwrap(await supabase.from('challenges').select('id, title'));
  return Promise.all(rows.map(async (row) => ({
    ...row,
    name: people.find((p) => p.id === row.user_id)?.full_name,
    title: challenges.find((c) => c.id === row.challenge_id)?.title,
    url: unwrap(await supabase.storage.from('evidence').createSignedUrl(row.proof.photo, 3600)).signedUrl,
  })));
}

export const reviewSubmission = async (id, status, reason) =>
  unwrap(await supabase.rpc('review_submission', { p_id: id, p_status: status, p_reason: reason }));
