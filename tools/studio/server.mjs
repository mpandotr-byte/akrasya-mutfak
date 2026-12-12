/* Akrasya Mutfak · "Mutfağınızda görün" servisi
   POST /api/mutfagimda-gor  { photo: dataURL, design: dataURL, sel: {...} }  ->  { image: dataURL }
   - Anahtar yalnızca sunucuda durur: GEMINI_API_KEY ortam değişkeni ya da bu klasördeki .env dosyası.
   - Fotoğraflar diske yazılmaz, günlüğe düşmez; istek bitince bellekten silinir.
   - Yerelde `node tools/studio/server.mjs` siteyi de sunar (STATIC=0 ile yalnız API).
   Ortam: PORT (5190), FAL_KEY (öncelikli) ya da GEMINI_API_KEY, ENV_FILE (anahtarların okunacağı ek dosya), FAL_IMAGE_MODEL, GEMINI_IMAGE_MODEL, DAILY_LIMIT (kişi başı, 5), DAILY_TOTAL (toplam, 150) */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
function loadEnv(f) { if (!existsSync(f)) return; for (const l of readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } }
loadEnv(path.join(HERE, '.env'));
for (const f of (process.env.ENV_FILE || '').split(';')) if (f.trim()) loadEnv(f.trim());
if (!process.env.GEMINI_API_KEY && process.env.GOOGLE_API_KEY) process.env.GEMINI_API_KEY = process.env.GOOGLE_API_KEY;   // örn. MPANDO sisteminin anahtar dosyası
const PORT = +(process.env.PORT || 5190), FAL = process.env.FAL_KEY || '', FAL_MODEL = process.env.FAL_IMAGE_MODEL || 'fal-ai/nano-banana/edit', REP = process.env.REPLICATE_API_TOKEN || '', REP_MODEL = process.env.REPLICATE_IMAGE_MODEL || 'google/nano-banana', PROVIDER = (process.env.AI_PROVIDER || '').toLowerCase(), GEM = process.env.GEMINI_API_KEY || '', OAI = process.env.OPENAI_API_KEY || '', OAI_MODEL = process.env.OPENAI_IMAGE_MODEL || '', OAI_QUALITY = process.env.OPENAI_IMAGE_QUALITY || 'medium', KEY = OAI || GEM || FAL || REP, MODEL_ENV = process.env.GEMINI_IMAGE_MODEL || '';
const LIMIT = +(process.env.DAILY_LIMIT || 5), TOTAL = +(process.env.DAILY_TOTAL || 150), MAX_BODY = 9 * 1024 * 1024, STATIC = process.env.STATIC !== '0';

/* seçimler yalnız bu sözlüklerdeki değerlerle metne çevrilir: istemciden gelen serbest metin modele gitmez */
const T = {
  front: { yesil: 'deep forest green', antrasit: 'anthracite grey', mavi: 'midnight blue', adacayi: 'muted sage green', kiremit: 'terracotta red-brown', kum: 'sand beige', beyaz: 'warm off-white', siyah: 'matte black', ceviz: 'walnut wood veneer', mese: 'light natural oak veneer', fume: 'smoked dark oak veneer' },
  up: { ayni: null, ceviz: 'walnut wood veneer', mese: 'light natural oak veneer', fume: 'smoked dark oak veneer', beyaz: 'warm off-white', kum: 'sand beige', antrasit: 'anthracite grey' },
  door: { duz: 'flat slab doors', shaker: 'shaker-style framed doors' },
  finish: { mat: 'matte lacquer finish', parlak: 'high-gloss lacquer finish' },
  top: { beyaz: 'white marble with soft grey veining', siyah: 'black marble with white veining', krem: 'cream travertine', kuvars: 'plain white quartz', gri: 'grey concrete-look quartz' },
  splash: { tas: 'the same stone as the countertop', fayans: 'white glossy subway tiles', boya: 'a painted wall with a low stone upstand' },
  handle: { yok: 'handleless with a recessed finger groove', cubuk: 'slim bar handles', dugme: 'small round knobs' },
  metal: { siyah: 'matte black', pirinc: 'brushed brass', inox: 'brushed stainless steel' },
  upper: { var: 'standard-height wall cabinets', tavan: 'wall cabinets reaching the ceiling', raf: 'open wooden shelves instead of wall cabinets', yok: 'no wall cabinets' },
  fridge: { inox: 'a freestanding stainless steel fridge in a tall housing', panel: 'an integrated fridge behind tall cabinet doors', yok: 'no tall units' },
  lay: { duz: 'single straight run', l: 'L-shaped', u: 'U-shaped', par: 'two parallel runs (galley)' }
};
const pick = (g, v) => (Object.prototype.hasOwnProperty.call(T[g], v) ? T[g][v] : undefined);
function prompt(sel) {
  const g = n => pick(n, String(sel[n] || ''));
  if (sel.__render) return [
    'This image is a real-time 3D preview of a fitted kitchen design. Re-render it as an ultra-photorealistic architectural interior photograph, as if shot on a full-frame camera with a 24mm lens.',
    'Strictly keep: the camera angle and framing, the room, every cabinet, door line, appliance, handle, worktop, island, light fitting and object in exactly the same position, size and proportion, and exactly the same colours and materials. Do not add, remove or move anything. Do not change the layout.',
    `Materials for reference: base cabinets ${g('front') || 'as shown'}, ${g('finish') || T.finish.mat}; countertop ${g('top') || 'as shown'}; ${g('door') || T.door.duz}.`,
    'Improve only realism: physically correct global illumination and soft daylight from the window, natural contact shadows, real wood grain and stone veining with fine surface detail, subtle reflections on lacquer, glass and steel, realistic floor texture, gentle depth and lens character. No people, no text, no watermark.'
  ].join('\n');
  const low = g('front') || T.front.yesil, up = g('up') || low;
  return [
    'You are given two images. Image 1 is a photo of a real kitchen or empty room taken by a homeowner. Image 2 is a 3D design of the new fitted kitchen cabinetry the homeowner configured.',
    'Edit Image 1 so that it shows the homeowner\'s real room with the cabinetry from Image 2 installed in it, as a photorealistic interior photograph.',
    'Strictly keep from Image 1: the camera position and perspective, the room shape, walls, ceiling, floor, windows, doors, daylight direction and everything outside the cabinetry area. Do not move or resize windows or doors. Remove the old cabinets and appliances and replace them along the same walls.',
    `New cabinetry: ${g('lay') || 'follow the existing layout'} layout${sel.ada === true ? ' with a kitchen island if the room has space for one' : ', without an island'}; base cabinets in ${low}; ${g('upper') || T.upper.var}${up !== low ? ` in ${up}` : ''}; ${g('door') || T.door.duz}, ${g('finish') || T.finish.mat}; ${g('handle') || T.handle.yok}${sel.handle !== 'yok' ? ` in ${g('metal') || T.metal.siyah}` : ''}; countertop in ${g('top') || T.top.beyaz}; backsplash: ${g('splash') || T.splash.tas}; ${g('fridge') || T.fridge.inox}; ${sel.oven === true ? 'a built-in oven' : 'no visible oven'}; sink with a ${g('metal') || T.metal.siyah} tap and an induction hob.`,
    'Match the colours and materials of Image 2 exactly. Keep proportions realistic: 60 cm deep base units, 90 cm worktop height. Natural light consistent with Image 1, realistic shadows and reflections, no people, no text, no watermark, no extra furniture.'
  ].join('\n');
}

const API = 'https://generativelanguage.googleapis.com/v1beta';
let models = null;
async function candidates() {
  if (MODEL_ENV) return [MODEL_ENV];
  if (models) return models;
  let list = [];
  try {
    const r = await fetch(`${API}/models?pageSize=200`, { headers: { 'x-goog-api-key': GEM } }), j = await r.json();
    list = (j.models || []).filter(m => /image/i.test(m.name) && !/imagen|embedding|preview-tts/i.test(m.name) && (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
  } catch { /* liste alınamadı: bilinen ada düşülür */ }
  const rank = n => (/pro/i.test(n) ? 4 : 0) + (/lite/i.test(n) ? 2 : 0) + (/preview|exp/i.test(n) ? 1 : 0);          // önce kararlı ve hızlı olanlar
  list.sort((a, b) => rank(a) - rank(b) || b.localeCompare(a, 'en', { numeric: true }));
  if (!list.includes('gemini-2.5-flash-image')) list.push('gemini-2.5-flash-image');
  console.log('[mutfagimda-gor] görsel modelleri:', list.join(', ')); return (models = list.slice(0, 3));
}
const dataURL = i => `data:${i.mime_type};base64,${i.data}`;
async function callFal(sel, photo, design, signal) {
  const r = await fetch(`https://fal.run/${FAL_MODEL}`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: `Key ${FAL}` },
    body: JSON.stringify({ prompt: prompt(sel), image_urls: sel.__render ? [dataURL(photo)] : [dataURL(photo), dataURL(design)], num_images: 1, output_format: 'jpeg' }) });
  const j = await r.json().catch(() => null), url = j && j.images && j.images[0] && j.images[0].url;
  if (!r.ok || !url) return { status: r.status, part: null, why: j && (j.detail ? (typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail)).slice(0, 160) : 'görsel yok') };
  if (url.startsWith('data:')) { const m = url.match(/^data:([^;]+);base64,(.+)$/); return { status: 200, part: { inlineData: { mimeType: m[1], data: m[2] } } }; }
  const im = await fetch(url, { signal }); if (!im.ok) return { status: 502, part: null, why: 'görsel indirilemedi' };
  return { status: 200, part: { inlineData: { mimeType: im.headers.get('content-type') || 'image/jpeg', data: Buffer.from(await im.arrayBuffer()).toString('base64') } } };
}
let oaiModel = OAI_MODEL;
async function callOpenAI(sel, photo, design, signal) {
  const H = { Authorization: `Bearer ${OAI}` };
  if (!oaiModel) {                                                       // hesabın eriştiği en yeni görsel modeli
    try { const r = await fetch('https://api.openai.com/v1/models', { headers: H, signal }), j = await r.json();
      if (!r.ok) return { status: r.status, part: null, why: String(j && j.error && (j.error.code || j.error.message) || '').slice(0, 160) };
      const ids = (j.data || []).map(m => m.id).filter(id => /^gpt-image/.test(id) && !/mini|flare/.test(id)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
      console.log('[mutfagimda-gor] openai görsel modelleri:', ids.join(', ')); oaiModel = ids[0] || 'gpt-image-1';
    } catch { oaiModel = 'gpt-image-1'; }
  }
  const ar = Math.min(2, Math.max(0.5, +sel.__ar || 1.5)), fit = ar >= 1 ? `1536x${Math.round(1536 / ar / 16) * 16}` : `${Math.round(1536 * ar / 16) * 16}x1536`;
  const send1 = size => { const fd = new FormData(); fd.append('model', oaiModel); fd.append('prompt', prompt(sel)); fd.append('size', size); fd.append('quality', OAI_QUALITY);
    for (const [k, i] of (sel.__render ? [photo] : [photo, design]).entries()) fd.append('image[]', new Blob([Buffer.from(i.data, 'base64')], { type: i.mime_type }), `g${k}.${i.mime_type.split('/')[1].replace('jpeg', 'jpg')}`);
    return fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: H, body: fd, signal }); };
  let r = await send1(fit), j = await r.json().catch(() => null);                 // çıktı, yüklenen fotoğrafla aynı oranda istenir
  if (r.status === 400 && fit !== '1536x1024') { console.error('[mutfagimda-gor] openai boyut', fit, 'kabul edilmedi'); r = await send1(ar >= 1.2 ? '1536x1024' : ar <= 0.83 ? '1024x1536' : '1024x1024'); j = await r.json().catch(() => null); }
  const d = j && j.data && j.data[0];
  if (!r.ok || !d) return { status: r.status, part: null, why: String(j && j.error && (j.error.code || j.error.type || j.error.message) || 'görsel yok').slice(0, 160) };
  if (d.b64_json) return { status: 200, part: { inlineData: { mimeType: 'image/' + (j.output_format || 'png'), data: d.b64_json } } };
  const im = await fetch(d.url, { signal }); if (!im.ok) return { status: 502, part: null, why: 'görsel indirilemedi' };
  return { status: 200, part: { inlineData: { mimeType: im.headers.get('content-type') || 'image/png', data: Buffer.from(await im.arrayBuffer()).toString('base64') } } };
}
async function callReplicate(sel, photo, design, signal) {
  const H = { Authorization: `Bearer ${REP}` }, urls = [];
  for (const i of sel.__render ? [photo] : [photo, design]) {                                   // görseller önce geçici dosya olarak yüklenir
    const fd = new FormData(); fd.append('content', new Blob([Buffer.from(i.data, 'base64')], { type: i.mime_type }), 'g.jpg');
    const r = await fetch('https://api.replicate.com/v1/files', { method: 'POST', headers: H, body: fd, signal }), j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.urls) return { status: r.status, part: null, why: 'dosya yüklenemedi: ' + String(j && (j.detail || j.title) || '').slice(0, 120) };
    urls.push(j.urls.get);
  }
  let r = await fetch(`https://api.replicate.com/v1/models/${REP_MODEL}/predictions`, { method: 'POST', signal, headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'wait=60' }, H),
    body: JSON.stringify({ input: { prompt: prompt(sel), image_input: urls, output_format: 'jpg' } }) });
  let j = await r.json().catch(() => null);
  for (let k = 0; r.ok && j && (j.status === 'starting' || j.status === 'processing') && k < 40; k++) {   // uzun sürerse sonucu yokla
    await new Promise(ok => setTimeout(ok, 2000)); r = await fetch(j.urls.get, { headers: H, signal }); j = await r.json().catch(() => null);
  }
  const out = j && (Array.isArray(j.output) ? j.output[0] : j.output);
  if (!r.ok || !out || typeof out !== 'string') return { status: r.status === 200 || r.status === 201 ? 502 : r.status, part: null, why: String(j && (j.detail || j.error || j.title || j.status) || 'görsel yok').slice(0, 160) };
  const im = await fetch(out, { signal }); if (!im.ok) return { status: 502, part: null, why: 'görsel indirilemedi' };
  return { status: 200, part: { inlineData: { mimeType: im.headers.get('content-type') || 'image/jpeg', data: Buffer.from(await im.arrayBuffer()).toString('base64') } } };
}
async function callModel(model, sel, photo, design, signal) {
  const r = await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEM },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt(sel) }, { inline_data: photo }].concat(sel.__render ? [] : [{ inline_data: design }]) }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } })
  });
  const j = await r.json().catch(() => null);
  const part = j && j.candidates && j.candidates[0] && j.candidates[0].content && (j.candidates[0].content.parts || []).find(p => p.inlineData || p.inline_data);
  return { status: r.status, part, why: j && j.error ? j.error.status || j.error.code : j && j.candidates && j.candidates[0] ? j.candidates[0].finishReason : 'görsel yok' };
}

const day = () => new Date().toISOString().slice(0, 10);
let bucket = { d: day(), ip: new Map(), all: 0 };
function allow(ip) {
  if (bucket.d !== day()) bucket = { d: day(), ip: new Map(), all: 0 };
  const n = bucket.ip.get(ip) || 0;
  if (n >= LIMIT || bucket.all >= TOTAL) return false;
  bucket.ip.set(ip, n + 1); bucket.all++; return true;
}
const refund = ip => { const n = bucket.ip.get(ip) || 0; if (n > 0) { bucket.ip.set(ip, n - 1); bucket.all = Math.max(0, bucket.all - 1); } };
const img = u => { const m = typeof u === 'string' && u.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/); return m ? { mime_type: m[1], data: m[2] } : null; };
const send = (res, code, obj) => { const b = JSON.stringify(obj); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(b); };

async function generate(req, res) {
  if (!KEY) return send(res, 503, { error: 'Yapay zekâ görsel servisi henüz etkinleştirilmedi.', code: 'no_key' });
  if (!/^application\/json/i.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'Geçersiz istek.' });
  const origin = req.headers.origin, host = req.headers.host;
  if (origin) { try { if (new URL(origin).host !== host) return send(res, 403, { error: 'Geçersiz kaynak.' }); } catch { return send(res, 403, { error: 'Geçersiz kaynak.' }); } }
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > MAX_BODY) return send(res, 413, { error: 'Fotoğraf çok büyük.' }); chunks.push(c); }
  let body; try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(res, 400, { error: 'Geçersiz istek.' }); }
  const render = body.mode === 'render', design = img(body.design), photo = render ? design : img(body.photo), sel = Object.assign({}, body.sel && typeof body.sel === 'object' ? body.sel : {}, { __render: render, __ar: +body.ar > 0 ? +body.ar : 0 });
  if (!photo || !design) return send(res, 400, { error: 'Fotoğraf okunamadı; JPG, PNG ya da WebP yükleyin.' });
  const ip = String(req.headers['x-real-ip'] || req.socket.remoteAddress || '?');
  if (!allow(ip)) return send(res, 429, { error: 'Günlük görsel hakkı doldu.', code: 'limit' });
  try {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 110000);
    let part = null, status = 0, why = '';
    if (OAI && (!PROVIDER || PROVIDER === 'openai')) { ({ status, part, why } = await callOpenAI(sel, photo, design, ctl.signal)); if (!part) console.error('[mutfagimda-gor] openai', status, why); }
    if (!part && GEM && (!PROVIDER || PROVIDER === 'gemini')) for (const model of await candidates()) {
      ({ status, part, why } = await callModel(model, sel, photo, design, ctl.signal));
      if (part) break;
      console.error('[mutfagimda-gor] gemini', model, status, why);
      if (status === 401 || status === 403) break;                       // anahtar sorunu: başka model denemek boşuna
    }
    const order = [['fal', FAL, callFal], ['replicate', REP, callReplicate]].filter(p => p[1] && (!PROVIDER || PROVIDER === p[0]));
    if (!part) for (const [name, , fn] of order) {                       // bakiyesi biten sağlayıcı atlanır, sıradaki denenir
      ({ status, part, why } = await fn(sel, photo, design, ctl.signal));
      if (part) break; console.error('[mutfagimda-gor]', name, status, why);
    }
    clearTimeout(timer);
    if (!part) {
      refund(ip);
      const money = status === 402 || /balance|billing|credit|payment|quota/i.test(why || '');
      const t = !money && (status === 401 || status === 403 || why === 'API_KEY_INVALID') ? ['Yapay zekâ anahtarı geçersiz ya da yetkisiz.', 'bad_key']
        : status === 402 || status === 429 || /balance|billing|credit/i.test(why || '') ? ['Yapay zekâ servisinin kotası doldu ya da faturalandırma açık değil.', 'quota']
        : ['Görsel üretilemedi. Lütfen farklı bir fotoğrafla ya da biraz sonra yeniden deneyin.', 'failed'];
      return send(res, 502, { error: t[0], code: t[1] });
    }
    const d = part.inlineData || part.inline_data;
    send(res, 200, { image: `data:${d.mimeType || d.mime_type || 'image/png'};base64,${d.data}` });
  } catch (e) {
    refund(ip); console.error('[mutfagimda-gor] hata', e && e.name);
    send(res, 504, { error: 'Görsel servisi zamanında yanıt vermedi. Lütfen yeniden deneyin.' });
  }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
async function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (/(^|\/)(tools|seo-work|blender|\.git|node_modules)(\/|$)/.test(p)) { res.writeHead(404); return res.end('404'); }
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); const b = await readFile(f); res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(b); }
  catch { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(await readFile(path.join(ROOT, '404.html')).catch(() => '404')); }
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x').pathname;
  if (u === '/api/mutfagimda-gor') return req.method === 'POST' ? generate(req, res).catch(() => { if (!res.headersSent) send(res, 500, { error: 'Beklenmeyen hata.' }); }) : send(res, 405, { error: 'Yalnız POST.' });
  if (u === '/api/durum') return send(res, 200, { hazir: !!KEY });
  if (u.startsWith('/api/')) return send(res, 404, { error: 'Bulunamadı.' });
  if (STATIC && (req.method === 'GET' || req.method === 'HEAD')) return serveStatic(req, res);
  res.writeHead(404); res.end();
}).listen(PORT, '127.0.0.1', () => console.log(`akrasya studio: http://localhost:${PORT} · yapay zekâ ${KEY ? 'etkin (' + [OAI && 'openai', GEM && 'gemini', FAL && 'fal', REP && 'replicate'].filter(Boolean).join(' > ') + ')' : 'anahtar bekliyor'}`));
