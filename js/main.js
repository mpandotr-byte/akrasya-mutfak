/* =========================================================
   AKRASYA MUTFAK — etkileşimler
   ========================================================= */

/* ---------------------------------------------------------
   1) FİRMA BİLGİLERİ — sadece burayı doldurmanız yeterli.
   phone     : ekranda görünecek telefon  (örn. '0532 123 45 67')
   whatsapp  : ülke koduyla, boşluksuz     (örn. '905321234567')
   email     : teklif e-postalarının gideceği adres
   formEndpoint (opsiyonel): Formspree / Getform vb. adres verilirse
                talepler ayrıca bu adrese JSON olarak gönderilir.
   --------------------------------------------------------- */
const CONFIG = {
  phone: '0553 459 14 95',
  whatsapp: '905534591495',
  email: '',
  formEndpoint: ''
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- İletişim bilgilerini sayfaya yerleştir ---------- */
(function applyConfig() {
  const telHref = CONFIG.phone ? 'tel:' + CONFIG.phone.replace(/[^\d+]/g, '') : '#teklif';
  $$('.js-phone-link').forEach(a => a.setAttribute('href', telHref));
  if (CONFIG.phone) $$('.js-phone-text').forEach(s => (s.textContent = CONFIG.phone));
  const waHref = CONFIG.whatsapp
    ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Merhaba Akrasya Mutfak, bilgi almak istiyorum.')}`
    : '#teklif';
  $$('.js-wa-link').forEach(a => { a.setAttribute('href', waHref); a.hidden = !CONFIG.whatsapp; });
  $$('.js-ig-alt').forEach(a => (a.hidden = !!CONFIG.whatsapp));
  $$('.js-phone-row').forEach(p => (p.hidden = !CONFIG.phone));
  $$('.js-mail-row').forEach(p => (p.hidden = !CONFIG.email));
  $$('.js-mail-link').forEach(a => a.setAttribute('href', CONFIG.email ? 'mailto:' + CONFIG.email : '#teklif'));
  if (CONFIG.email) $$('.js-mail-text').forEach(s => (s.textContent = CONFIG.email));
  const y = $('#yil'); if (y) y.textContent = new Date().getFullYear();
})();

/* ---------- Yükleyici ---------- */
(function loader() {
  const out = $('#loaderCount');
  const t0 = performance.now();
  let loaded = false;
  addEventListener('load', () => (loaded = true));
  setTimeout(() => (loaded = true), 2600); // ağ yavaşsa bile en geç 2.6 sn
  setTimeout(() => document.body.classList.remove('is-loading'), 4000); // son güvence
  (function tick(now) {
    const k = clamp((now - t0) / 1300);
    const v = Math.round(easeOut(k) * (loaded ? 100 : 92));
    if (out) out.textContent = v;
    if (k < 1 || !loaded) requestAnimationFrame(tick);
    else setTimeout(() => document.body.classList.remove('is-loading'), 250);
  })(t0);
})();

/* ---------- Menü ---------- */
(function nav() {
  const nav = $('#nav');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > 30);
    const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (goingDown && y > 500 && !document.body.classList.contains('menu-open')) nav.classList.add('is-hidden');
    if (goingUp) nav.classList.remove('is-hidden');
    lastY = y;
    const build = $('#build');
    const afterHero = build ? y > build.offsetTop + build.offsetHeight - innerHeight * 0.9 : y > innerHeight * 0.5;
    document.body.classList.toggle('show-fab', afterHero);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('.burger');
  const toggle = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    $('.mmenu').setAttribute('aria-hidden', String(!open));
  };
  burger.addEventListener('click', () => toggle(!document.body.classList.contains('menu-open')));
  $$('.mmenu a').forEach(a => a.addEventListener('click', () => toggle(false)));

  // aktif bölüm vurgusu
  const links = $$('.nav__links a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const h = l.getAttribute('href'); const s = /^#[\w-]+$/.test(h) ? $(h) : null; if (s) io.observe(s); });
})();

/* =========================================================
   2) HERO — kaydırdıkça kurulan mutfak
   ========================================================= */
(function buildScene() {
  const section = $('#build');
  if (!section) return;
  const sticky = $('.build__sticky', section);
  const canvas = $('#seq');
  const loadEl = $('#seqLoad'), loadBar = $('#seqBar');
  const texts = $$('.stage-text', section);
  const hudNum = $('#hudNum'), hudPct = $('#hudPct'), hudName = $('#hudName'), hudBar = $('#hudBar');
  const ticks = $$('.hud__ticks li');
  const plan = $('#planPath');
  const hint = $('.scroll-hint');
  const realFig = $('.real', section);
  const NAMES = ['Ölçü', 'Gövde', 'Kapak', 'Tezgah', 'Işık', 'Teslim'];
  const N = 6;
  // Aşama sınırları (kaydırma oranı)
  const B = [0, 0.07, 0.24, 0.40, 0.55, 0.72, 1];
  // Render zaman çizelgesi: kaydırma oranı → kare (1..240)
  // 1-5 boş oda · 5-72 gövdeler · 72-132 kapaklar · 132-186 tezgah/ankastre
  // 186-240 ışıklar + aksesuar (fotogerçekçi AI kareleri)
  const COUNT = 240;
  const FMAP = [[0, 1], [0.07, 5], [0.24, 72], [0.40, 132], [0.55, 186], [0.72, 240], [1, 240]];
  const frameAt = p => {
    for (let k = 0; k < FMAP.length - 1; k++) {
      const [p0, f0] = FMAP[k], [p1, f1] = FMAP[k + 1];
      if (p <= p1) return lerp(f0, f1, clamp((p - p0) / (p1 - p0)));
    }
    return COUNT;
  };

  const player = new SeqPlayer(canvas, {
    count: COUNT,
    path: i => 'assets/seq/' + String(i).padStart(4, '0') + '.webp?v=28',
    maxDpr: 1.5,
    focus: [0.5, 0.5],
    // ince kareler: ziyaretçi sayfayla etkileşince (ilk açılışı hafifletir)
    gate: new Promise(res => {
      const evs = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'];
      const go = () => { evs.forEach(e => removeEventListener(e, go, { passive: true })); res(); };
      evs.forEach(e => addEventListener(e, go, { passive: true, once: true }));
      if (scrollY > 0) go();
    }),
    minStep: (navigator.connection && (navigator.connection.saveData || /(^|-)2g$|^3g$/.test(navigator.connection.effectiveType || ''))) ? 3 : 1
  });

  let intro = reduceMotion ? 1 : 0;   // açılışta ölçü çizgileri kendiliğinden çizilir
  let target = 0, current = 0, lastStage = -1, raf = 0, lastT = 0;

  function render(p) {
    // kare: ilk aşamada intro animasyonu ile kaydırmanın büyüğü
    player.render(Math.max(frameAt(p), 1 + intro * 4));

    sticky.style.setProperty('--night', String(easeOut(clamp((p - B[4]) / (B[5] - B[4])))));
    sticky.style.setProperty('--tag', String(clamp((p - B[5]) / 0.1)));

    // final: yakın plan "bitmiş mutfak" render'ı tarama çizgisiyle açılır
    const real = easeInOut(clamp((p - 0.80) / 0.12));
    sticky.style.setProperty('--real', real.toFixed(4));
    sticky.style.setProperty('--scan', Math.sin(Math.PI * real).toFixed(3));
    sticky.style.setProperty('--push', clamp((p - 0.92) / 0.08).toFixed(3));
    realFig.classList.toggle('is-on', real > 0.001);

    let stage = 0;
    for (let k = 1; k < N; k++) if (p >= B[k]) stage = k;
    if (stage !== lastStage) {
      texts.forEach((t, k) => t.classList.toggle('is-active', k === stage));
      ticks.forEach((t, k) => t.classList.toggle('is-on', k <= stage));
      hudNum.textContent = String(stage + 1).padStart(3, '0');
      hudName.textContent = NAMES[stage];
      lastStage = stage;
    }
    hudPct.textContent = Math.round(p * 100) + '%';
    hudBar.style.width = (p * 100).toFixed(2) + '%';
    plan.style.strokeDashoffset = 1 - p;
    hint.style.opacity = p > 0.015 ? 0 : 1;
  }

  function measure() {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    target = clamp(-r.top / total);
  }
  function loop() {
    const now = performance.now(), dt = lastT ? Math.min(0.25, (now - lastT) / 1000) : 0.016; lastT = now;
    // kare hızından bağımsız yumuşatma (yavaş cihazda da hedefe yetişir)
    current = reduceMotion ? target : lerp(current, target, 1 - Math.pow(0.0005, dt));
    if (Math.abs(target - current) < 0.0004) current = target;
    render(current);
    raf = current !== target ? requestAnimationFrame(loop) : 0;
  }
  const kick = () => { measure(); if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { player.resize(); kick(); });
  measure(); current = target;

  // kareleri yükle: kaba geçiş hazır olunca sahne görünür, gerisi arkadan gelir
  player.load((first, all) => {
    loadBar.style.width = (all * 100).toFixed(1) + '%';
    if (all >= 1) loadEl.classList.add('is-done');
  }).then(() => { canvas.classList.add('is-ready'); render(current); });
  // yeni kareler geldikçe yeniden çiz
  const tick = setInterval(() => { render(current); if (player.loadedCount >= player.order().length) clearInterval(tick); }, 250);

  // sayfa yükleyicisi kapanınca ölçü çizgilerini oynat
  if (!reduceMotion) {
    const startIntro = () => {
      const t0 = performance.now();
      (function step(now) {
        intro = clamp((now - t0) / 2600);
        render(current);
        if (intro < 1) requestAnimationFrame(step);
      })(t0);
    };
    if (document.body.classList.contains('is-loading')) {
      const mo = new MutationObserver(() => {
        if (!document.body.classList.contains('is-loading')) { mo.disconnect(); setTimeout(startIntro, 300); }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } else setTimeout(startIntro, 300);
  }
})();

/* =========================================================
   3) HİZMETLER — 3D kart karuseli
   ========================================================= */
(function coverflow() {
  const root = $('#coverflow');
  if (!root) return;
  const cards = $$('.cf__card', root);
  const dotsWrap = $('.cf__dots', root);
  let active = 0, timer = 0, hovering = false, visible = false;

  cards.forEach((c, i) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', `${i + 1}. hizmet`);
    d.addEventListener('click', () => go(i));
    dotsWrap.appendChild(d);
    c.addEventListener('click', e => {
      if (i !== active) { e.preventDefault(); e.stopPropagation(); go(i); }
    }, true);
  });
  const dots = $$('button', dotsWrap);

  function layout() {
    const narrow = innerWidth < 700;
    const n = cards.length;
    cards.forEach((c, i) => {
      // sonsuz döngü: her iki yanda da kart görünsün
      let off = ((i - active) % n + n) % n;
      if (off > n / 2) off -= n;
      const a = Math.abs(off);
      const jump = c._off !== undefined && Math.abs(off - c._off) > 2;
      c.style.transition = jump ? 'none' : '';
      c._off = off;
      const shift = narrow ? 70 : 64;
      c.style.transform = `translateX(${off * shift}%) translateZ(${-a * 170}px) rotateY(${-off * 30}deg) scale(${1 - a * 0.06})`;
      c.style.opacity = a > 2 ? 0 : 1 - a * 0.22;
      c.style.filter = `brightness(${1 - a * 0.28})`;
      c.style.zIndex = 20 - a;
      c.style.pointerEvents = a > 2 ? 'none' : 'auto';
      c.classList.toggle('is-active', a === 0);
      c.setAttribute('aria-hidden', String(a !== 0));
    });
    dots.forEach((d, i) => d.classList.toggle('is-on', i === active));
  }
  function go(i) { active = (i + cards.length) % cards.length; layout(); restart(); }
  function restart() {
    clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => { if (!hovering && visible) go(active + 1); }, 5200);
  }
  $$('.cf__btn', root).forEach(b => b.addEventListener('click', () => go(active + +b.dataset.dir)));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(active + 1);
    if (e.key === 'ArrowLeft') go(active - 1);
  });
  root.addEventListener('mouseenter', () => (hovering = true));
  root.addEventListener('mouseleave', () => (hovering = false));

  // sürükleme / kaydırma
  let x0 = null;
  root.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; });
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
  });

  new IntersectionObserver(es => (visible = es[0].isIntersecting), { threshold: 0.3 }).observe(root);
  addEventListener('resize', layout);
  layout(); restart();
})();

/* =========================================================
   4) KAYDIRMA EFEKTLERİ — görünme, paralaks, süreç, sayaçlar
   ========================================================= */
(function scrollFx() {
  // görünme
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const sibs = $$('.reveal', el.parentElement);
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 0.08 + 's';
    el.classList.add('is-in');
    io.unobserve(el);
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  // sayaçlar
  const fmt = (v, sep) => sep ? v.toLocaleString('tr-TR') : String(v);
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, sep = !!el.dataset.sep;
    const t0 = performance.now(), dur = 1600;
    (function tick(now) {
      const k = clamp((now - t0) / dur);
      el.textContent = fmt(Math.round(easeOut(k) * to), sep);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
    cio.unobserve(el);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  const paras = $$('.parallax');
  const steps = $$('#steps .step');
  const stepsLine = $('#stepsLine');
  const process = $('#surec');
  const refImg = $('#refImg');
  const ref = $('#referanslar');
  const mat = $('#malzemeler');
  const swatches = $$('.sw');
  let mx = 0, my = 0;

  if (mat && !reduceMotion) {
    mat.addEventListener('pointermove', e => {
      const r = mat.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      tick();
    });
  }

  function tick() {
    const vh = innerHeight;
    paras.forEach(f => {
      const r = f.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const off = (r.top + r.height / 2 - vh / 2) * +f.dataset.speed;
      f.querySelector('img').style.transform = `translateY(${off - 30}px)`;
    });
    if (process) {
      const r = process.getBoundingClientRect();
      const k = clamp((vh * 0.8 - r.top) / (r.height * 0.75));
      stepsLine.style.width = k * 100 + '%';
      steps.forEach((s, i) => s.classList.toggle('is-on', k >= (i + 0.4) / steps.length));
    }
    if (ref && refImg) {
      const r = ref.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) refImg.style.setProperty('--py', (r.top * -0.12).toFixed(1) + 'px');
    }
    if (mat && !reduceMotion) {
      const r = mat.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const sc = (r.top + r.height / 2 - vh / 2);
        swatches.forEach(s => {
          const d = +s.dataset.depth;
          s.style.setProperty('--tx', (mx * d * 40).toFixed(1) + 'px');
          s.style.setProperty('--ty', (sc * d * -0.18 + my * d * 30).toFixed(1) + 'px');
        });
      }
    }
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { tick(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', tick);
  tick();

  // referans küçük resimleri
  $$('.rthumb').forEach(b => b.addEventListener('click', () => {
    $$('.rthumb').forEach(x => x.classList.toggle('is-active', x === b));
    refImg.style.opacity = 0;
    setTimeout(() => { refImg.src = b.dataset.src; refImg.onload = () => (refImg.style.opacity = 1); }, 250);
  }));

  // görsel yüklenemezse (ör. dış kaynak kapalıysa) zarif yedek
  $$('img').forEach(img => img.addEventListener('error', () => {
    img.style.visibility = 'hidden';
    const box = img.closest('.cf__card, .ph, .rthumb, .ref__media');
    if (box) box.style.background = 'linear-gradient(150deg,#0E4134,#01261F)';
  }, { once: true }));

  // KVKK
  const dlg = $('#kvkkModal');
  $$('.js-kvkk').forEach(a => a.addEventListener('click', e => { e.preventDefault(); dlg.showModal(); }));
})();

/* =========================================================
   5) FİYAT TEKLİFİ SİHİRBAZI
   ========================================================= */
(function quoteWizard() {
  const form = $('#quoteForm');
  if (!form) return;
  const panels = $$('.qz__panel', form);
  const stepLis = $$('#qzSteps li');
  const prev = $('#qzPrev'), next = $('#qzNext'), now = $('#qzNow');
  const nav = $('#qzNav'), done = $('#qzDone');
  const summary = $('#qzSummary');
  const range = $('#uzunluk'), rangeOut = $('#uzunlukOut');
  const TOTAL = panels.length;
  let step = 1;

  const val = name => {
    const els = $$(`[name="${name}"]`, form);
    if (!els.length) return '';
    if (els[0].type === 'checkbox') return els.filter(e => e.checked).map(e => e.value).join(', ');
    if (els[0].type === 'radio') return (els.find(e => e.checked) || {}).value || '';
    return els[0].value.trim();
  };
  const fmtLen = v => (+v).toLocaleString('tr-TR', { minimumFractionDigits: 1 }) + (+v >= 15 ? ' m +' : ' m');

  function data() {
    return {
      'Ürün': val('urun'),
      'Yerleşim': val('yerlesim'),
      'Yaklaşık uzunluk': range.dataset.touched ? fmtLen(range.value) : '',
      'Mekân durumu': val('durum'),
      'Bağımsız bölüm': val('adet'),
      'Kapak': val('kapak'),
      'Tezgah': val('tezgah'),
      'Ekstralar': val('ekstra'),
      'Bütçe': val('butce'),
      'Zaman': val('zaman'),
      'Konum': val('konum'),
      'Ad Soyad': val('ad'),
      'Telefon': val('tel'),
      'E-posta': val('eposta'),
      'İletişim tercihi': val('kanal'),
      'Not': val('not')
    };
  }

  function updateSummary() {
    const d = data();
    const keys = ['Ürün', 'Yerleşim', 'Yaklaşık uzunluk', 'Kapak', 'Tezgah', 'Bütçe', 'Zaman', 'Konum'];
    const rows = keys.filter(k => d[k]).map(k => `<dt>${k}</dt><dd>${escapeHtml(d[k])}</dd>`);
    summary.innerHTML = rows.length ? rows.join('') : '<dt>Henüz seçim yapılmadı</dt>';
  }
  const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function show(n, navigate = true) {
    step = n;
    panels.forEach(p => p.classList.toggle('is-active', +p.dataset.step === n));
    stepLis.forEach((li, i) => {
      const button = $('button', li);
      if (i + 1 === n) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      li.classList.toggle('is-active', i + 1 === n);
      li.classList.toggle('is-done', i + 1 < n);
    });
    prev.disabled = n === 1;
    next.textContent = n === TOTAL ? 'Talebi Oluştur ✓' : 'İleri →';
    now.textContent = n;
    $$('.err', form).forEach(e => e.classList.remove('is-shown'));
    if (navigate) {
      const legend = $('.is-active legend', form);
      legend.tabIndex = -1;
      legend.focus({ preventScroll: true });
      $('#quoteWizard').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function validate(n) {
    if (n === 1 && !val('urun')) return fail(1);
    if (n === 5) {
      const ad = $('#ad'), tel = $('#tel'), kvkk = $('#kvkk');
      const telOk = tel.value.replace(/\D/g, '').length >= 10;
      ad.classList.toggle('is-bad', !ad.value.trim());
      tel.classList.toggle('is-bad', !telOk);
      if (!ad.value.trim() || !telOk || !kvkk.checked) return fail(5);
    }
    return true;
  }
  function fail(n) {
    const e = $(`[data-err="${n}"]`, form);
    e.classList.remove('is-shown'); void e.offsetWidth; e.classList.add('is-shown');
    e.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    return false;
  }

  function buildText() {
    const d = data();
    const order = ['Ürün', 'Yerleşim', 'Yaklaşık uzunluk', 'Mekân durumu', 'Bağımsız bölüm', 'Kapak', 'Tezgah', 'Ekstralar', 'Bütçe', 'Zaman', 'Konum'];
    const contact = ['Ad Soyad', 'Telefon', 'E-posta', 'İletişim tercihi', 'Not'];
    const lines = ['Merhaba Akrasya Mutfak, fiyat teklifi almak istiyorum.', ''];
    order.forEach(k => d[k] && lines.push(`• ${k}: ${d[k]}`));
    lines.push('');
    contact.forEach(k => d[k] && lines.push(`${k}: ${d[k]}`));
    return lines.join('\n');
  }

  async function finish() {
    const text = buildText();
    $('#qzText').textContent = text;

    const wa = $('#sendWa'), mail = $('#sendMail'), ig = $('#sendIg'), msg = $('#qzDoneMsg');
    wa.hidden = !CONFIG.whatsapp; mail.hidden = !CONFIG.email;
    if (CONFIG.whatsapp) wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
    if (CONFIG.email) mail.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Fiyat teklifi talebi – ' + (data()['Ad Soyad'] || ''))}&body=${encodeURIComponent(text)}`;
    // WhatsApp / e-posta tanımlı değilse talep Instagram mesajıyla iletilir: özet panoya kopyalanır
    const igOnly = !CONFIG.whatsapp && !CONFIG.email;
    ig.hidden = !igOnly;
    if (igOnly) {
      msg.textContent = '"Instagram\'dan gönder"e dokunun: talep özetiniz kopyalanır ve mesaj ekranı açılır. Özeti yapıştırıp göndermeniz yeterli; en kısa sürede dönüş yapıp keşif randevusu planlayalım.';
      ig.onclick = () => { try { navigator.clipboard.writeText(text); } catch (_) {} ig.textContent = 'Özet kopyalandı · Instagram açılıyor'; setTimeout(() => (ig.textContent = "Instagram'dan gönder"), 4000); };
    }

    if (CONFIG.formEndpoint) {
      try {
        await fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data())
        });
      } catch (_) { /* WhatsApp / e-posta seçenekleri yine de hazır */ }
    }

    panels.forEach(p => p.classList.remove('is-active'));
    nav.hidden = true;
    done.hidden = false;
    stepLis.forEach(li => { $('button', li).removeAttribute('aria-current'); li.classList.remove('is-active'); li.classList.add('is-done'); });
    $('#quoteWizard').scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  next.addEventListener('click', () => {
    if (!validate(step)) return;
    if (step < TOTAL) show(step + 1); else finish();
  });
  prev.addEventListener('click', () => step > 1 && show(step - 1));
  stepLis.forEach((li, i) => li.addEventListener('click', () => {
    if (!done.hidden) return;
    if (i + 1 < step || (i + 1 > step && validate(step))) show(i + 1);
  }));
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox],[type=radio])')) { e.preventDefault(); next.click(); }
  });
  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);

  const paintRange = () => {
    const p = (range.value - range.min) / (range.max - range.min) * 100;
    range.style.setProperty('--fill', p + '%');
    rangeOut.textContent = fmtLen(range.value);
  };
  range.addEventListener('input', () => { range.dataset.touched = '1'; paintRange(); });
  paintRange();

  $('#copySummary').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText($('#qzText').textContent); e.target.textContent = 'Kopyalandı ✓'; }
    catch (_) { e.target.textContent = 'Kopyalanamadı'; }
    setTimeout(() => (e.target.textContent = 'Özeti kopyala'), 2000);
  });
  $('#qzRestart').addEventListener('click', () => {
    form.reset(); delete range.dataset.touched; paintRange();
    done.hidden = true; nav.hidden = false; show(1); updateSummary();
  });

  // "Bu ürün için teklif al" butonları ürünü önceden seçer
  $$('.js-quote').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const box = $$('input[name="urun"]', form).find(i => i.value === b.dataset.product);
    if (box) box.checked = true;
    openQuote();
  }));

  function openQuote() {
    done.hidden = true;
    nav.hidden = false;
    updateSummary();
    show(1);
  }
  form.addEventListener('design-selected', openQuote);
  show(1, false);
})();

/* Sabit iletişim düğmeleri tasarım ve teklif seçeneklerini örtmesin. */
(function quoteInView() {
  if (!('IntersectionObserver' in window)) return;
  const on = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => (e.isIntersecting ? on.add(e.target) : on.delete(e.target)));
    document.body.classList.toggle('in-quote', on.size > 0);
  }, { rootMargin: '-15% 0px -15% 0px' });
  ['teklif', 'tasarla'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
})();

/* ============ KENDİ MUTFAĞINI TASARLA ============ */
(function configurator() {
  const form = document.getElementById('cfgForm');
  if (!form) return;
  const V = '?v=2';
  const stage = document.getElementById('cfgStage');
  const imgs = [document.getElementById('cfgA'), document.getElementById('cfgB')];
  const cap = document.getElementById('cfgCap');
  const plan = document.getElementById('cfgPlan');
  const sum = document.getElementById('cfgSum');
  const msg = document.getElementById('cfgMsg');
  const GROUPS = ['model', 'front', 'top'];
  const LBL = { model: 'cfgLblModel', front: 'cfgLblFront', top: 'cfgLblTop', lay: 'cfgLblLay', up: 'cfgLblUp' };
  const picked = n => form.querySelector(`input[name="${n}"]:checked`);
  const all = n => [...form.querySelectorAll(`input[name="${n}"]`)];
  const state = () => Object.fromEntries(GROUPS.map(n => [n, picked(n).value]));
  const url = s => `assets/cfg/${s.model}-${s.front}-${s.top}.webp${V}`;
  const cache = new Map();
  const load = src => {
    if (!cache.has(src)) {
      const p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(src); i.onerror = no; i.src = src; });
      p.catch(() => cache.delete(src)); // hata kalıcı olmasın, sonraki seçimde yeniden denensin
      cache.set(src, p);
    }
    return cache.get(src);
  };
  let front = 0, token = 0, seen = false;

  /* ---------- görsel ---------- */
  function labels() {
    [...GROUPS, 'lay', 'up'].forEach(n => (document.getElementById(LBL[n]).textContent = picked(n).dataset.label));
    capText();
  }
  function render() { labels(); }

  /* ---------- ölçüler ve plan ---------- */
  const DEPTH = 60; // alt dolap derinliği (cm)
  const NS = 'http://www.w3.org/2000/svg';
  const field = n => form.elements[n];
  const NAMES = { a: 'A duvarı', b: 'B duvarı', c: 'C duvarı', d: 'Oda derinliği', h: 'Tavan yüksekliği', il: 'Ada uzunluğu', id: 'Ada derinliği' };
  const fmt = v => (Math.round(v) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function visibleDims() {
    const lay = picked('lay').value, ada = field('ada').checked;
    const on = new Set(['a', 'h']);
    if (lay === 'l' || lay === 'u' || lay === 'par') on.add('b');
    if (lay === 'u') on.add('c');
    if (lay === 'par' || ada) on.add('d');
    if (ada) { on.add('il'); on.add('id'); }
    document.getElementById('cfgBName').textContent = lay === 'par' ? 'Karşı sıra (B)' : 'B duvarı';
    form.querySelectorAll('[data-dim]').forEach(l => { l.hidden = !on.has(l.dataset.dim); });
    return on;
  }
  // değerleri oku; boş/hatalı girişte null döner ve alan işaretlenir
  function readDims(on) {
    const out = {}, bad = [];
    on.forEach(n => {
      const el = field(n), v = parseFloat(String(el.value).replace(',', '.'));
      const lo = +el.min, hi = +el.max;
      const ok = isFinite(v) && v >= lo && v <= hi;
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (ok) out[n] = v; else bad.push(`${NAMES[n]}: ${lo}–${hi} cm arasında olmalı`);
    });
    return { v: out, bad };
  }
  const el = (tag, attrs, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  };
  function modules(g, x, y, w, h, horiz) { // 60 cm modül çizgileri
    const len = horiz ? w : h, n = Math.max(1, Math.round(len / 60)), step = len / n;
    for (let i = 1; i < n; i++) {
      const p = i * step;
      g.appendChild(el('line', horiz ? { x1: x + p, y1: y, x2: x + p, y2: y + h } : { x1: x, y1: y + p, x2: x + w, y2: y + p }));
    }
  }
  function drawPlan(d, lay, ada) {
    while (plan.lastChild && plan.lastChild.tagName !== 'title') plan.removeChild(plan.lastChild);
    const frontHex = picked('front').dataset.hex, topHex = picked('top').dataset.hex;
    const W = d.a;
    let D = Math.max(DEPTH + 150, lay === 'l' || lay === 'u' ? d.b : 0, lay === 'u' ? d.c : 0);
    if (d.d) D = Math.max(D, d.d);
    const PAD = Math.max(W, D) * 0.16 + 30;
    plan.setAttribute('viewBox', `${-PAD} ${-PAD} ${W + PAD * 2} ${D + PAD * 2}`);
    const u = Math.max(W, D) / 100; // çizgi kalınlığı birimi
    plan.style.setProperty('--u', u);
    plan.appendChild(el('rect', { class: 'pl-floor', x: 0, y: 0, width: W, height: D }));
    // duvarlar
    const walls = [[0, 0, W, 0]];
    if (lay === 'l' || lay === 'u') walls.push([0, 0, 0, d.b]);
    if (lay === 'u') walls.push([W, 0, W, d.c]);
    if (lay === 'par') walls.push([0, D, W, D]);
    walls.forEach(w => plan.appendChild(el('line', { class: 'pl-wall', x1: w[0], y1: w[1], x2: w[2], y2: w[3] })));
    // dolaplar
    const gC = el('g', { class: 'pl-cab', style: `--top:${topHex}` }), gM = el('g', { class: 'pl-mod' });
    const runs = [[0, 0, W, DEPTH, true]];
    if (lay === 'l' || lay === 'u') runs.push([0, DEPTH, DEPTH, d.b - DEPTH, false]);
    if (lay === 'u') runs.push([W - DEPTH, DEPTH, DEPTH, d.c - DEPTH, false]);
    let parX = 0;
    if (lay === 'par') { parX = (W - Math.min(d.b, W)) / 2; runs.push([parX, D - DEPTH, Math.min(d.b, W), DEPTH, true]); }
    runs.forEach(r => { gC.appendChild(el('rect', { x: r[0], y: r[1], width: r[2], height: r[3] })); modules(gM, r[0], r[1], r[2], r[3], r[4]); });
    plan.appendChild(gC); plan.appendChild(gM);
    // ada
    let pass = null, side = null;
    if (ada) {
      const freeL = (lay === 'l' || lay === 'u') ? DEPTH : 0, freeR = lay === 'u' ? DEPTH : 0;
      const freeW = W - freeL - freeR, il = d.il, idp = d.id;
      const yEnd = lay === 'par' ? D - DEPTH : D;
      pass = Math.min(120, (yEnd - DEPTH - idp) / (lay === 'par' ? 2 : 1.6));
      side = (freeW - il) / 2;
      const ix = freeL + side, iy = DEPTH + Math.max(pass, 0);
      const gi = el('g', { class: 'pl-isl', style: `--top:${topHex}` });
      gi.appendChild(el('rect', { x: ix, y: iy, width: Math.max(il, 1), height: idp }));
      plan.appendChild(gi);
      const gm = el('g', { class: 'pl-mod' }); modules(gm, ix, iy, il, idp, true); plan.appendChild(gm);
      plan.appendChild(el('text', { class: 'pl-t pl-t--in' + (picked('top').value === 'siyah' ? ' is-dark' : ''), x: ix + il / 2, y: iy + idp / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, `Ada ${Math.round(il)}×${Math.round(idp)}`));
      if (pass > 20) {
        plan.appendChild(el('line', { class: 'pl-dim', x1: ix + il / 2, y1: DEPTH, x2: ix + il / 2, y2: iy }));
        plan.appendChild(el('text', { class: 'pl-t pl-t--sm', x: ix + il / 2 + u * 2, y: DEPTH + pass / 2, 'dominant-baseline': 'central' }, `${Math.round(pass)} cm`));
      }
    }
    // kapak rengi şeridi (ön yüz)
    plan.appendChild(el('line', { class: 'pl-front', style: `stroke:${frontHex}`, x1: (lay === 'l' || lay === 'u') ? DEPTH : 0, y1: DEPTH, x2: lay === 'u' ? W - DEPTH : W, y2: DEPTH }));
    // ölçü yazıları
    const off = PAD * 0.45;
    plan.appendChild(el('text', { class: 'pl-t', x: W / 2, y: -off, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, `A · ${Math.round(d.a)} cm`));
    if (lay === 'l' || lay === 'u') plan.appendChild(el('text', { class: 'pl-t', x: -off, y: d.b / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(-90 ${-off} ${d.b / 2})` }, `B · ${Math.round(d.b)} cm`));
    if (lay === 'u') plan.appendChild(el('text', { class: 'pl-t', x: W + off, y: d.c / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(90 ${W + off} ${d.c / 2})` }, `C · ${Math.round(d.c)} cm`));
    if (lay === 'par') plan.appendChild(el('text', { class: 'pl-t', x: W / 2, y: D + off, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, `B · ${Math.round(Math.min(d.b, W))} cm`));
    if (d.d && lay !== 'l' && lay !== 'u') plan.appendChild(el('text', { class: 'pl-t', x: -off, y: D / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(-90 ${-off} ${D / 2})` }, `Derinlik · ${Math.round(D)} cm`));
    return { pass, side, D };
  }
  function measure() {
    const lay = picked('lay').value, ada = field('ada').checked;
    const on = visibleDims();
    const { v, bad } = readDims(on);
    labels();
    if (bad.length) {
      msg.className = 'cfg__msg is-err'; msg.textContent = bad[0];
      sum.innerHTML = ''; plan.classList.add('is-stale');
      return null;
    }
    plan.classList.remove('is-stale');
    const g = drawPlan(v, lay, ada);
    let run = v.a;
    if (lay === 'l') run += v.b - DEPTH;
    if (lay === 'u') run += v.b + v.c - DEPTH * 2;
    if (lay === 'par') run += Math.min(v.b, v.a);
    const total = run + (ada ? v.il : 0);
    const topArea = (run * DEPTH + (ada ? v.il * v.id : 0)) / 10000;
    const rows = [
      ['Dolap uzunluğu', `${fmt(total)} m`],
      ['Tezgah alanı', `${topArea.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m²`],
      ['Alt modül (≈60 cm)', `${Math.max(1, Math.round(total / 60))} adet`],
      ['Boy dolap yüksekliği', `${Math.round(Math.min(v.h, 300) - 2)} cm`]
    ];
    sum.innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
    const warn = [];
    if (lay === 'par' && v.d - DEPTH * 2 < 100) warn.push(`İki sıra arasında ${Math.max(0, Math.round(v.d - DEPTH * 2))} cm kalıyor; en az 100 cm önerilir.`);
    if (ada && g.side < 0) warn.push('Ada, A duvarına sığmıyor; ada uzunluğunu kısaltın.');
    else if (ada && g.pass < 90) warn.push(`Ada ile tezgah arası ${Math.max(0, Math.round(g.pass))} cm kalıyor; rahat kullanım için en az 90 cm önerilir. Oda derinliğini artırın ya da adayı küçültün.`);
    else if (ada && g.side < 80 && lay !== 'duz' && lay !== 'par') warn.push(`Adanın yanında ${Math.round(g.side)} cm geçiş kalıyor; en az 80 cm önerilir.`);
    if (lay === 'par' && v.b > v.a) warn.push('Karşı sıra A duvarından uzun olamaz; plan A uzunluğuyla çizildi.');
    if (lay === 'u' && v.a < 240) warn.push('U yerleşim için A duvarı en az 240 cm olmalı.');
    msg.className = 'cfg__msg' + (warn.length ? ' is-warn' : ' is-ok');
    msg.textContent = warn[0] || 'Ölçüler uygun görünüyor. Kesin ölçü keşifte yerinde alınır.';
    return { v, lay, ada, total, warn };
  }

  /* ---------- 3B stüdyo ---------- */
  const gl = document.getElementById('cfg3d'), zoomBox = document.getElementById('cfgZoom'), hint = document.getElementById('cfgHint'), qBadge = document.getElementById('cfgQ');
  const STUDIO_V = '50';
  const DEF_HANDLE = { modern: 'yok', japandi: 'cubuk', shaker: 'dugme', mono: 'yok' };
  const PRESET = {
    modern: { up: 'ceviz', door: 'duz', handle: 'yok', metal: 'siyah', upper: 'var' },
    japandi: { up: 'mese', door: 'duz', handle: 'cubuk', metal: 'siyah', upper: 'var' },
    shaker: { up: 'ayni', door: 'shaker', handle: 'dugme', metal: 'pirinc', upper: 'var' },
    mono: { up: 'ayni', door: 'duz', handle: 'yok', metal: 'siyah', upper: 'tavan' }
  };
  // stil seçilince ona yakışan detaylar gelir; kullanıcı (ya da bağlantı) ayrıca belirttiyse dokunulmaz
  function preset(model, skip) {
    const p = PRESET[model]; if (!p) return;
    Object.keys(p).forEach(n => { if (skip && skip.includes(n)) return; const i = form.querySelector(`input[name="${n}"][value="${p[n]}"]`); if (i) i.checked = true; });
  }
  let view = '3b', api = null, apiP = null, glTimer = 0, light = 'gunduz', onScreen = false;
  const hasGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
  function cfg3(m) {
    const cm = n => (m.v[n] || 0) / 100, f = picked('front'), u = picked('up');
    const low = f.dataset.wood ? { wood: f.dataset.wood, hex: f.dataset.hex } : { hex: f.dataset.hex };
    const up = u.value === 'ayni' ? low : u.dataset.wood ? { wood: u.dataset.wood } : { hex: u.dataset.hex };
    return { model: picked('model').value, low, up, door: picked('door').value, finish: picked('finish').value,
      top: picked('top').value, splash: picked('splash').value, handle: picked('handle').value, metal: picked('metal').value,
      upper: picked('upper').value, floor: picked('floor').value, wallHex: picked('wall').dataset.hex,
      fridge: picked('fridge').value, oven: field('oven').checked, light,
      lay: m.lay, ada: m.ada, a: cm('a'), b: cm('b'), c: cm('c'), d: cm('d'), h: cm('h'), il: cm('il'), id: cm('id') };
  }
  function capText() {
    cap.textContent = `${picked('model').dataset.label} · ${picked('front').dataset.label} · ${picked('top').dataset.label} · ${picked('lay').dataset.label}${field('ada').checked ? ' + ada' : ''}`;
  }
  function sync3d() {
    if (!api) return;
    clearTimeout(glTimer);
    glTimer = setTimeout(() => {
      glTimer = 0;
      const m = measure();
      if (m) api.update(cfg3(m)).catch(previewError);
    }, 60);
  }
  function previewError(error) {
    console.error('3B önizleme güncellenemedi', error);
    stage.classList.remove('is-busy');
    qBadge.hidden = false;
    qBadge.classList.remove('is-done');
    qBadge.classList.add('is-error');
    qBadge.querySelector('b').textContent = '3B önizleme kullanılamıyor';
    qBadge.querySelector('i').hidden = true;
  }
  function progress(p) {
    if (p.ratio >= 0.5 && !stage.classList.contains('is-3d')) { stage.classList.add('is-3d'); stage.classList.remove('is-busy'); }
    qBadge.classList.remove('is-error');
    qBadge.querySelector('i').hidden = false;
    qBadge.hidden = false; qBadge.classList.toggle('is-done', p.ratio >= 1);
    qBadge.querySelector('i').style.setProperty('--p', p.ratio.toFixed(3));
    qBadge.querySelector('b').textContent = p.ratio >= 1 ? 'Hazır' : 'Çiziliyor %' + Math.round(p.ratio * 100);
  }
  function start3d() {
    if (!hasGL) return Promise.reject(new Error('WebGL 2'));
    if (apiP) return apiP;
    stage.classList.add('is-busy');
    apiP = import(new URL('js/studio.js?v=' + STUDIO_V, document.baseURI).href).then(mod => {
      gl.hidden = false; api = mod.create(gl); api.onProgress(progress);
      zoomBox.hidden = hint.hidden = false;
      const m = measure();
      if (onScreen) api.start();
      return m ? api.update(cfg3(m)).then(() => api) : api;
    });
    apiP.catch(() => {
      if (api) apiP = Promise.resolve(api); // Sonraki seçim aynı WebGL sahnesinde yeniden denenebilir.
      else { gl.hidden = true; apiP = null; zoomBox.hidden = hint.hidden = true; }
    });
    return apiP;
  }
  function setView() { start3d().catch(previewError); } // eski bağlantılar ve asistan aracı için
  zoomBox.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !api) return;
    if (b.id === 'cfgShot') return shot();
    if (+b.dataset.z) api.zoom(+b.dataset.z);
    else api.reset()?.catch(previewError);
  });
  gl.addEventListener('pointerdown', () => { hint.hidden = true; }, { once: true });
  stage.querySelectorAll('[data-light]').forEach(b => b.addEventListener('click', () => {
    if (light === b.dataset.light) return;
    light = b.dataset.light;
    stage.querySelectorAll('[data-light]').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    sync3d();
  }));

  /* ---------- görsel: küçük imza ve indirme ---------- */
  const logo = new Image(); logo.src = 'assets/mpando-logo.png?v=1';
  function branded(src) { // görselin sol altına küçük MPANDO imzası işler
    return new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const u = Math.max(10, Math.round(c.width / 90)), lh = u * 1.5, lw = logo.naturalWidth ? lh * logo.naturalWidth / logo.naturalHeight : 0;
        if (lw) {
          g.fillStyle = 'rgba(2,24,19,.62)'; const x = u, y = c.height - u - lh - u * 0.8, w = lw + u * 1.2, h = lh + u * 0.8;
          g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, u * 0.5); else g.rect(x, y, w, h); g.fill();
          g.drawImage(logo, x + u * 0.6, y + u * 0.4, lw, lh);
        }
        g.font = `600 ${Math.round(u * 1.05)}px Manrope, system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'bottom';
        g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = u * 0.6; g.fillStyle = 'rgba(255,255,255,.92)';
        g.fillText('akrasyamutfak.com', c.width - u, c.height - u);
        ok(c.toDataURL('image/jpeg', 0.93));
      };
      im.onerror = no; im.src = src;
    });
  }
  function download(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  async function shot() {
    const m = measure();
    if (!api || !m) return;
    try {
      if (glTimer) {
        clearTimeout(glTimer);
        glTimer = 0;
        await api.update(cfg3(m));
      }
      const image = await api.snapshotAsync('image/jpeg', 0.95);
      if (image) download(await branded(image), 'akrasya-mutfak-tasarimim.jpg');
    } catch (error) {
      previewError(error);
    }
  }

  /* ---------- mutfağınızda görün: fotoğraf + tasarım -> yapay zekâ görseli ---------- */
  (function inRoom() {
    const file = document.getElementById('cfgArFile'), box = document.getElementById('cfgArStage'), cmp = document.getElementById('cfgCmp');
    if (!file || !box) return;
    const before = document.getElementById('cfgArBefore'), after = document.getElementById('cfgArAfter'), range = document.getElementById('cfgArRange');
    const go = document.getElementById('cfgArGo'), save = document.getElementById('cfgArSave'), clear = document.getElementById('cfgArClear');
    const note = document.getElementById('cfgArMsg'), brand = document.getElementById('cfgArBrand'), tagL = cmp.querySelector('.cfg__cmp-tag--l');
    let photo = null, busy = false, mode = 'room';
    const tagR = document.getElementById('cfgArTagR'), hd = document.getElementById('cfgHd');
    // yapay zekâ servisi bu sunucuda hazır değilse bölüm hiç gösterilmez (çalışmayan düğme sunulmaz)
    (function () {
      const sec = document.getElementById('cfgAr'), note = document.getElementById('cfgArNote');
      const off = () => { if (sec) sec.hidden = true; if (note) note.hidden = true; };
      fetch('/api/durum').then(r => (r.ok ? r.json() : null)).then(j => { if (!j || !j.hazir) off(); }).catch(off);
    })();
    const setMode = k => { mode = k; tagR.textContent = k === 'render' ? '3B model' : 'Şimdiki hali'; go.textContent = k === 'render' ? 'Fotoğraf kalitesinde render al' : 'Tasarımımı bu mutfağa yerleştir'; clear.textContent = k === 'render' ? 'Kapat' : 'Fotoğrafı kaldır'; };
    const say = (t, k) => { note.textContent = t || ''; note.className = 'cfg__ar-msg' + (k ? ' is-' + k : ''); };
    const scaled = (im, max, q) => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
    function resetAfter() { after.removeAttribute('src'); cmp.classList.remove('has-after'); range.hidden = brand.hidden = tagL.hidden = save.hidden = true; cmp.style.setProperty('--x', '50%'); range.value = 50; }
    file.addEventListener('change', () => {
      const f = file.files && file.files[0]; file.value = '';
      if (!f) return;
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return say('Lütfen JPG, PNG ya da WebP biçiminde bir fotoğraf seçin.', 'err');
      if (f.size > 15 * 1024 * 1024) return say('Fotoğraf 15 MB sınırını aşıyor; daha küçük bir fotoğraf seçin.', 'err');
      const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(u);
        if (Math.min(im.naturalWidth, im.naturalHeight) < 480) return say('Fotoğraf çok küçük; en az 480 piksel genişlikte bir fotoğraf yükleyin.', 'err');
        photo = scaled(im, 1600, 0.9); before.src = photo; resetAfter(); box.hidden = false; setMode('room');
        say('Fotoğraf hazır. Tasarımınızı yukarıdan dilediğiniz gibi değiştirin, sonra yerleştirin.', 'ok');
        box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
      };
      im.onerror = () => { URL.revokeObjectURL(u); say('Fotoğraf okunamadı; başka bir dosya deneyin.', 'err'); };
      im.src = u;
    });
    clear.addEventListener('click', () => { photo = null; before.removeAttribute('src'); resetAfter(); box.hidden = true; say(''); });
    range.addEventListener('input', () => cmp.style.setProperty('--x', range.value + '%'));
    if (hd) hd.addEventListener('click', async () => {                 // 3B görüntüyü yapay zekâ ile fotoğraf kalitesine taşır
      if (busy) return;
      const m = measure(); if (!m) return say('Önce ölçüleri düzeltin: ' + msg.textContent, 'err');
      try { const a = await start3d(); await a.update(cfg3(m)); photo = await a.snapshotAsync('image/jpeg', 0.92); } catch (e) { return say('3B görünüm bu cihazda açılamadı.', 'err'); }
      before.src = photo; resetAfter(); box.hidden = false; setMode('render'); go.click();
    });
    go.addEventListener('click', async () => {
      if (busy || !photo) return;
      const m = measure();
      if (!m) return say('Önce ölçüleri düzeltin: ' + msg.textContent, 'err');
      busy = true; go.disabled = true; cmp.classList.add('is-busy'); say(mode === 'render' ? 'Fotoğraf kalitesinde görsel hazırlanıyor; bu işlem 20–60 saniye sürebilir.' : 'Tasarımınız mutfağınıza yerleştiriliyor; bu işlem 20–60 saniye sürebilir.');
      try {
        const a = await start3d(); await a.update(cfg3(m));
        const design = mode === 'render' ? photo : await a.snapshotAsync('image/jpeg', 0.9);
        const sel = {}; RADIO.forEach(n => { sel[n] = picked(n).value; }); sel.ada = m.ada; sel.oven = field('oven').checked;
        const r = await fetch('/api/mutfagimda-gor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ mode, design, sel, ar: before.naturalWidth / before.naturalHeight || 1.5 }, mode === 'render' ? {} : { photo })) });
        let j = null; try { j = await r.json(); } catch (e) { /* JSON değil */ }
        if (!r.ok || !j || !j.image) {
          const t = r.status === 503 ? 'Yapay zekâ görsel servisi henüz etkinleştirilmedi. Tasarımınızı teklif formuyla bize iletebilirsiniz; görseli biz hazırlayıp gönderelim.'
            : r.status === 429 ? 'Bugünkü görsel hakkınız doldu. Yarın yeniden deneyebilir ya da tasarımınızı teklif formuyla bize iletebilirsiniz.'
            : r.status === 413 ? 'Fotoğraf çok büyük; daha küçük bir fotoğraf deneyin.'
            : r.status === 404 || r.status === 405 || r.status === 501 ? 'Yapay zekâ görsel servisi bu sunucuda kurulu değil.'
            : j && j.code === 'quota' ? 'Yapay zekâ görsel servisi şu an kullanılamıyor (hesap bakiyesi ya da kotası dolmuş). Tasarımınızı teklif formuyla bize iletebilirsiniz.'
            : (j && j.error) || 'Görsel üretilemedi. Lütfen biraz sonra yeniden deneyin.';
          throw new Error(t);
        }
        const out = await branded(j.image);
        after.src = out; save.href = out; cmp.classList.add('has-after'); range.hidden = brand.hidden = tagL.hidden = save.hidden = false;
        say('Hazır. Ortadaki çizgiyi sürükleyerek önceki ve sonraki hali karşılaştırın.', 'ok');
      } catch (e) {
        say(e && e.message && !/fetch|network|load/i.test(e.message) ? e.message : 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edip yeniden deneyin.', 'err');
      } finally { busy = false; go.disabled = false; cmp.classList.remove('is-busy'); }
    });
  })();

  /* ---------- olaylar ---------- */
  // yerleşim değişince ada, yanlarında 80 cm geçiş kalacak şekilde kısaltılır (kullanıcı sonra değiştirebilir)
  function fitIsland() {
    if (!field('ada').checked) return;
    const lay = picked('lay').value, a = parseFloat(field('a').value), il = parseFloat(field('il').value);
    if (!isFinite(a) || !isFinite(il)) return;
    const free = a - (lay === 'l' ? DEPTH : lay === 'u' ? DEPTH * 2 : 0);
    const need = (lay === 'l' || lay === 'u') ? 160 : 0;
    const max = Math.floor((free - need) / 5) * 5;
    if (il > max && max >= +field('il').min) field('il').value = max;
  }
  form.addEventListener('change', e => {
    const n = e.target.name;
    if (n === 'model') preset(e.target.value);
    if (n === 'lay' || n === 'ada' || n === 'a') fitIsland();
    labels(); measure(); sync3d();
  });
  form.addEventListener('input', e => {
    if (e.target.type !== 'number') return;
    measure(); sync3d(); capText();
  });
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'number') { e.preventDefault(); e.target.blur(); } });

  document.getElementById('cfgShuffle').addEventListener('click', () => {
    const rand = n => { const o = all(n); o[Math.floor(Math.random() * o.length)].checked = true; };
    const before = GROUPS.map(n => picked(n).value).join();
    for (let k = 0; k < 8 && GROUPS.map(n => picked(n).value).join() === before; k++) GROUPS.forEach(rand);
    preset(picked('model').value);
    if (Math.random() > 0.5) rand('up');
    ['splash', 'floor'].forEach(rand);
    labels(); measure(); sync3d();
  });

  // seçimi teklif formuna taşı
  document.getElementById('cfgQuote').addEventListener('click', e => {
    const q = document.getElementById('quoteForm');
    if (!q) return;
    e.preventDefault();
    const m = measure();
    if (!m) { const badEl = form.querySelector('[aria-invalid="true"]'); if (badEl) badEl.focus(); return; }
    const set = (name, value) => {
      const options = [...q.querySelectorAll(`input[name="${name}"]`)];
      const match = options.find(i => i.dataset.studio ? i.dataset.studio.split(' ').includes(value) : i.value === value);
      if (match) match.checked = true;
      else {
        options.forEach(i => { i.checked = false; });
        console.warn('Teklifte eşleşmeyen seçim', name, value);
      }
    };
    set('urun', 'Mutfak Dolabı');
    set('yerlesim', m.ada ? 'Adalı' : { duz: 'Düz (tek duvar)', l: 'L', u: 'U', par: 'Paralel' }[m.lay]);
    set('kapak', picked('front').dataset.wood ? 'wood' : picked('finish').value);
    set('tezgah', picked('top').value);
    const note = q.querySelector('[name="not"]');
    if (note) {
      const TAG = 'Tasarım aracındaki seçimim:';
      const dims = [`A ${m.v.a} cm`];
      if (m.v.b) dims.push(`B ${m.v.b} cm`);
      if (m.v.c) dims.push(`C ${m.v.c} cm`);
      if (m.v.d) dims.push(`oda derinliği ${m.v.d} cm`);
      dims.push(`tavan ${m.v.h} cm`);
      if (m.ada) dims.push(`ada ${m.v.il}×${m.v.id} cm`);
      const line = `${TAG} Stil ${picked('model').dataset.label} · Alt dolap ${picked('front').dataset.label} · Üst dolap ${picked('up').dataset.label} · ${picked('door').dataset.label} · ${picked('finish').dataset.label} · Tezgah ${picked('top').dataset.label} · Tezgah arası ${picked('splash').dataset.label} · ${picked('handle').dataset.label} (${picked('metal').dataset.label}) · ${picked('upper').dataset.label} · ${picked('fridge').dataset.label}${field('oven').checked ? ' · ankastre fırın' : ''} · Zemin ${picked('floor').dataset.label} · Yerleşim ${picked('lay').dataset.label}${m.ada ? ' + ada' : ''} · ${dims.join(', ')} · Toplam dolap ${fmt(m.total)} m · Tasarım bağlantısı: ${shareURL()}`;
      note.value = [note.value.split('\n').filter(l => !l.startsWith(TAG)).join('\n').trim(), line].filter(Boolean).join('\n');
    }
    const len = q.querySelector('#uzunluk');
    if (len) { len.value = Math.min(+len.max, Math.max(+len.min, m.total / 100)); len.dispatchEvent(new Event('input', { bubbles: true })); }
    q.dispatchEvent(new Event('design-selected'));
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      onScreen = es[0].isIntersecting;
      if (onScreen) { if (api) api.start(); else start3d().catch(previewError); } else if (api) api.stop();
    }, { rootMargin: '300px' }).observe(stage);
  } else { onScreen = true; start3d().catch(previewError); }
  /* ---------- bağlantı ile tasarım: ?model=..&lay=..&a=..#tasarla (paylaşım ve yapay zekâ asistanları için) ---------- */
  const RADIO = ['model', 'front', 'up', 'door', 'finish', 'top', 'splash', 'lay', 'handle', 'metal', 'upper', 'fridge', 'floor', 'wall'];
  const ALIAS = { floor: { mese: 'balik' } }; // eski bağlantılar
  const NUM = ['a', 'b', 'c', 'd', 'h', 'il', 'id'];
  function apply(p) { // geçersiz ya da aralık dışı değerler yok sayılır
    const ok = [];
    RADIO.forEach(n => {
      if (p[n] == null) return;
      let val = String(p[n]).toLowerCase().replace(/[^a-z]/g, ''); if (ALIAS[n] && ALIAS[n][val]) val = ALIAS[n][val];
      const i = form.querySelector(`input[name="${n}"][value="${val}"]`);
      if (i) { i.checked = true; ok.push(n); }
    });
    if (ok.includes('model')) preset(picked('model').value, ok);
    if (p.ada != null) { field('ada').checked = /^(1|true|evet|var)$/i.test(String(p.ada)); ok.push('ada'); }
    if (p.oven != null) { field('oven').checked = /^(1|true|evet|var)$/i.test(String(p.oven)); ok.push('oven'); }
    NUM.forEach(n => {
      if (p[n] == null) return;
      const v = parseFloat(String(p[n]).replace(',', '.')), e = field(n);
      if (isFinite(v) && v >= +e.min && v <= +e.max) { e.value = Math.round(v); ok.push(n); }
    });
    if (ok.length) { if (!ok.includes('il')) fitIsland(); render(); }
    return ok;
  }
  function shareURL() {
    const q = new URLSearchParams(), on = visibleDims();
    RADIO.forEach(n => q.set(n, picked(n).value));
    q.set('ada', field('ada').checked ? '1' : '0'); q.set('oven', field('oven').checked ? '1' : '0');
    NUM.forEach(n => { if (on.has(n)) q.set(n, field(n).value); });
    return `${location.origin}/?${q}#tasarla`;
  }
  const shareBtn = document.getElementById('cfgShare');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    const u = shareURL();
    let txt = 'Bağlantı kopyalandı ✓';
    try {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'Mutfak tasarımım · Akrasya Mutfak', url: u }); return; }
      await navigator.clipboard.writeText(u);
    } catch (e) { if (e && e.name === 'AbortError') return; txt = 'Kopyalanamadı'; }
    shareBtn.textContent = txt;
    setTimeout(() => { shareBtn.textContent = 'Bağlantıyı kopyala'; }, 2400);
  });

  const qp = Object.fromEntries(new URLSearchParams(location.search));
  const fromLink = apply(qp);
  labels(); const first = measure();
  if (fromLink.length || qp.view) {
    // yükleme ekranı kalkınca ilgili bölüme git (yüklenirken sayfa kaydırılamıyor)
    const whenReady = fn => {
      if (!document.body.classList.contains('is-loading')) return setTimeout(fn, 60);
      const mo = new MutationObserver(() => { if (!document.body.classList.contains('is-loading')) { mo.disconnect(); setTimeout(fn, 120); } });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    };
    if (/^(1|true|evet)$/i.test(qp.teklif || '') && first) whenReady(() => document.getElementById('cfgQuote').click());
    else whenReady(() => document.getElementById('tasarla').scrollIntoView({ behavior: 'auto' }));
  }

  /* ---------- tarayıcı içi yapay zekâ ajanları (WebMCP, destekleyen tarayıcılarda) ---------- */
  try {
    const mc = navigator.modelContext;
    if (mc && (mc.registerTool || mc.provideContext)) {
      const en = n => [...form.querySelectorAll(`input[name="${n}"]`)].map(i => i.value);
      const props = {};
      RADIO.forEach(n => { props[n] = { type: 'string', enum: en(n) }; });
      NUM.forEach(n => { const e = field(n); props[n] = { type: 'number', minimum: +e.min, maximum: +e.max, description: `${NAMES[n]} (cm)` }; });
      props.ada = { type: 'boolean', description: 'Ada eklensin mi' };
      props.oven = { type: 'boolean', description: 'Ankastre fırın' };
      props.view = { type: 'string', enum: ['3b', 'foto'] };
      props.teklif = { type: 'boolean', description: 'Tasarımı teklif formuna aktar (form kullanıcı tarafından gönderilir)' };
      const tool = {
        name: 'mutfak_tasarla',
        description: 'Akrasya Mutfak tasarım aracında mutfağı verilen seçim ve ölçülerle (cm) kurar; toplam dolap uzunluğu, tezgah alanı, modül sayısı, uyarılar ve paylaşılabilir bağlantıyı döndürür. Fiyat hesaplamaz, kişisel veri göndermez.',
        inputSchema: { type: 'object', properties: props },
        async execute(input) {
          const inp = input || {};
          apply(inp); const m = measure();
          sync3d(); capText();
          const res = m
            ? { ozet: Object.fromEntries([...sum.querySelectorAll('div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])), uyarilar: m.warn, durum: msg.textContent, baglanti: shareURL() }
            : { hata: msg.textContent };
          if (inp.teklif && m) document.getElementById('cfgQuote').click();
          return { content: [{ type: 'text', text: JSON.stringify(res) }] };
        }
      };
      if (mc.registerTool) mc.registerTool(tool); else mc.provideContext({ tools: [tool] });
    }
  } catch (e) { /* desteklenmiyor */ }
})();
