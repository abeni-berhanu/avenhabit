import { defaultCover } from './covers';
import { supabase } from './supabase';

export const format = (n) => Number(n).toLocaleString('en-US');
export const methods = { photo: 'Photo', timer: 'Built-in timer', location: 'Location check', steps: 'Step count', note: 'Written summary' };
export const stepName = (s) => (s.label || methods[s.type]) + (s.type === 'timer' ? `, ${s.minutes} min` : s.type === 'steps' ? `, ${format(s.target)} steps` : '');
const icons = { photo: 'M4 8h4l2-3h4l2 3h4v11H4zm8 2a3.5 3.5 0 100 7 3.5 3.5 0 000-7z', timer: 'M12 5a8 8 0 100 16 8 8 0 000-16zm0 4v4l3 2M9 2h6', location: 'M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z', steps: 'M5 20v-6m7 6V4m7 16v-9', note: 'M5 4h14v16H5zm4 5h6m-6 4h6' };
export const stepIcon = (s) => icons[s.type];
export const mediaUrl = (path) => supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
export const coverStyle = (c) => ({ background: `linear-gradient(180deg,rgba(0,0,0,.72),rgba(0,0,0,.96)),url("${c.cover ? mediaUrl(c.cover) : defaultCover(c.category)}") center/cover` });

export function dayNumber(c) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' });
  return Math.floor((new Date(today) - new Date(c.start_date)) / 86400000) + 1;
}

export function todayStatus(c, rows) {
  const row = rows.find((r) => r.challenge_id === c.id && r.day === dayNumber(c));
  if (dayNumber(c) < 1) return ['blue', 'Not started', false];
  if (dayNumber(c) > c.days) return ['green', 'Ended', false];
  if (row?.status === 'approved') return ['green', 'Approved today', true];
  if (row?.status === 'pending') return ['amber', 'Awaiting review', true];
  return row ? ['red', 'Resubmit', false] : ['blue', 'Due 11:59 PM', false];
}
