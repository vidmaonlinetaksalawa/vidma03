// ====== CONFIG: paste your own values here (Supabase -> Settings -> API) ======
export const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_ANON_PUBLIC_KEY';

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export async function getSession() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return { user, profile };
}

export async function requireAuth(role = null) {
  const s = await getSession();
  if (!s) { location.href = 'index.html'; return null; }
  if (role && s.profile?.role !== role) {
    location.href = s.profile?.role === 'admin' ? 'admin.html' : 'student.html';
    return null;
  }
  return s;
}

export function signOut() {
  supabase.auth.signOut().then(() => (location.href = 'index.html'));
}

export async function slipUrl(path, expiresIn = 3600) {
  const { data, error } = await supabase.storage.from('slips').createSignedUrl(path, expiresIn);
  return error ? null : data.signedUrl;
}

export function toYouTubeEmbed(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
