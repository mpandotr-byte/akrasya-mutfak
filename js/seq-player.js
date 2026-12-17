/* ==========================================================
   SeqPlayer — kaydırmayla oynatılan render karesi dizisi
   - Kareler öncelik sırasıyla yüklenir (her 24. kare → 12 → 6 → 3 → hepsi);
     henüz gelmeyen kare yerine en yakın yüklü kare çizilir.
   - İki komşu kare arasında alfa karışımı: kaydırma ne kadar yavaş olursa olsun akıcı.
   - Canvas "cover" çizimi, DPR sınırlı, görünmezken çizim yok.
   ========================================================== */
(function () {
  class SeqPlayer {
    constructor(canvas, opts) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.count = opts.count;
      this.path = opts.path;              // i (1..count) → url
      this.gate = opts.gate || null;      // ince kareler bu söz çözülünce yüklenir (ör. ilk kaydırma)
      this.minStep = opts.minStep || 1;   // veri tasarrufunda 3: her 3 kareden biri
      this.maxDpr = opts.maxDpr || 1.5;
      this.focus = opts.focus || [0.5, 0.5];
      this.imgs = new Array(this.count + 1);
      this.ok = new Uint8Array(this.count + 1);
      this.firstFailed = false;
      this.frame = 1; this.drawn = -1;
      this.zoom = 1; this.panX = 0; this.panY = 0;
      this.visible = true;
      this.resize = this.resize.bind(this);
      addEventListener('resize', this.resize);
      this.resize();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { this.visible = es[0].isIntersecting; if (this.visible) this.render(this.frame); }).observe(canvas);
      }
    }

    order() {
      const seen = new Uint8Array(this.count + 1), out = [];
      for (const step of [24, 12, 6, 3, 1].filter(st => st >= this.minStep)) {
        for (let i = 1; i <= this.count; i += step) if (!seen[i]) { seen[i] = 1; out.push(i); }
        if (!seen[this.count]) { seen[this.count] = 1; out.push(this.count); }
      }
      return out;
    }

    /** Önce ilk kareyi ve kaba geçişi yükler; `first` hazır olunca çözülür, tamamı arkadan gelir. */
    load(onProgress) {
      const q = this.order();
      const firstN = q.findIndex(i => i !== 1 && (i - 1) % 24 !== 0 && i !== this.count);
      const need = firstN > 0 ? firstN : 12;
      // kaba geçiş (24/12/6 adımlı kareler) hemen; ince kareler kapı açılınca
      let coarse = 0;
      { const seen = new Uint8Array(this.count + 1); for (const st of [24, 12, 6]) { for (let i = 1; i <= this.count; i += st) if (!seen[i]) { seen[i] = 1; coarse++; } if (!seen[this.count]) { seen[this.count] = 1; coarse++; } } }
      let open = !this.gate;
      let pump = () => {};
      if (this.gate) this.gate.then(() => { open = true; pump(); });
      let done = 0, idx = 0, active = 0;
      return new Promise(resolveFirst => {
        let resolved = false;
        const next = () => {
          while (active < 6 && idx < q.length && (open || idx < coarse)) {
            const i = q[idx++]; active++;
            const im = new Image(); im.decoding = 'async';
            im.onload = () => {
              const fin = () => { this.imgs[i] = im; this.ok[i] = 1; end(); };
              im.decode ? im.decode().then(fin, fin) : fin();
            };
            im.onerror = () => {
              if (i === 1) this.firstFailed = true;
              end();
            };
            im.src = this.path(i);
          }
        };
        const end = () => {
          active--; done++;
          if (onProgress) onProgress(Math.min(1, done / need), Math.min(1, done / (open ? q.length : coarse)));
          if (!resolved && done >= need && (this.ok[1] || this.firstFailed)) { resolved = true; resolveFirst(this); }
          next();
        };
        pump = next;
        next();
      });
    }

    resize() {
      const dpr = Math.min(this.maxDpr, devicePixelRatio || 1);
      const w = Math.round(this.c.clientWidth * dpr), h = Math.round(this.c.clientHeight * dpr);
      if (w && h && (w !== this.c.width || h !== this.c.height)) { this.c.width = w; this.c.height = h; this.drawn = -1; }
    }

    nearest(i) {
      if (this.ok[i]) return i;
      for (let d = 1; d < this.count; d++) {
        if (i - d >= 1 && this.ok[i - d]) return i - d;
        if (i + d <= this.count && this.ok[i + d]) return i + d;
      }
      return 0;
    }

    drawImg(im, alpha) {
      const cw = this.c.width, ch = this.c.height, iw = im.naturalWidth, ih = im.naturalHeight;
      const s = Math.max(cw / iw, ch / ih) * this.zoom;
      const dw = iw * s, dh = ih * s;
      const fx = this.focus[0], fy = this.focus[1];
      let x = cw / 2 - dw * fx + (this.panX * cw), y = ch / 2 - dh * fy + (this.panY * ch);
      x = Math.min(0, Math.max(cw - dw, x)); y = Math.min(0, Math.max(ch - dh, y));
      this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(im, x, y, dw, dh);
    }

    /** f: 1..count (ondalıklı) */
    render(f) {
      this.frame = f = Math.max(1, Math.min(this.count, f));
      // Açılış karesi geç gelirse henüz kurulmamış dolapları önden gösterme.
      if (!this.visible || (f === 1 && !this.ok[1] && !this.firstFailed)) return;
      const a = Math.floor(f), t = f - a;
      const ia = this.nearest(a), ib = this.nearest(Math.min(this.count, a + 1));
      if (!ia) return;
      const key = ia + ':' + ib + ':' + (ia !== ib ? Math.round(t * 24) : 0) + ':' + this.zoom.toFixed(4) + ':' + this.panX.toFixed(4) + ':' + this.c.width;
      if (key === this.drawn) return;
      this.drawn = key;
      this.drawImg(this.imgs[ia], 1);
      if (ib && ib !== ia && t > 0.02) this.drawImg(this.imgs[ib], t);
      this.ctx.globalAlpha = 1;
    }
  }
  window.SeqPlayer = SeqPlayer;
})();
