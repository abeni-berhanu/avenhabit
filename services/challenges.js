import { supabase, unwrap } from '../lib/supabase';

export async function listChallenges() {
  const [challenges, counts, mine] = await Promise.all([
    supabase.from('challenges').select('*').order('start_date').then(unwrap),
    supabase.rpc('challenge_counts').then(unwrap),
    supabase.auth.getUser().then(({ data }) => supabase.from('enrollments').select('challenge_id, method, reference').eq('user_id', data.user.id)).then(unwrap),
  ]);
  return challenges.map((c) => {
    const joined = counts.find((n) => n.challenge_id === c.id)?.joined ?? 0;
    return { ...c, joined, pool: joined * c.entry_etb * 0.9, enrolled: mine.some((m) => m.challenge_id === c.id), reference: mine.find((m) => m.challenge_id === c.id)?.reference };
  });
}
export const joinChallenge = async (id, method) => unwrap(await supabase.rpc('join_challenge', { p_challenge: id, p_method: method }));
export const createChallenge = async (values) => unwrap(await supabase.from('challenges').insert(values));
export const getResult = async (id) => unwrap(await supabase.rpc('challenge_result', { p_challenge: id }));
