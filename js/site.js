// საიტის შიგთავსი ადმინკიდან (Supabase): ეპიზოდები, სტუმრები, ბმულები, წამყვანი, მხარდამჭერი.
// თუ მონაცემი არ არის, შესაბამისი ბლოკი დამალული რჩება — ნიმუშის ტექსტი საიტზე არასდროს ჩანს.
import { SUPABASE_URL, SUPABASE_KEY, CATEGORIES, coverOf } from './config.js';

const $ = (id) => document.getElementById(id);
const PAGE = 6;

async function rest(path) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY } });
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
  }
  for (const k of kids) if (k) n.append(k);
  return n;
}

function setLink(a, href) {
  if (href) { a.href = href; a.hidden = false; } else a.hidden = true;
}

// ტექსტი ბმულებით: [სახელი](https://მისამართი). დანარჩენი უბრალო ტექსტად რჩება, HTML არ სრულდება.
function richText(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    out.push(text.slice(at, m.index), el('a', { href: m[2], target: '_blank', rel: 'noopener', text: m[1] }));
    at = m.index + m[0].length;
  }
  out.push(text.slice(at));
  return out;
}

function fillCover(box, ep) {
  box.replaceChildren();
  const src = coverOf(ep);
  box.classList.toggle('empty', !src);
  if (src) box.append(el('img', { src, alt: '', loading: 'lazy' }));
  const href = ep.youtube_url || ep.spotify_url;
  if (href) { box.href = href; box.target = '_blank'; box.rel = 'noopener'; box.setAttribute('aria-label', ep.title); }
  else box.removeAttribute('href');
}

function metaLine(ep) {
  const bits = [];
  if (ep.number != null) bits.push(`ეპიზოდი ${ep.number}`);
  if (ep.duration) bits.push(ep.duration);
  if (!ep.duration && CATEGORIES[ep.category]) bits.push(CATEGORIES[ep.category]);
  return bits.join(' · ');
}

function subLine(ep) {
  if (ep.guest) return `სტუმარი: ${ep.guest}`;
  if (ep.category === 'chubometer' && ep.game_name) return `${ep.game_name} — მიმოხილვა`;
  return '';
}

// ── პარამეტრები ──
function applySettings(s) {
  for (const a of document.querySelectorAll('[data-link]')) {
    const key = a.dataset.link;
    const v = s[key];
    setLink(a, key === 'email' ? (v ? `mailto:${v}` : '') : v);
    if (v && 'showAddress' in a.dataset) a.textContent = v;
  }
  const next = $('next-episode');
  next.textContent = s.next_episode ? `ახალი ეპიზოდი: ${s.next_episode}` : '';
  next.hidden = !s.next_episode;

  if (s.host_name || s.host_bio) {
    $('host').hidden = false;
    $('host-name').textContent = s.host_name || '';
    $('host-bio').replaceChildren(...richText(s.host_bio || ''));
    const ph = $('host-photo');
    ph.replaceChildren();
    if (s.host_photo) ph.append(el('img', { src: s.host_photo, alt: s.host_name || 'წამყვანი' }));
  }
  const sp = $('sponsor-logo');
  if (s.sponsor_logo) {
    sp.replaceChildren(el('img', { src: s.sponsor_logo, alt: s.sponsor_name || 'მხარდამჭერი' }));
    if (s.sponsor_url) sp.href = s.sponsor_url; else sp.removeAttribute('href');
    sp.hidden = false;
  }
}

// ── ეპიზოდები ──
let all = [];
let cat = '';
let open = false;

function card(ep) {
  const cover = el('a', { class: 'cover' });
  fillCover(cover, ep);
  const href = ep.youtube_url || ep.spotify_url;
  const title = href
    ? el('a', { class: 'card-link', href, target: '_blank', rel: 'noopener', text: ep.title })
    : document.createTextNode(ep.title);
  const meta = [ep.number != null ? `ეპიზოდი ${ep.number}` : '', CATEGORIES[ep.category] || ''].filter(Boolean).join(' · ');
  const sub = subLine(ep);
  return el('article', { class: 'ep' },
    cover,
    meta ? el('p', { class: 'meta', text: meta }) : null,
    el('h3', {}, title),
    sub ? el('p', { class: 'sub', text: sub }) : null);
}

function renderGrid() {
  const list = cat ? all.filter((e) => e.category === cat) : all;
  const shown = open ? list : list.slice(0, PAGE);
  $('episode-grid').replaceChildren(...shown.map(card));
  $('episodes-empty').hidden = list.length > 0;
  $('more-wrap').hidden = open || list.length <= PAGE;
  for (const b of document.querySelectorAll('#chips .chip')) b.setAttribute('aria-pressed', String(b.dataset.cat === cat));
}

function setCat(c) { cat = c; open = false; renderGrid(); }

function renderEpisodes(eps) {
  all = eps;
  const has = eps.length > 0;
  $('latest').hidden = !has;
  $('episodes').hidden = !has;
  for (const a of document.querySelectorAll('[data-needs="episodes"]')) a.hidden = !has;
  if (!has) return;

  const ep = eps[0];
  fillCover($('latest-cover'), ep);
  $('latest-meta').textContent = metaLine(ep);
  $('latest-title').textContent = ep.title;
  $('latest-guest').textContent = subLine(ep);
  $('latest-guest').hidden = !subLine(ep);
  $('latest-desc').textContent = ep.description || '';
  $('latest-desc').hidden = !ep.description;
  setLink($('latest-yt'), ep.youtube_url);
  setLink($('latest-sp'), ep.spotify_url);

  // კატეგორიის ღილაკები მხოლოდ იმ კატეგორიებზე, რომლებშიც ეპიზოდია.
  for (const b of document.querySelectorAll('#chips .chip')) {
    if (b.dataset.cat) b.hidden = !eps.some((e) => e.category === b.dataset.cat);
  }
  renderGrid();

  const rated = eps.find((e) => e.category === 'chubometer' && e.score != null);
  $('chubo-all').hidden = !eps.some((e) => e.category === 'chubometer');
  if (rated) {
    $('score-card').hidden = false;
    fillCover($('score-cover'), rated);
    $('score-game').textContent = rated.game_name || rated.title;
    const score = Number(rated.score);
    $('score-n').textContent = Number.isInteger(score) ? String(score) : score.toFixed(1);
    const colors = ['#EF3F40', '#EF3F40', '#F15B2A', '#F15B2A', '#F15B2A', '#F7A42A', '#F7A42A', '#F7A42A', '#F7A42A', '#F7A42A'];
    $('meter').replaceChildren(...colors.map((c, i) => {
      const d = el('div');
      const fill = Math.max(0, Math.min(1, score - i));
      if (fill >= 1) d.style.background = c;
      else if (fill > 0) d.style.background = `linear-gradient(90deg, ${c} ${fill * 100}%, #3A3A35 ${fill * 100}%)`;
      return d;
    }));
  }
}

// ── სტუმრები ──
function renderGuests(gs) {
  $('guests').hidden = gs.length === 0;
  for (const a of document.querySelectorAll('[data-needs="guests"]')) a.hidden = gs.length === 0;
  $('guest-grid').replaceChildren(...gs.map((g) => {
    const av = el('div', { class: 'avatar' });
    if (g.photo) av.append(el('img', { src: g.photo, alt: g.name, loading: 'lazy' }));
    const attrs = g.link ? { class: 'guest', href: g.link, target: '_blank', rel: 'noopener' } : { class: 'guest' };
    return el(g.link ? 'a' : 'div', attrs, av, el('h3', { text: g.name }), g.role ? el('p', { text: g.role }) : null);
  }));
}

// ── სიახლეები ──
// ggi.ge-ის საჯარო ფაილიდან; სრული ტექსტი იქვე იხსნება. თუ ფაილი მიუწვდომელია, ბლოკი დამალული რჩება.
const GGI_NEWS = 'https://ggi.ge/news/';
const NEWS_COUNT = 3;
const MONTHS = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];

async function loadNews() {
  const r = await fetch(`${GGI_NEWS}slides.json`);
  if (!r.ok) throw new Error(`${r.status} ggi news`);
  const { news } = await r.json();
  const latest = Object.entries(news)
    .filter(([, n]) => n.title && n.date)
    .sort(([, a], [, b]) => b.date.localeCompare(a.date))
    .slice(0, NEWS_COUNT);
  if (!latest.length) return;
  $('news-grid').replaceChildren(...latest.map(([id, n]) => {
    const [, m, d] = n.date.split('-').map(Number);
    return el('a', { class: 'news', href: `${GGI_NEWS}${encodeURIComponent(id)}/`, target: '_blank', rel: 'noopener' },
      el('p', { class: 'meta', text: `${d} ${MONTHS[m - 1]}` }),
      el('h3', { text: n.title }),
      n.summary ? el('p', { class: 'sub', text: n.summary }) : null);
  }));
  $('news').hidden = false;
}
loadNews().catch((e) => console.warn(e));

// ── ღილაკები ──
document.getElementById('chips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (b) setCat(b.dataset.cat);
});
$('more').addEventListener('click', () => { open = true; renderGrid(); });
$('chubo-all').addEventListener('click', () => setCat('chubometer'));
// ── ჩაწერის მოთხოვნა ──
const reqForm = $('req-form');
for (const a of document.querySelectorAll('[data-req]')) {
  a.addEventListener('click', () => { reqForm.elements.kind.value = a.dataset.req; });
}
function reqStatus(msg, ok) {
  const s = $('req-status');
  s.textContent = msg;
  s.classList.toggle('ok', ok);
  s.hidden = !msg;
}
reqForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = reqForm.elements;
  const done = () => { reqForm.reset(); reqStatus('მივიღეთ, მადლობა! პასუხს ელფოსტაზე მოგწერთ.', true); };
  if (f.website.value) return done(); // ხაფანგი: ადამიანი ამ ველს ვერ ხედავს
  const btn = reqForm.querySelector('[type="submit"]');
  btn.disabled = true;
  reqStatus('', false);
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/gc_send_request`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        p_kind: f.kind.value, p_name: f.name.value, p_org: f.org.value,
        p_contact: f.contact.value, p_message: f.message.value,
      }),
    });
    if (!r.ok) throw new Error(`${r.status} request`);
    const res = await r.json();
    if (res === 'ok') done();
    else if (res === 'busy') reqStatus('ახლა ბევრი მოთხოვნა მოვიდა. სცადე ერთ საათში.', false);
    else reqStatus('შეამოწმე ველები: ელფოსტა სწორად უნდა ეწეროს, ტექსტი კი მინიმუმ 10 სიმბოლო იყოს.', false);
  } catch (err) {
    console.warn(err);
    reqStatus('ვერ გაიგზავნა. შეამოწმე ინტერნეტი და სცადე თავიდან.', false);
  } finally { btn.disabled = false; }
});
$('year').textContent = String(new Date().getFullYear());

// ჯერ ყველა ბლოკი დამალულია, ვიდრე მონაცემი არ მოვა.
for (const a of document.querySelectorAll('[data-needs]')) a.hidden = true;

const [settings, episodes, guests] = await Promise.allSettled([
  rest('gc_settings?select=data&id=eq.1'),
  rest('gc_episodes?select=*&published=is.true&order=published_at.desc,number.desc.nullslast'),
  rest('gc_guests?select=*&order=sort.asc,created_at.asc'),
]);
if (settings.status === 'fulfilled') applySettings(settings.value[0]?.data || {});
if (episodes.status === 'fulfilled') renderEpisodes(episodes.value);
if (guests.status === 'fulfilled') renderGuests(guests.value);
