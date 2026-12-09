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
  phone: '',
  whatsapp: '',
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
  $$('.js-wa-link').forEach(a => {
    a.setAttribute('href', waHref);
    if (!CONFIG.whatsapp) a.removeAttribute('target');
  });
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
  links.forEach(l => { const s = $(l.getAttribute('href')); if (s) io.observe(s); });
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
  // 1-30 ölçü çizgileri · 30-82 gövdeler · 82-124 kapaklar · 124-165 tezgah/ankastre
  // 165-212 ışıklar + aksesuar · 212-240 son kamera süzülmesi
  const COUNT = 240;
  const FMAP = [[0, 1], [0.07, 30], [0.24, 82], [0.40, 124], [0.55, 165], [0.72, 212], [1, 240]];
  const frameAt = p => {
    for (let k = 0; k < FMAP.length - 1; k++) {
      const [p0, f0] = FMAP[k], [p1, f1] = FMAP[k + 1];
      if (p <= p1) return lerp(f0, f1, clamp((p - p0) / (p1 - p0)));
    }
    return COUNT;
  };

  const player = new SeqPlayer(canvas, {
    count: COUNT,
    path: i => 'assets/seq/' + String(i).padStart(4, '0') + '.webp',
    maxDpr: 1.5,
    focus: [0.5, 0.5]
  });

  let intro = reduceMotion ? 1 : 0;   // açılışta ölçü çizgileri kendiliğinden çizilir
  let target = 0, current = 0, lastStage = -1, raf = 0, lastT = 0;

  function render(p) {
    // kare: ilk aşamada intro animasyonu ile kaydırmanın büyüğü
    player.render(Math.max(frameAt(p), 1 + intro * 27));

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
  const tick = setInterval(() => { render(current); if (player.loadedCount >= COUNT) clearInterval(tick); }, 250);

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

  function show(n) {
    step = n;
    panels.forEach(p => p.classList.toggle('is-active', +p.dataset.step === n));
    stepLis.forEach((li, i) => {
      li.classList.toggle('is-active', i + 1 === n);
      li.classList.toggle('is-done', i + 1 < n);
    });
    prev.disabled = n === 1;
    next.textContent = n === TOTAL ? 'Talebi Oluştur ✓' : 'İleri →';
    now.textContent = n;
    $$('.err', form).forEach(e => e.classList.remove('is-shown'));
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

    const wa = $('#sendWa');
    if (CONFIG.whatsapp) {
      wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
      wa.removeAttribute('aria-disabled'); wa.style.opacity = '';
    } else {
      wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true');
      wa.style.opacity = '.45'; wa.title = 'WhatsApp numarası henüz tanımlanmadı';
    }
    const mail = $('#sendMail');
    mail.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Fiyat teklifi talebi – ' + (data()['Ad Soyad'] || ''))}&body=${encodeURIComponent(text)}`;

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
    stepLis.forEach(li => { li.classList.remove('is-active'); li.classList.add('is-done'); });
    form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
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
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); next.click(); }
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
    if (!done.hidden) { done.hidden = true; nav.hidden = false; }
    show(1); updateSummary();
    $('#teklif').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }));

  show(1);
})();

/* Mobil: teklif formu ekrandayken alttaki sabit butonlar formun üstüne binmesin */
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
  const stage = document.getElementById('cfgStage');
  const imgs = [document.getElementById('cfgA'), document.getElementById('cfgB')];
  const cap = document.getElementById('cfgCap');
  const GROUPS = ['front', 'wood', 'top', 'isl'];
  const LBL = { front: 'cfgLblFront', wood: 'cfgLblWood', top: 'cfgLblTop', isl: 'cfgLblIsl' };
  const picked = n => form.querySelector(`input[name="${n}"]:checked`);
  const all = n => [...form.querySelectorAll(`input[name="${n}"]`)];
  const state = () => Object.fromEntries(GROUPS.map(n => [n, picked(n).value]));
  const url = s => `assets/cfg/${s.front}-${s.wood}-${s.top}-${s.isl}.webp`;
  const cache = new Map();
  const load = src => {
    if (!cache.has(src)) cache.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(src); i.onerror = no; i.src = src; }));
    return cache.get(src);
  };
  let front = 0, token = 0, seen = false;

  function labels() {
    GROUPS.forEach(n => (document.getElementById(LBL[n]).textContent = picked(n).dataset.label));
    cap.textContent = ['front', 'wood', 'top', 'isl'].map(n => picked(n).dataset.label.replace(' (tek duvar)', '')).join(' · ');
  }
  function warm() { // bir tık uzaktaki seçenekleri önden indir
    const s = state();
    GROUPS.forEach(n => all(n).forEach(i => { if (i.value !== s[n]) load(url({ ...s, [n]: i.value })).catch(() => {}); }));
  }
  function render() {
    labels();
    const src = url(state()), my = ++token;
    stage.classList.add('is-busy');
    load(src).then(() => {
      if (my !== token) return;
      const next = imgs[1 - front];
      next.src = src;
      (next.decode ? next.decode().catch(() => {}) : Promise.resolve()).then(() => {
        if (my !== token) return;
        next.classList.add('is-on'); imgs[front].classList.remove('is-on');
        front = 1 - front; stage.classList.remove('is-busy');
        if (seen) (window.requestIdleCallback || setTimeout)(warm);
      });
    }).catch(() => stage.classList.remove('is-busy'));
  }
  form.addEventListener('change', render);

  document.getElementById('cfgShuffle').addEventListener('click', () => {
    const before = url(state());
    for (let k = 0; k < 6 && url(state()) === before; k++)
      ['front', 'wood', 'top'].forEach(n => { const o = all(n); o[Math.floor(Math.random() * o.length)].checked = true; });
    render();
  });

  // seçimi teklif formuna taşı
  document.getElementById('cfgQuote').addEventListener('click', e => {
    const q = document.getElementById('quoteForm');
    if (!q) return;
    e.preventDefault();
    const s = state();
    const set = (name, value) => { const i = [...q.querySelectorAll(`[name="${name}"]`)].find(x => x.value === value); if (i) i.checked = true; };
    set('urun', 'Mutfak Dolabı');
    set('yerlesim', s.isl === 'ada' ? 'Adalı' : 'Düz (tek duvar)');
    set('kapak', 'Mat lake');
    set('tezgah', s.top === 'siyah' ? 'Doğal mermer / granit' : 'Kuvars');
    const note = q.querySelector('[name="not"]');
    if (note) {
      const line = `Tasarım aracındaki seçimim: Kapak ${picked('front').dataset.label} (mat lake) · Ahşap ${picked('wood').dataset.label} · Tezgah ${picked('top').dataset.label} · Yerleşim ${picked('isl').dataset.label}`;
      note.value = [note.value.split('\n').filter(l => !l.startsWith('Tasarım aracındaki seçimim:')).join('\n').trim(), line].filter(Boolean).join('\n');
    }
    q.dispatchEvent(new Event('change', { bubbles: true }));
    q.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('teklif').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { seen = true; warm(); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(stage);
  } else seen = true;
  labels();
})();
