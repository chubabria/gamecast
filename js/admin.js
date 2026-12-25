// GameCast ადმინ პანელი: შესვლა Google-ით (ggi-ის Supabase), წერა მხოლოდ ggi-ის ადმინს შეუძლია (RLS).
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY, CATEGORIES, coverOf } from './config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (id) => document.getElementById(id);
const BUCKET = 'gamecast';

function status(msg, kind = '') {
  const s = $('status');
  s.textContent = msg;
  s.className = `note ${kind}`;
  s.hidden = !msg;
  if (kind === 'ok') setTimeout(() => { if (s.textContent === msg) s.hidden = true; }, 3000);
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

// ── სურათის ატვირთვა: ბრაუზერში მცირდება (მაქს. 1600px) და webp-ად ინახება ──
async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), 'image/webp', 0.86));
}

async function upload(file, folder) {
  const blob = await shrink(file);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// სურათის ველი: გადახედვა, ატვირთვა, ბმულის ჩასმა, მოხსნა. მნიშვნელობა — hidden input-ში.
function imageField(fs) {
  const name = fs.dataset.field;
  const input = el('input', { type: 'hidden', name });
  const prev = el('div', { class: 'img-prev', text: 'სურათი არ არის' });
  const file = el('input', { type: 'file', accept: 'image/*', hidden: true });
  const pick = el('button', { type: 'button', class: 'btn small', text: 'ატვირთვა' });
  const clear = el('button', { type: 'button', class: 'btn small ghost', text: 'მოხსნა' });
  const url = el('input', { type: 'url', placeholder: 'ან ჩასვი სურათის ბმული' });
  fs.append(input, el('div', { class: 'img-row' }, prev, el('div', { class: 'img-ctrl' }, el('div', { class: 'btns' }, pick, clear), url, file)));

  const show = (v, fallback = '') => {
    const src = v || fallback;
    prev.replaceChildren(src ? el('img', { src, alt: '' }) : document.createTextNode(fallback === '' ? 'სურათი არ არის' : ''));
    if (fallback && !v) prev.title = 'ავტომატური (YouTube)'; else prev.removeAttribute('title');
  };
  const set = (v) => { input.value = v || ''; url.value = v || ''; show(v, fs.fallback?.() || ''); };
  fs.setValue = set;
  fs.refresh = () => show(input.value, fs.fallback?.() || '');

  pick.addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    pick.disabled = true; pick.textContent = 'იტვირთება…';
    try { set(await upload(f, fs.dataset.folder)); status('სურათი აიტვირთა — არ დაგავიწყდეს შენახვა.', ''); }
    catch (e) { status(`ატვირთვა ვერ მოხერხდა: ${e.message}`, 'err'); }
    finally { pick.disabled = false; pick.textContent = 'ატვირთვა'; file.value = ''; }
  });
  clear.addEventListener('click', () => set(''));
  url.addEventListener('change', () => set(url.value.trim()));
}
document.querySelectorAll('.img-field').forEach(imageField);

function formData(form) {
  const o = {};
  for (const e of form.elements) {
    if (!e.name) continue;
    if (e.type === 'checkbox') o[e.name] = e.checked;
    else o[e.name] = e.value.trim();
  }
  return o;
}

function fillForm(form, data) {
  for (const e of form.elements) {
    if (!e.name) continue;
    const v = data[e.name];
    if (e.type === 'checkbox') e.checked = v ?? true;
    else if (e.type !== 'hidden') e.value = v ?? '';
  }
  form.querySelectorAll('.img-field').forEach((fs) => fs.setValue(data[fs.dataset.field] || ''));
}

// ── ჩანართები ──
document.querySelector('.tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  for (const t of document.querySelectorAll('[data-tab]')) t.setAttribute('aria-selected', String(t === b));
  for (const p of document.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== b.dataset.tab;
});

// ── ეპიზოდები ──
const epForm = $('ep-form');
let episodes = [];
let editingEp = null;

const thumbField = epForm.querySelector('[data-field="thumbnail"]');
thumbField.fallback = () => coverOf({ thumbnail: '', youtube_url: epForm.elements.youtube_url.value });
epForm.elements.youtube_url.addEventListener('input', () => thumbField.refresh());

function toggleChubo() {
  epForm.querySelector('.chubo-only').hidden = epForm.elements.category.value !== 'chubometer';
}
epForm.elements.category.addEventListener('change', toggleChubo);

async function loadEpisodes() {
  const { data, error } = await sb.from('gc_episodes').select('*').order('published_at', { ascending: false }).order('number', { ascending: false, nullsFirst: false });
  if (error) return status(`ეპიზოდები ვერ ჩაიტვირთა: ${error.message}`, 'err');
  episodes = data;
  $('ep-list').replaceChildren(...(data.length ? data.map((ep) => {
    const src = coverOf(ep);
    return el('div', { class: 'item' },
      src ? el('img', { src, alt: '' }) : el('div', { class: 'ph' }),
      el('div', { class: 't' },
        el('b', { text: `${ep.number != null ? `#${ep.number} ` : ''}${ep.title}` }),
        el('span', { text: `${ep.published_at} · ${CATEGORIES[ep.category]}${ep.guest ? ` · ${ep.guest}` : ''}` }),
        ep.published ? null : el('span', { class: 'tag off', text: 'დამალული' })),
      el('button', { type: 'button', class: 'btn small', 'data-edit': ep.id, text: 'რედაქტირება' }));
  }) : [el('p', { class: 'muted', text: 'ეპიზოდი ჯერ არ არის. დაამატე პირველი.' })]));
}

function openEp(ep) {
  editingEp = ep;
  const next = Math.max(0, ...episodes.map((e) => e.number || 0)) + 1;
  fillForm(epForm, ep || { number: next, category: 'interview', published: true, published_at: new Date().toISOString().slice(0, 10) });
  $('ep-form-title').textContent = ep ? 'ეპიზოდის რედაქტირება' : 'ახალი ეპიზოდი';
  $('ep-delete').hidden = !ep;
  toggleChubo();
  epForm.hidden = false;
  epForm.scrollIntoView({ behavior: 'smooth' });
}

$('ep-new').addEventListener('click', () => openEp(null));
$('ep-list').addEventListener('click', (e) => {
  const id = e.target.closest('[data-edit]')?.dataset.edit;
  if (id) openEp(episodes.find((x) => x.id === id));
});
epForm.querySelector('[data-cancel]').addEventListener('click', () => { epForm.hidden = true; });

epForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = formData(epForm);
  const row = {
    number: d.number === '' ? null : Number(d.number),
    title: d.title, category: d.category, guest: d.guest, duration: d.duration, description: d.description,
    thumbnail: d.thumbnail, youtube_url: d.youtube_url, spotify_url: d.spotify_url,
    game_name: d.category === 'chubometer' ? d.game_name : '',
    score: d.category === 'chubometer' && d.score !== '' ? Number(d.score) : null,
    published_at: d.published_at, published: d.published, updated_at: new Date().toISOString(),
  };
  const btn = epForm.querySelector('[type="submit"]');
  btn.disabled = true;
  const q = editingEp ? sb.from('gc_episodes').update(row).eq('id', editingEp.id) : sb.from('gc_episodes').insert(row);
  const { error } = await q;
  btn.disabled = false;
  if (error) return status(`შენახვა ვერ მოხერხდა: ${error.message}`, 'err');
  status('ეპიზოდი შენახულია — საიტზე უკვე ჩანს.', 'ok');
  epForm.hidden = true;
  loadEpisodes();
});

$('ep-delete').addEventListener('click', async () => {
  if (!editingEp || !confirm(`წავშალო „${editingEp.title}“? ამას ვეღარ დააბრუნებ.`)) return;
  const { error } = await sb.from('gc_episodes').delete().eq('id', editingEp.id);
  if (error) return status(`წაშლა ვერ მოხერხდა: ${error.message}`, 'err');
  status('ეპიზოდი წაიშალა.', 'ok');
  epForm.hidden = true;
  loadEpisodes();
});

// ── სტუმრები ──
const gForm = $('g-form');
let guests = [];
let editingG = null;

async function loadGuests() {
  const { data, error } = await sb.from('gc_guests').select('*').order('sort').order('created_at');
  if (error) return status(`სტუმრები ვერ ჩაიტვირთა: ${error.message}`, 'err');
  guests = data;
  $('g-list').replaceChildren(...(data.length ? data.map((g) => el('div', { class: 'item round' },
    g.photo ? el('img', { src: g.photo, alt: '' }) : el('div', { class: 'ph' }),
    el('div', { class: 't' }, el('b', { text: g.name }), el('span', { text: g.role || '' })),
    el('button', { type: 'button', class: 'btn small', 'data-edit': g.id, text: 'რედაქტირება' })))
    : [el('p', { class: 'muted', text: 'სტუმარი ჯერ არ არის.' })]));
}

function openG(g) {
  editingG = g;
  fillForm(gForm, g || { sort: guests.length });
  $('g-form-title').textContent = g ? 'სტუმრის რედაქტირება' : 'ახალი სტუმარი';
  $('g-delete').hidden = !g;
  gForm.hidden = false;
  gForm.scrollIntoView({ behavior: 'smooth' });
}

$('g-new').addEventListener('click', () => openG(null));
$('g-list').addEventListener('click', (e) => {
  const id = e.target.closest('[data-edit]')?.dataset.edit;
  if (id) openG(guests.find((x) => x.id === id));
});
gForm.querySelector('[data-cancel]').addEventListener('click', () => { gForm.hidden = true; });

gForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const d = formData(gForm);
  const row = { name: d.name, role: d.role, link: d.link, photo: d.photo, sort: Number(d.sort) || 0 };
  const q = editingG ? sb.from('gc_guests').update(row).eq('id', editingG.id) : sb.from('gc_guests').insert(row);
  const { error } = await q;
  if (error) return status(`შენახვა ვერ მოხერხდა: ${error.message}`, 'err');
  status('სტუმარი შენახულია.', 'ok');
  gForm.hidden = true;
  loadGuests();
});

$('g-delete').addEventListener('click', async () => {
  if (!editingG || !confirm(`წავშალო „${editingG.name}“?`)) return;
  const { error } = await sb.from('gc_guests').delete().eq('id', editingG.id);
  if (error) return status(`წაშლა ვერ მოხერხდა: ${error.message}`, 'err');
  status('სტუმარი წაიშალა.', 'ok');
  gForm.hidden = true;
  loadGuests();
});

// ── მოთხოვნები ──
const KINDS = { recording: 'ეპიზოდის ჩაწერა', partnership: 'პარტნიორობა', other: 'სხვა' };
let requests = [];

async function loadRequests() {
  const { data, error } = await sb.from('gc_requests').select('*').order('created_at', { ascending: false });
  if (error) return status(`მოთხოვნები ვერ ჩაიტვირთა: ${error.message}`, 'err');
  requests = data;
  const open = data.filter((r) => !r.done).length;
  $('r-count').textContent = String(open);
  $('r-count').hidden = open === 0;
  $('r-list').replaceChildren(...(data.length ? data.map((r) => el('div', { class: `req-item${r.done ? ' done' : ''}` },
    el('b', { text: r.org ? `${r.name}, ${r.org}` : r.name }),
    el('span', { class: 'muted small', text: `${KINDS[r.kind]} · ${new Date(r.created_at).toLocaleString('ka-GE', { dateStyle: 'medium', timeStyle: 'short' })}` }),
    el('p', { text: r.message }),
    el('div', { class: 'actions' },
      el('a', { class: 'btn small', href: `mailto:${encodeURIComponent(r.contact)}?subject=${encodeURIComponent('GameCast')}`, text: r.contact }),
      el('button', { type: 'button', class: 'btn small ghost', 'data-done': r.id, text: r.done ? 'ახლად მონიშვნა' : 'დამუშავდა' }),
      el('span', { class: 'grow' }),
      el('button', { type: 'button', class: 'btn small danger', 'data-del': r.id, text: 'წაშლა' }))))
    : [el('p', { class: 'muted', text: 'მოთხოვნა ჯერ არ მოსულა.' })]));
}

$('r-list').addEventListener('click', async (e) => {
  const { done, del } = e.target.closest('button')?.dataset || {};
  const r = requests.find((x) => x.id === (done || del));
  if (!r || (del && !confirm(`წავშალო მოთხოვნა: ${r.name}? ამას ვეღარ დააბრუნებ.`))) return;
  const { error } = del
    ? await sb.from('gc_requests').delete().eq('id', r.id)
    : await sb.from('gc_requests').update({ done: !r.done }).eq('id', r.id);
  if (error) return status(`ვერ მოხერხდა: ${error.message}`, 'err');
  loadRequests();
});

// ── პარამეტრები ──
const sForm = $('s-form');
async function loadSettings() {
  const { data, error } = await sb.from('gc_settings').select('data').eq('id', 1).maybeSingle();
  if (error) return status(`პარამეტრები ვერ ჩაიტვირთა: ${error.message}`, 'err');
  fillForm(sForm, data?.data || {});
}
sForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await sb.from('gc_settings').update({ data: formData(sForm), updated_at: new Date().toISOString() }).eq('id', 1);
  if (error) return status(`შენახვა ვერ მოხერხდა: ${error.message}`, 'err');
  status('შენახულია — საიტზე უკვე ჩანს.', 'ok');
});

// ── შესვლა ──
$('google').addEventListener('click', () => sb.auth.signInWithOAuth({
  provider: 'google', options: { redirectTo: location.origin + location.pathname },
}));
$('logout').addEventListener('click', async () => { await sb.auth.signOut(); location.reload(); });

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  for (const id of ['login', 'denied', 'app']) $(id).hidden = true;
  if (!session) { $('login').hidden = false; return; }
  $('who').textContent = session.user.email || '';
  $('logout').hidden = false;
  const { data: rank, error } = await sb.rpc('my_rank');
  if (error) return status(`უფლების შემოწმება ვერ მოხერხდა: ${error.message}`, 'err');
  if ((rank ?? 0) < 2) { $('denied').hidden = false; return; }
  $('app').hidden = false;
  await Promise.all([loadEpisodes(), loadGuests(), loadRequests(), loadSettings()]);
}
start();
