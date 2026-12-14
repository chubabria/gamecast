// ggi-ის Supabase პროექტი. ორივე მნიშვნელობა საჯაროა (ბრაუზერში ისედაც ჩანს); წერას RLS იცავს.
export const SUPABASE_URL = 'https://jqaqyqbsteggvbyxwzsz.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_UrZPmDjA55uLDovI3CWodA_I2g6_qEY';

export const CATEGORIES = { interview: 'ინტერვიუ', chubometer: 'ჭუბომეტრი', industry: 'ინდუსტრია' };

// YouTube-ის ბმულიდან ვიდეოს id (watch?v=, youtu.be/, shorts/, live/, embed/).
export function youtubeId(url) {
  if (!url) return '';
  const m = String(url).match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/);
  return m ? m[1] : '';
}

// ეპიზოდის ქავერი: ატვირთული სურათი, თუ არა და YouTube-ის თამბნეილი.
export function coverOf(ep) {
  if (ep.thumbnail) return ep.thumbnail;
  const id = youtubeId(ep.youtube_url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
}
