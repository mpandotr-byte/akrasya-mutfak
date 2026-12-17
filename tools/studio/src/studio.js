/* Akrasya Mutfak · Stüdyo 3B motoru
   Mutfağı girilen ölçülerle gerçek ölçekte kurar (birim: metre). Kamera dururken sahne
   kareler biriktirilerek yumuşak gölge, ortam gölgesi ve kenar yumuşatma oluşur; hareket ederken tek kare çizilir.
   Derleme: tools/studio içinde `npm run build` -> js/studio.js */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const BD = 0.60, BH = 0.72, PL = 0.10, WT = 0.03, CT = PL + BH + WT; // alt dolap derinlik/yükseklik, baza, tezgah
const UD = 0.36, UY = 1.42;                                            // üst dolap derinliği ve alt kotu
const G = 0.0045;                                                       // kapak arası boşluk
const WOODTINT = {}, WOODGAIN = { ceviz: 1.12, mese: 1.04, siyahmese: 1.1 };   // ahşap: Poly Haven CC0 kaplama dokuları (tools/studio/ph-textures.py)
const METAL = { siyah: ['#19191B', 0.4, 0], pirinc: ['#B08A4E', 0.26, 1], inox: ['#C4C7CA', 0.3, 1] };

/* Işık modeli için üç küçük gölgelendirici yaması (bir kez uygulanır):
   1) nokta ışığa çok yakın yüzeylerde 1/d² patlamasın (0,55 m altında sabitlenir; seken ışıkta 1,4 m),
   2) örneklenen spot ışıklar (gök, seken ışık, armatür) yalnız yayınık ışık verir; parlamalar ortam yansıması,
      zemin yansıması, alan ışıkları ve güneşten gelir (yoksa parlak yüzeylerde nokta nokta iz kalır),
   3) ortamın gölgesiz yayınık katkısı kısılır (ENV_DIFFUSE) ve alan ışıklarının yayınık kısmı uRectDiff ile açılıp kapanır. */
let PATCHED = false;
function patchShaders() {
  if (PATCHED) return; PATCHED = true;
  const C = THREE.ShaderChunk;
  C.lights_pars_begin = C.lights_pars_begin.replace('decayExponent ), 0.01 )', 'decayExponent ), 0.3 )');
  const RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const f = C.lights_fragment_begin, a = f.indexOf('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )'), b = a < 0 ? -1 : f.indexOf(RE, a);
  if (b > 0) C.lights_fragment_begin = f.slice(0, b) + '{ if ( spotLight.decay > 2.0005 ) { vec3 vd = spotLight.position - geometryPosition; float d2 = dot( vd, vd ); directLight.color *= max( d2, 0.3 ) / max( d2, 2.0 ); }\nvec3 sS = reflectedLight.directSpecular;\n#ifdef USE_CLEARCOAT\nvec3 sC = clearcoatSpecularDirect;\n#endif\n' + RE + '\nreflectedLight.directSpecular = sS;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect = sC;\n#endif\n}' + f.slice(b + RE.length);
  C.lights_physical_pars_fragment = 'uniform float uRectDiff;\n#define ENV_DIFFUSE 0.13\n' + C.lights_physical_pars_fragment
    .replace('reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );', 'reflectedLight.directDiffuse += uRectDiff * lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );')
    .replace('reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;', 'reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance * ENV_DIFFUSE;');
}

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function create(canvas, opts = {}) {
  patchShaders();
  const touch = matchMedia('(pointer: coarse)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches || touch;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  // Panel değiştikçe CSS aynı 8:5 kareyi ölçekler. Çizim tamponunu sadece bir kere ayır.
  // Geniş ekranda stüdyo sütunu en fazla 1088 px, telefonda ekran genişliğiyle sınırlı.
  const pixelRatio = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2);
  const frameWidth = Math.max(768, Math.ceil((touch ? Math.min(screen.width, 1088) : 1088) * pixelRatio / 8) * 8);
  const frameHeight = frameWidth * 5 / 8;
  renderer.setSize(frameWidth, frameHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.97;   // nötr eşleme: renkler seçilen tona sadık kalır
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  RectAreaLightUniformsLib.init();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#E9F1FB');
  const pmrem = new THREE.PMREMGenerator(renderer);
  // temel ortam: üstte gökyüzü, altta sıcak zemin yansıması (ilk karede ve oda yansıması alınırken kullanılır)
  function baseEnv(top, bottom) {
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), col = [], t = new THREE.Color(top), bt = new THREE.Color(bottom), c = new THREE.Color();
    for (let i = 0; i < g.attributes.position.count; i++) { const k = Math.pow(g.attributes.position.getY(i) / 20 + 0.5, 1.2); c.lerpColors(bt, t, k); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = pmrem.fromScene(sc, 0.02); g.dispose(); return rt;
  }
  let envBase = null, envRoom = null;
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cubeCam = new THREE.CubeCamera(0.1, 40, cubeRT);

  const sun = new THREE.DirectionalLight('#FFEBD0', 4.2);
  sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096); sun.shadow.bias = -0.00015; sun.shadow.normalBias = 0.008;
  scene.add(sun, sun.target);
  /* Örneklenen ışıklar: her karede başka bir noktaya taşınır, kareler birikince alan ışığı gibi davranır.
     sky  = pencere açıklığından giren gök ışığı,  vpl = yüzeylerden seken dolaylı ışık (renk taşır),
     prac = LED şerit, sarkıt ve tavan spotları (gölgeli). */
  const mkSpot = (size, near, nb) => { const l = new THREE.SpotLight('#ffffff', 0, 0, 1.2, 1, 2); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.camera.near = near; l.shadow.camera.far = 25; l.shadow.bias = -0.00006; l.shadow.normalBias = nb; scene.add(l, l.target); return l; };
  const sky = mkSpot(mobile ? 1024 : 2048, 0.1, mobile ? 0.03 : 0.02);
  const vpl = mkSpot(mobile ? 512 : 1024, 0.05, 0.035); vpl.shadow.bias = -0.00008; vpl.decay = 2.001;   // işaret: bu ışığa daha geniş yakın-mesafe sınırı uygulanır
  const vpl2 = mobile ? null : mkSpot(1024, 0.05, 0.035); if (vpl2) { vpl2.shadow.bias = -0.00008; vpl2.decay = 2.001; }   // masaüstünde örnek başına iki seken ışık: lekelenme yarıya iner
  const VPLN = vpl2 ? 2 : 1;
  const prac = mobile ? null : mkSpot(1024, 0.05, 0.01);
  const bounce = new THREE.HemisphereLight('#C9CDD6', '#C9A27A', 0.4); scene.add(bounce);   // yalnız önizleme dolgusu; biriken karelerde neredeyse kapalı
  const LOBE = 1 - Math.cos(1.2), GC = 1 / (Math.PI * LOBE), RECT = { value: 1 };
  let VPL_GAIN = 2.2, PRAC_GAIN = 1.0, skyI = 0, fillPrev = 0.4, fillAcc = 0.04, portal = null, vplSeq = [], pracSeq = [], pracPrev = null;

  const camera = new THREE.PerspectiveCamera(33, frameWidth / frameHeight, 0.2, 45);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.26; controls.maxPolarAngle = Math.PI * 0.5; controls.rotateSpeed = 0.6;
  canvas.style.touchAction = 'pan-y';

  /* ---------- kare biriktirme: her kare hafif kaydırılmış ışık ve kamerayla çizilir, ortalaması gösterilir ---------- */
  const TARGET = opts.samples || (mobile ? 64 : 256);
  const rtOpts = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
  const rtFrame0 = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({ samples: 4 }, rtOpts)), rtFrame = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({}, rtOpts));   // çok örneklemeli hedef yalnız ilk karede; sonrakiler piksel kaydırmayla yumuşar
  const rtAcc = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({ depthBuffer: false }, rtOpts));
  const rtPrev = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({ depthBuffer: false }, rtOpts)), rtMix = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({ depthBuffer: false }, rtOpts));
  const FADE1 = Math.min(mobile ? 44 : 120, TARGET >> 1), FADE0 = Math.min(mobile ? 12 : 30, FADE1 >> 2);   // ilk kareler gösterilmez; sabit önizlemeden birikmiş görüntüye yumuşak geçilir (titreme olmaz)
  const blendQ = new FullScreenQuad(new THREE.MeshBasicMaterial({ map: rtFrame.texture, transparent: true, opacity: 1, depthTest: false, depthWrite: false, toneMapped: false }));
  // Tek sabit kamera için temas gölgesini bir defa çıkar. Işık örneklerinde aynı haritayı kullan.
  const aoScale = Math.min(1, (mobile ? 840 : 1440) / frameWidth);
  const ao = new GTAOPass(scene, camera, Math.round(frameWidth * aoScale), Math.round(frameHeight * aoScale), null, {
    radius: 0.19, thickness: 0.13, distanceExponent: 1.8, scale: 1.32, samples: mobile ? 30 : 50
  }, { samples: mobile ? 24 : 36, radius: 4, radiusExponent: 1, rings: 3, depthPhi: 0.035, normalPhi: 2 });
  ao.output = GTAOPass.OUTPUT.Off;
  const shaded = new FullScreenQuad(new THREE.MeshBasicMaterial({
    map: rtFrame.texture, aoMap: ao.gtaoMap, aoMapIntensity: 0.92,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false
  }));
  const outPass = new OutputPass(); outPass.renderToScreen = true;
  try { const om = outPass.material, k = 'gl_FragColor = texture2D( tDiffuse, vUv );'; if (om.fragmentShader.includes(k)) { om.fragmentShader = om.fragmentShader.replace(k, k + '\n\tgl_FragColor.rgb *= mix( 0.84, 1.0, 1.0 - smoothstep( 0.3, 0.92, length( vUv - 0.5 ) ) );');
    // görüntü kodlandıktan sonra: hafif kontrast eğrisi, gölgede serin / ışıkta sıcak ton, ince film greni ve renk bandı önleyici titreşim
    const f = om.fragmentShader, e = f.lastIndexOf('}');
    om.fragmentShader = f.slice(0, e).replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse;\n\tuniform vec2 uSeed; uniform float uGrain;\n\tfloat h12( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }')
      + '\t{ vec3 c = gl_FragColor.rgb; float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.07 ); c *= mix( vec3( 0.985, 1.0, 1.02 ), vec3( 1.02, 1.0, 0.975 ), smoothstep( 0.0, 0.9, l ) ); c += ( h12( gl_FragCoord.xy + uSeed ) - 0.5 ) * uGrain * ( 1.0 - 0.6 * l ); c += ( h12( gl_FragCoord.xy + uSeed + 17.3 ) + h12( gl_FragCoord.xy + uSeed + 61.7 ) - 1.0 ) / 255.0; gl_FragColor.rgb = clamp( c, 0.0, 1.0 ); }\n' + f.slice(e);
    outPass.uniforms.uSeed = { value: new THREE.Vector2() }; outPass.uniforms.uGrain = { value: 0.011 };
    om.needsUpdate = true; } } catch (e) { /* mercek etkileri isteğe bağlı */ }
  // parlama: yalnız çok parlak yerler (pencere, LED, spot) çevresine hafif ışık taşırır
  const rtPost = new THREE.WebGLRenderTarget(frameWidth, frameHeight, Object.assign({ depthBuffer: false }, rtOpts));
  const bloom = new UnrealBloomPass(new THREE.Vector2(frameWidth, frameHeight).multiplyScalar(mobile ? 0.5 : 1), 0.09, 0.7, 2.4); bloom.highPassUniforms.smoothWidth.value = 0.6;
  // Yerleşim değişiminde iki ayrı mutfağı tüm kare boyunca üst üste gösterme.
  // Malzeme ve ışık seçimlerinde her piksel aynı anda yeni tona geçer.
  const dissolve = new FullScreenQuad(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: {
      previousFrame: { value: rtPrev.texture }, nextFrame: { value: rtAcc.texture },
      amount: { value: 0 }, sweep: { value: false }
    },
    vertexShader: `varying vec2 coord;
      void main() { coord = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `varying vec2 coord;
      uniform sampler2D previousFrame, nextFrame;
      uniform float amount;
      uniform bool sweep;
      void main() {
        float t = amount;
        if (sweep) {
          float x = 0.9 * coord.x + 0.1 * (1.0 - coord.y);
          t = smoothstep(x - 0.18, x + 0.18, amount * 1.36 - 0.18);
        }
        vec3 a = texture2D(previousFrame, coord).rgb;
        vec3 b = texture2D(nextFrame, coord).rgb;
        gl_FragColor = vec4(mix(a, b, t), 1.0);
      }`
  }));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Son görünen karenin ışığını da sakla. Özellikle gündüz/akşam değişiminde
  // önceki kareyi yeni pozlamayla göstermek kısa bir parlama oluşturur.
  let displayed = null, shownNight = 0, nightTarget = 0, fade = null;
  let layout = '', shownLayout = '';
  function present(src, night = nightTarget) {
    displayed = src;
    shownNight = night;
    renderer.toneMappingExposure = 1.04 + 0.18 * night;
    bloom.strength = 0.09 + 0.08 * night;
    bloom.threshold = 1.45 - night * 1.28;
    const bm = blendQ.material, ac = renderer.autoClear; renderer.autoClear = false;
    renderer.setRenderTarget(rtPost); bm.map = src.texture; bm.opacity = 1; blendQ.render(renderer);
    try { bloom.render(renderer, null, rtPost); } catch (e) { /* parlama olmadan devam */ }
    if (outPass.uniforms.uSeed) outPass.uniforms.uSeed.value.set((acc * 7.31) % 97, (acc * 3.17) % 89);
    outPass.render(renderer, null, rtPost); renderer.autoClear = ac;
  }
  let acc = 0;
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const fr = x => x - Math.floor(x), PHI = 0.6180339887, R2A = 0.7548776662, R2B = 0.5698402910;   // her örnekleme boyutu ayrı dizi kullanır

  /* ---------- dokular ---------- */
  const BASE = new URL('../assets/', import.meta.url).href, loader = new THREE.TextureLoader(), TEX = new Map();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function tex(path, srgb) {
    if (!TEX.has(path)) TEX.set(path, new Promise((ok, reject) => loader.load(BASE + path + '?v=9', t => {
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; ok(t);
    }, undefined, () => {
      TEX.delete(path);
      reject(new Error('Doku yüklenemedi: ' + path));
    })));
    return TEX.get(path);
  }
  const pbr = async n => { const [map, normalMap, roughnessMap] = await Promise.all([tex(`studio/tx/${n}-diff.webp`, true), tex(`studio/tx/${n}-nor.webp`), tex(`studio/tx/${n}-rough.webp`)]); return { map, normalMap, roughnessMap }; };
  function tileTex() { // metro fayans: 20x10 cm, yarım şaşırtmalı
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), r = rng(9);
    g.fillStyle = '#C9C5BC'; g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) for (let col = -1; col < 2; col++) {
      const x = col * 256 + (row % 2 ? 128 : 0), y = row * 128, v = 236 + Math.round(r() * 10);
      g.fillStyle = `rgb(${v},${v - 1},${v - 5})`; g.fillRect(x + 3, y + 3, 250, 122);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; return t;
  }
  const TILE = tileTex();
  /* seramik zeminler: doku tarayıcıda üretilir (1024 px = 1,2 m). 60x60 karo ya da 60x120 yarım şaşırtmalı mermer görünümlü */
  const CER = { sbej: { base: [200, 187, 167], grout: '#857A6A', tone: 5, speck: 0.5, rough: 0.5, k: 0.1 }, sgri: { base: [156, 156, 152], grout: '#5E5E5B', tone: 5, speck: 0.6, rough: 0.55, k: 0.1 },
    santrasit: { base: [70, 72, 76], grout: '#2E2F31', tone: 4, speck: 0.5, rough: 0.5, k: 0.14 }, smermer: { base: [222, 220, 214], grout: '#8E8A82', tone: 3, speck: 0, rough: 0.3, k: 0.2, long: 1 } };
  const CERTEX = new Map();
  function cerTex(key) {
    if (CERTEX.has(key)) return CERTEX.get(key);
    const o = CER[key], N = 1024, T = N / 2, GR = 4, r = rng(key.length * 131 + key.charCodeAt(1) * 17 + 7), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const cd = mk(), g = cd.getContext('2d'), cn = mk(), n = cn.getContext('2d');
    g.fillStyle = o.grout; g.fillRect(0, 0, N, N); n.fillStyle = 'rgb(128,128,255)'; n.fillRect(0, 0, N, N);
    const tiles = [];                                                                    // [x, y, w, h] (derz dahil hücre)
    if (o.long) for (let row = 0; row < 2; row++) tiles.push([0, row * T, N, T]);
    else for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) tiles.push([col * T, row * T, T, T]);
    tiles.forEach(([x, y, w, h]) => {
      const dv = (r() - 0.5) * 2 * o.tone, c3 = o.base.map(v => Math.round(Math.max(0, Math.min(255, v + dv))));
      g.save(); g.beginPath(); g.rect(x + GR / 2, y + GR / 2, w - GR, h - GR); g.clip();
      g.fillStyle = `rgb(${c3[0]},${c3[1]},${c3[2]})`; g.fillRect(x, y, w, h);
      for (let k = 0; k < 14; k++) { const cx = x + r() * w, cy = y + r() * h, rr = 60 + r() * 160, gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr), d = r() < 0.5 ? 255 : 0;   // bulutlu ton geçişleri
        gr.addColorStop(0, `rgba(${d},${d},${d},${0.035 + r() * 0.03})`); gr.addColorStop(1, `rgba(${d},${d},${d},0)`); g.fillStyle = gr; g.fillRect(x, y, w, h); }
      if (o.speck) for (let k = 0; k < 1500; k++) { const d = r() < 0.5 ? 255 : 0; g.fillStyle = `rgba(${d},${d},${d},${0.05 + r() * 0.1 * o.speck})`; g.fillRect(x + r() * w, y + r() * h, 1 + r() * 1.5, 1 + r() * 1.5); }   // ince benek
      if (o.long) {                                                                      // mermer damarları: her karoda farklı
        try { g.filter = 'blur(2.2px)'; } catch (e) { /* bulanıklık yoksa keskin kalır */ }
        for (let k = 0; k < 5; k++) { let px = x + r() * w, py = y + r() * h, a = (r() - 0.5) * 1.2 + (r() < 0.5 ? 0 : Math.PI); const main = k < 2;
          g.strokeStyle = `rgba(${118 + r() * 30},${116 + r() * 28},${112 + r() * 26},${main ? 0.55 : 0.28})`; g.lineWidth = main ? 2.2 + r() * 2.5 : 0.8 + r() * 1.2; g.beginPath(); g.moveTo(px, py);
          for (let q = 0; q < 26; q++) { a += (r() - 0.5) * 0.7; px += Math.cos(a) * 26; py += Math.sin(a) * 26; g.lineTo(px, py); } g.stroke(); }
        g.filter = 'none'; }
      g.restore();
      const e = 3;                                                                       // karo kenar pahı: normal haritasında eğimli şerit
      n.fillStyle = 'rgb(176,128,236)'; n.fillRect(x + w - GR / 2 - e, y, e, h); n.fillStyle = 'rgb(80,128,236)'; n.fillRect(x + GR / 2, y, e, h);
      n.fillStyle = 'rgb(128,80,236)'; n.fillRect(x, y + h - GR / 2 - e, w, e); n.fillStyle = 'rgb(128,176,236)'; n.fillRect(x, y + GR / 2, w, e);
    });
    if (o.long) [cd, cn].forEach(cv => { const s = mk(); s.getContext('2d').drawImage(cv, 0, 0); const x2 = cv.getContext('2d'); x2.drawImage(s, 0, T, N, T, T, T, N, T); x2.drawImage(s, 0, T, N, T, T - N, T, N, T); });   // alt sıra yarım karo kaydırılır (sarımda dikişsiz)
    const fin = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; return t; };
    const out = { map: fin(cd, true), normalMap: fin(cn, false), roughnessMap: null };
    CERTEX.set(key, out); return out;
  }

  /* ---------- malzemeler ---------- */
  const std = o => new THREE.MeshStandardMaterial(o), phy = o => new THREE.MeshPhysicalMaterial(o);
  const M = {
    low: phy({ color: '#1F4A3D', vertexColors: true }), up: phy({ color: '#1F4A3D', vertexColors: true }),
    stone: phy({ roughness: 0.16, clearcoat: 0.4, clearcoatRoughness: 0.1 }),
    splash: phy({ roughness: 0.2 }),
    deco: phy({ roughness: 0.5 }),
    floor: std({ roughness: 0.5 }),
    wall: std({ color: '#E4DED3', roughness: 0.92 }),
    ceil: std({ color: '#F1EFEA', roughness: 0.95 }),
    trim: std({ color: '#EFECE5', roughness: 0.6 }),
    plinth: std({ color: '#1A1A1B', roughness: 0.55 }),
    gap: std({ color: '#060606', roughness: 1 }),
    steel: phy({ color: '#D5D7D9', roughness: 0.3, metalness: 1, anisotropy: 0.6 }),   // fırçalı çelik: parlama fırça yönüne dik uzar
    chrome: std({ color: '#DADDE0', roughness: 0.08, metalness: 1 }),
    glass: phy({ color: '#050506', roughness: 0.05, metalness: 0 }),
    black: std({ color: '#1B1B1D', roughness: 0.42, metalness: 0 }),
    handle: std({ color: '#19191B', roughness: 0.4, metalness: 0 }),
    ring: std({ color: '#5A5A60', roughness: 0.12 }),
    seat: std({ color: '#E3DBCB', roughness: 0.95 }),
    bronze: std({ color: '#967350', metalness: 0.82, roughness: 0.34 }),
    linen: std({ color: '#E3D8C4', vertexColors: true, side: THREE.DoubleSide, roughness: 1, emissive: '#FFF6E8' }),
    clay: std({ color: '#D5C9B6', roughness: 0.8 }),
    leaf: std({ color: '#4F6A43', roughness: 0.75 }),
    glow: std({ color: '#FFFFFF', emissive: '#FFE2B8', emissiveIntensity: 3 }),
    spot: std({ color: '#FFFFFF', emissive: '#FFF0DC', emissiveIntensity: 2.2 }),
    paper: std({ color: '#FFF6E6', roughness: 1, emissive: '#FFE6BC', emissiveIntensity: 1.6 }),
    frame: std({ color: '#1C1C1E', roughness: 0.45, metalness: 0 }),
    pane: phy({ color: '#000000', roughness: 0.03, metalness: 0, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })   // cam: manzarayı grileştirmez, yalnız yansıma ekler
  };
  const glyph = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); draw(g); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  const uiFont = px => '300 ' + px + 'px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const uiIcon = (g, x, y, k) => { g.beginPath();                                                   // dokunmatik simgeler: ince çizgi
    if (k === 0) { g.arc(x, y, 9, -1.1, 4.25); g.moveTo(x, y - 12); g.lineTo(x, y - 3); }            // açma-kapama
    else if (k === 1) { g.rect(x - 10, y - 9, 20, 18); g.moveTo(x - 6, y - 4); g.lineTo(x + 6, y - 4); g.moveTo(x - 6, y + 4); g.lineTo(x + 6, y + 4); }   // alt-üst ısıtma
    else if (k === 2) { g.arc(x, y, 10, 0, 6.2832); g.moveTo(x + 3, y); g.arc(x, y, 3, 0, 6.2832); }  // fan
    else if (k === 3) { g.moveTo(x - 8, y); g.lineTo(x + 8, y); }                                     // eksi
    else if (k === 4) { g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.moveTo(x, y - 8); g.lineTo(x, y + 8); }   // artı
    else if (k === 5) { g.arc(x, y, 10, 0, 6.2832); g.moveTo(x, y - 6); g.lineTo(x, y); g.lineTo(x + 5, y + 3); }   // zamanlayıcı
    else { g.moveTo(x - 9, y + 7); g.lineTo(x - 9, y - 7); g.lineTo(x + 2, y - 7); g.moveTo(x + 9, y - 7); g.lineTo(x + 9, y + 7); g.lineTo(x - 2, y + 7); }      // kapak aç
    g.stroke(); };
  const uiMat = draw => std({ color: '#030304', roughness: 0.06, emissive: '#FFFFFF', emissiveIntensity: 1.25, emissiveMap: glyph(640, 64, g => { g.strokeStyle = '#8C97A6'; g.fillStyle = '#E4EEFF'; g.lineWidth = 2.2; g.textBaseline = 'middle'; draw(g); }) });
  M.lcd = uiMat(g => {                                                                              // fırın: solda saat, ortada kumanda halkası, sağda sıcaklık
    [0, 1, 2].forEach(k => uiIcon(g, 34 + k * 46, 32, k));
    g.font = uiFont(34); g.textAlign = 'right'; g.fillText('12:30', 262, 34);
    g.textAlign = 'left'; g.fillText('180', 378, 34); g.font = uiFont(18); g.fillText('°C', 438, 26);
    [3, 4, 5].forEach((k, i) => uiIcon(g, 514 + i * 46, 32, k)); });
  M.lcd3 = uiMat(g => {                                                                             // mikrodalga: ortada saat, yanlarda güç ve süre
    [0, 2].forEach((k, i) => uiIcon(g, 34 + i * 46, 32, k));
    g.font = uiFont(22); g.textAlign = 'left'; g.fillStyle = '#9AA6B6'; g.fillText('900 W', 150, 34);
    g.font = uiFont(34); g.textAlign = 'center'; g.fillStyle = '#E4EEFF'; g.fillText('12:30', 320, 34);
    [3, 4, 5, 6].forEach((k, i) => uiIcon(g, 440 + i * 46, 32, k)); });
  M.lcd2 = std({ color: '#030304', roughness: 0.06, emissive: '#FFFFFF', emissiveIntensity: 1.2, emissiveMap: glyph(256, 64, g => { g.fillStyle = '#E4EEFF'; g.strokeStyle = '#8C97A6'; g.lineWidth = 1.6; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = uiFont(30); g.fillText('4°', 70, 34); g.fillText('−18°', 178, 34); g.beginPath(); g.moveTo(120, 16); g.lineTo(120, 48); g.stroke(); }) });   // buzdolabı göstergesi
  const cavTex = mw => { const t = glyph(256, 160, g => {                                           // fırın camının ardı: loş iç hacim, tel raflar, arka fan
      const gr = g.createRadialGradient(128, 70, 10, 128, 80, 150); gr.addColorStop(0, '#34373B'); gr.addColorStop(0.6, '#1D1F22'); gr.addColorStop(1, '#0B0C0D'); g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
      if (mw) { g.fillStyle = '#050506'; for (let y = 2; y < 160; y += 3) for (let x = 2 + ((y - 2) % 6 ? 1.5 : 0); x < 256; x += 3) { g.beginPath(); g.arc(x, y, 0.9, 0, 6.2832); g.fill(); }   // delikli sac ekran
        g.strokeStyle = '#3A3D41'; g.lineWidth = 2; g.beginPath(); g.ellipse(128, 132, 78, 12, 0, 0, 6.2832); g.stroke(); return; }
      g.strokeStyle = '#17181A'; g.lineWidth = 2; g.beginPath(); g.arc(128, 70, 30, 0, 6.2832); g.stroke(); for (let a = 0; a < 6.28; a += 0.524) { g.beginPath(); g.moveTo(128 + Math.cos(a) * 8, 70 + Math.sin(a) * 8); g.lineTo(128 + Math.cos(a) * 28, 70 + Math.sin(a) * 28); g.stroke(); }
      [58, 112].forEach(y => { g.strokeStyle = '#6A6E74'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(6, y); g.lineTo(250, y); g.stroke(); g.strokeStyle = '#3E4145'; g.lineWidth = 1; for (let x = 18; x < 250; x += 14) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - 128) * 0.06, y + 9); g.stroke(); } g.beginPath(); g.moveTo(10, y + 9); g.lineTo(246, y + 9); g.stroke(); });
      [14, 242].forEach(x => { g.strokeStyle = '#2C2E31'; g.lineWidth = 2; for (let y = 30; y < 150; y += 27) { g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.stroke(); } }); });
    t.anisotropy = 8; if (mw) { t.repeat.set(1, 0.8125); t.offset.set(0, 0.09375); } return t; };   // mikrodalga penceresi daha basık: doku esnetilmez, kırpılır
  M.cav = phy({ color: '#B4B7BC', roughness: 0.07, map: cavTex(false) });
  M.cav2 = phy({ color: '#A4A7AC', roughness: 0.07, map: cavTex(true) });
  M.hobUI = new THREE.MeshBasicMaterial({ color: 0x6A6A6A, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    map: glyph(256, 32, g => { g.strokeStyle = '#FFF'; g.fillStyle = '#FFF'; g.lineWidth = 2; g.font = '18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      [28, 84, 172, 228].forEach(x => { g.beginPath(); g.arc(x, 16, 8, 0, 6.2832); g.stroke(); }); g.fillText('\u2212', 118, 16); g.fillText('+', 140, 16); g.fillRect(126, 6, 6, 2); }) });   // ocak dokunmatik şeridi
  M.bottle = phy({ color: '#1F3320', roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03 });
  M.oil = phy({ color: '#A8872A', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  M.cork = std({ color: '#B08A5C', roughness: 0.85 });
  M.back = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false });                           // pencere dışı manzara
  M.ceramic = std({ color: '#ECE8E0', roughness: 0.28 });
  M.fruitA = std({ color: '#D2811C', roughness: 0.55 }); M.fruitB = std({ color: '#C4AC38', roughness: 0.5 });
  M.sky = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });   // pencere dışı: parlak gök (HDR)
  Object.values(M).forEach(m => { if (m.isMeshStandardMaterial) m.onBeforeCompile = sh => { sh.uniforms.uRectDiff = RECT; }; });
  { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), r0 = rng(5);   // fırça izleri: her sütun ayrı pürüzlülük
    for (let x = 0; x < 256; x++) { const v = 196 + Math.floor(r0() * 59); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, 0, 1, 256); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; M.steel.roughnessMap = t; M.steel.color.multiplyScalar(1.3); }   // paslanmaz çelik loş odayı yansıtınca grafit gibi kararıyordu: yansıması güçlendirildi
  const TEXTURED = new Set([M.low, M.up, M.stone, M.splash, M.deco, M.steel]);
  const SCALE = new Map([[M.low, 1.25], [M.up, 1.25], [M.deco, 1.25], [M.stone, 2.4], [M.splash, 2.4], [M.steel, 0.5]]);

  const reflRT = new THREE.WebGLRenderTarget(frameWidth / 2, frameHeight / 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const vcam = new THREE.PerspectiveCamera(), floorU = { tRefl: { value: reflRT.texture }, reflM: { value: new THREE.Matrix4() }, reflK: { value: 0 }, reflBlur: { value: 2.0 } };
  let floorMesh = null, reflOK = true;
  M.floor.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, floorU); sh.uniforms.uRectDiff = RECT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 reflM;\nvarying vec4 vRefl;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRefl = reflM * modelMatrix * vec4( transformed, 1.0 );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl;\nuniform float reflK;\nuniform float reflBlur;\nvarying vec4 vRefl;')
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', '{ vec3 sA = reflectedLight.directSpecular;\nRE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\nreflectedLight.directSpecular = sA; }'))   // gölgesiz alan ışıkları zeminde parlama lekesi bırakmaz
      .replace('#include <opaque_fragment>', 'float rFres = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 2.2 );\nvec3 rCol = texture2D( tRefl, vRefl.xy / vRefl.w + normal.xy * 0.004, reflBlur + roughnessFactor * 2.0 ).rgb;\noutgoingLight = outgoingLight * ( 1.0 - 0.3 * reflK * rFres ) + min( rCol, vec3( 0.75 ) ) * reflK * ( 0.05 + 0.95 * rFres );\n#include <opaque_fragment>');
  };

  /* ---------- geometri yardımcıları ---------- */
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 28), sph = new THREE.SphereGeometry(1, 32, 22);
  const bezelG = new THREE.TorusGeometry(0.043, 0.004, 8, 32);                                  // tavan spotu çerçevesi
  const bowlG = new THREE.LatheGeometry([[0, 0], [0.058, 0], [0.062, 0.002], [0.12, 0.034], [0.164, 0.088], [0.169, 0.095], [0.165, 0.097], [0.158, 0.092], [0.115, 0.043], [0.06, 0.013], [0, 0.012]].map(q => new THREE.Vector2(q[0], q[1])), 48);
  const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg || 32);
  const bottleG = lathe([[0, 0], [0.034, 0], [0.037, 0.004], [0.037, 0.17], [0.03, 0.21], [0.014, 0.25], [0.013, 0.29], [0.015, 0.293], [0.015, 0.3], [0.012, 0.302], [0, 0.302]]);
  const jarG = lathe([[0, 0], [0.049, 0], [0.052, 0.004], [0.052, 0.128], [0.046, 0.138], [0.046, 0.152], [0.044, 0.155], [0, 0.155]]);
  const cupG = lathe([[0, 0], [0.03, 0], [0.033, 0.003], [0.04, 0.088], [0.0415, 0.09], [0.038, 0.088], [0.031, 0.006], [0, 0.006]]);
  let plinthMat = null;                                                                           // baza: klasik modellerde dolap renginde
  let rnd = rng(77), rndTone = rng(31); const TONE = new Map();   // TONE: kapaktan kapağa ton farkı (ahşapta belirgin, lakede çok hafif)
  // doku gerçek ölçüde döşenir: her yüz kendi düzlemine izdüşürülür (sc metre = 1 tekrar)
  function boxUV(g, sc, ox, oy, oz) {
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      const x = p.getX(i) + ox, y = p.getY(i) + oy, z = p.getZ(i) + oz;
      if (ax >= ay && ax >= az) uv.setXY(i, z / sc, y / sc); else if (ay >= az) uv.setXY(i, x / sc, z / sc); else uv.setXY(i, x / sc, y / sc);
    }
    uv.needsUpdate = true; return g;
  }
  function box(parent, w, h, d, mat, x, y, z, o) { // (x,y,z) = en küçük köşe
    o = o || {};
    const r = o.r ? Math.min(o.r, w / 2.2, h / 2.2, d / 2.2) : 0;
    const g = r > 0.0004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
    if (TEXTURED.has(mat)) { const st = mat === M.stone || mat === M.splash; boxUV(g, o.sc || SCALE.get(mat), st ? x + w / 2 : rnd() * 3, st ? y * 0.6 + z + d / 2 : rnd() * 3 + y + h / 2, st ? z + d / 2 + y * 0.6 : rnd() * 3); }
    if (mat === M.low || mat === M.up) { // her parça biraz farklı ton alır: gerçek kaplamada iki kapak birebir aynı olmaz
      const f = (o.tone || 1) * (1 + (rndTone() - 0.5) * 2 * (TONE.get(mat) || 0)), n = g.attributes.position.count, col = new Float32Array(n * 3).fill(f);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    const m = new THREE.Mesh(g, mat); m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = o.cast || (o.shadow !== false && mat !== M.trim); m.receiveShadow = true; parent.add(m); return m;
  }
  function rod(parent, r, len, mat, x, y, z, axis) { // merkez konumlu silindir
    const m = new THREE.Mesh(cyl, mat); m.scale.set(r, len, r); m.position.set(x, y, z);
    if (axis === 'x') m.rotation.z = Math.PI / 2; if (axis === 'z') m.rotation.x = Math.PI / 2;
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function ball(parent, mat, sx, sy, sz, x, y, z) { const m = new THREE.Mesh(sph, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }

  const vaseG = lathe([[0, 0], [0.069, 0], [0.073, 0.01], [0.052, 0.075], [0.094, 0.117], [0.096, 0.132], [0.057, 0.17], [0.043, 0.19], [0.045, 0.223], [0.04, 0.223], [0.035, 0.182]]);
  const leafG = new THREE.SphereGeometry(1, 7, 5);
  function branches(g, x, y, z) {
    const vase = new THREE.Mesh(vaseG, M.clay);
    vase.position.set(x, y, z);
    vase.castShadow = vase.receiveShadow = true;
    g.add(vase);
    const noise = rng(822);
    for (let i = -2; i <= 2; i++) {
      const length = 0.26 + noise() * 0.11 - Math.abs(i) * 0.028;
      const twig = new THREE.Group();
      twig.position.set(x, y + 0.18, z);
      twig.rotation.set((noise() - 0.5) * 0.48, 0, i * 0.32);
      g.add(twig);
      rod(twig, 0.002, length, M.leaf, 0, length / 2, 0, 'y');
      for (let j = 0; j < 10; j++) {
        const leaf = new THREE.Mesh(leafG, M.leaf);
        const a = j * 2.4 + i, l = 0.026 + noise() * 0.02;
        leaf.scale.set(0.011, l, 0.002);
        leaf.rotation.set(0, a, -0.94, 'YXZ');
        leaf.position.set(l * 0.77 * Math.cos(a), length * (0.41 + j * 0.069) + l * 0.52, -l * 0.77 * Math.sin(a));
        leaf.castShadow = leaf.receiveShadow = true;
        twig.add(leaf);
      }
    }
  }

  /* gövde: kapakların arkasında koyu derz bırakır */
  function carcass(g, x, y, w, h, d, mat) {
    box(g, w, h, d - 0.004, mat, x, y, 0);
    if (w > 0.06) box(g, w - 0.03, h - 0.004, 0.004, M.gap, x + 0.015, y + 0.002, d - 0.004, { shadow: false });
  }
  function tap(g, mat, x, y, z) { // kuğu boynu batarya: taban pulu, gövde, boru, perlatör, kumanda kolu
    const pts = [[0, 0.06, 0], [0, 0.25, 0], [0, 0.335, 0.035], [0, 0.35, 0.1], [0, 0.315, 0.165], [0, 0.262, 0.182]].map(q => new THREE.Vector3(q[0], q[1], q[2]));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.012, 18, false), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m);
    rod(g, 0.027, 0.006, mat, x, y + 0.003, z, 'y'); rod(g, 0.0175, 0.075, mat, x, y + 0.0375, z, 'y');
    const ae = rod(g, 0.0135, 0.024, mat, x, y + 0.258, z + 0.1835, 'y'); ae.rotation.x = -0.32;
    const ao = rod(g, 0.009, 0.001, M.gap, x, y + 0.2461, z + 0.1874, 'y'); ao.rotation.x = -0.32; ao.castShadow = false;
    rod(g, 0.007, 0.03, mat, x + 0.03, y + 0.05, z, 'x');
    const lv = box(g, 0.011, 0.085, 0.008, mat, x + 0.0405, y + 0.045, z - 0.004, { r: 0.003 }); lv.rotation.z = -0.3; lv.position.x += 0.012;
  }
  /* köşeleri yuvarlatılmış dikdörtgen (şekil düzlemi: x, -z) */
  function rrect(x0, x1, z0, z1, r, n) {
    const pts = [];
    [[x1 - r, z0 + r, -Math.PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, Math.PI / 2], [x0 + r, z0 + r, Math.PI]].forEach(q => { for (let k = 0; k <= n; k++) { const a = q[2] + k / n * Math.PI / 2; pts.push(new THREE.Vector2(q[0] + Math.cos(a) * r, -(q[1] + Math.sin(a) * r))); } });
    return pts;
  }
  /* tezgâh: tek parça taş, kenarları pahlı; eviye oyuğu taşın içinden kesilir (parçalı kutularda derz izi kalıyordu) */
  function slab(g, x0, x1, z0, z1, y0, hole) {
    const sh = new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x1, -z0), new THREE.Vector2(x1, -z1), new THREE.Vector2(x0, -z1)]);
    if (hole) sh.holes.push(new THREE.Path(rrect(hole.x0, hole.x1, hole.z0, hole.z1, hole.r, 8).reverse()));   // oyuk dış çevrenin tersine döner: kesit yüzleri oyuğa bakar
    let geo = new THREE.ExtrudeGeometry(sh, { depth: WT - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelOffset: -0.002, bevelSegments: 2, curveSegments: 8 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, y0 + 0.002, 0);
    const cg = toCreasedNormals(geo, Math.PI / 10); if (cg !== geo) { geo.dispose(); geo = cg; }   // pah açısının altında: üst yüz dümdüz kalır
    boxUV(geo, SCALE.get(M.stone), 0, y0 * 0.6, y0 * 0.6);
    const m = new THREE.Mesh(geo, M.stone); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  }
  /* tezgâh altı çelik eviye: köşeleri yuvarlak tekne, süzgeç */
  function basin(g, x0, x1, z0, z1, yTop, depth) {
    const out = rrect(x0, x1, z0, z1, 0.04, 8), inn = rrect(x0 + 0.0012, x1 - 0.0012, z0 + 0.0012, z1 - 0.0012, 0.0388, 8);
    const ws = new THREE.Shape(out); ws.holes.push(new THREE.Path(inn.slice().reverse()));
    let wg = new THREE.ExtrudeGeometry(ws, { depth, bevelEnabled: false, curveSegments: 8 }); wg.rotateX(-Math.PI / 2); wg.translate(0, yTop - depth, 0);
    const cg = toCreasedNormals(wg, Math.PI / 5); if (cg !== wg) { wg.dispose(); wg = cg; }
    boxUV(wg, 0.5, 0, 0, 0);
    const w = new THREE.Mesh(wg, M.steel); w.receiveShadow = true; g.add(w);
    const fg = new THREE.ShapeGeometry(new THREE.Shape(out), 8); fg.rotateX(-Math.PI / 2); fg.translate(0, yTop - depth + 0.001, 0); boxUV(fg, 0.5, 0, 0, 0);
    const f = new THREE.Mesh(fg, M.steel); f.receiveShadow = true; g.add(f);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, by = yTop - depth + 0.001;
    rod(g, 0.045, 0.003, M.chrome, cx, by + 0.0015, cz, 'y').castShadow = false; rod(g, 0.03, 0.0036, M.gap, cx, by + 0.0018, cz, 'y').castShadow = false;
    rod(g, 0.012, 0.002, M.chrome, cx, by + 0.11, z0 + 0.002, 'z').castShadow = false;
  }

  /* kapak: ön yüzü z düzleminde, (x,y) sol alt köşe */
  function door(g, c, x, y, w, h, z, mat, handleAt) {
    const T = 0.019;
    if (c.door === 'shaker' && w > 0.2 && h > 0.2) { // çerçeveli kapak: tabla içeride, çerçeve önde
      const f = Math.min(0.074, w * 0.22), t = 0.010;
      box(g, w - G, h - G, T - t, mat, x + G / 2, y + G / 2, z, { r: 0.001, tone: 0.83 });
      const zz = z + T - t, o = { r: 0.0025 };
      box(g, w - G, f, t, mat, x + G / 2, y + G / 2, zz, o); box(g, w - G, f, t, mat, x + G / 2, y + h - f - G / 2, zz, o);
      box(g, f, h - G - f * 2, t, mat, x + G / 2, y + f + G / 2, zz, o); box(g, f, h - G - f * 2, t, mat, x + w - f - G / 2, y + f + G / 2, zz, o);
    } else box(g, w - G, h - G, T, mat, x + G / 2, y + G / 2, z, { r: 0.0026 });
    if (c.handle === 'yok' || !handleAt) return;
    const hm = M.handle, zz = z + T + 0.028;
    const horiz = handleAt === 'top' || handleAt === 'mid';
    const hx = handleAt === 'left' ? x + 0.045 : handleAt === 'right' ? x + w - 0.045 : x + w / 2;
    const hy = handleAt === 'top' ? y + h - 0.04 : handleAt === 'low' ? y + Math.min(h / 2, c.handle === 'dugme' ? 0.044 : 0.19) : y + h / 2;
    const cy = hy;
    if (c.handle === 'dugme') { ball(g, hm, 0.015, 0.015, 0.011, hx, cy, zz); rod(g, 0.0055, 0.028, hm, hx, cy, zz - 0.014, 'z'); }
    else {
      const len = horiz ? Math.min(0.32, w * 0.55) : Math.min(0.42, h * 0.32);
      rod(g, 0.0055, len, hm, hx, cy, zz, horiz ? 'x' : 'y');
      [-1, 1].forEach(s => rod(g, 0.0045, 0.028, hm, hx + (horiz ? s * (len / 2 - 0.02) : 0), cy + (horiz ? 0 : s * (len / 2 - 0.02)), zz - 0.014, 'z'));
    }
  }

  function oven(g, x, y, z, hh, mw) { // ankastre fırın / mikrodalga: tam siyah cam ön yüz, dokunmatik kumanda şeridi
    const w = 0.596, h = hh || 0.595, band = mw ? 0.074 : 0.094, dh = h - band - 0.007, gz = z + 0.02, fz = gz + 0.022;
    box(g, w, h, 0.02, M.black, x, y, z, { r: 0.003 });                                            // gövde çerçevesi
    box(g, w - 0.004, band, 0.022, M.glass, x + 0.002, y + h - band, gz, { r: 0.0025 });           // kumanda camı
    box(g, 0.34, 0.034, 0.0008, mw ? M.lcd3 : M.lcd, x + w / 2 - 0.17, y + h - band / 2 - 0.017, fz, { shadow: false });
    if (!mw) { rod(g, 0.021, 0.012, M.steel, x + w / 2, y + h - band / 2, fz + 0.005, 'z'); rod(g, 0.0165, 0.0125, M.glass, x + w / 2, y + h - band / 2, fz + 0.005, 'z'); }   // kumanda halkası
    box(g, w - 0.004, 0.003, 0.02, M.black, x + 0.002, y + dh + 0.003, gz, { shadow: false });        // panel ile kapak arası derz
    box(g, w - 0.004, dh, 0.022, M.glass, x + 0.002, y + 0.002, gz, { r: 0.003 });                  // cam kapak
    box(g, w - 0.004, 0.0035, 0.0225, M.steel, x + 0.002, y + dh - 0.0015, gz, { shadow: false });  // kapak üst kenar çıtası
    const ww = w - (mw ? 0.2 : 0.13), wh = dh - (mw ? 0.1 : 0.2);
    box(g, ww, wh, 0.0008, mw ? M.cav2 : M.cav, x + (w - ww) / 2, y + 0.002 + (dh - wh) * (mw ? 0.5 : 0.42), fz, { shadow: false });   // iç hacim penceresi
    if (!mw) { const hw = w - 0.076, hy = y + dh - 0.052;                                          // yassı çubuk tutamak
      box(g, hw, 0.013, 0.02, M.steel, x + (w - hw) / 2, hy, fz + 0.03, { r: 0.004 });
      [-1, 1].forEach(q => box(g, 0.012, 0.011, 0.031, M.steel, x + w / 2 + q * (hw / 2 - 0.045) - 0.006, hy + 0.001, fz, { r: 0.002 })); }
  }

  /* bir duvar boyunca dolap dizisi; yerel x: 0..L, ön yüz +z */
  function run(c, L, o, lights) {
    const g = new THREE.Group(); if (L <= 0.05) return g;
    // Köşede tezgâh duvara kadar uzanır, kapaklar ve cihazlar yan sıranın önünden başlar.
    const left = o.cornerL ? BD + 0.04 : 0, right = o.cornerR ? BD + 0.04 : 0;
    const clear = L - left - right;
    if (clear <= 0.05) {
      box(g, L, PL + BH, BD, M.low, 0, 0, 0);
      slab(g, 0, L, 0, BD + 0.02, PL + BH, null);
      return g;
    }
    const wantTall = o.tall && c.fridge !== 'yok';
    const tallW = wantTall ? (clear >= 3.4 && c.oven ? 1.5 : clear >= 2.0 ? (c.fridge === 'inox' ? 0.9 : 0.6) : 0) : 0;
    const tallH = Math.min(3, c.h) - 0.02;
    const topY = c.upper === 'tavan' ? tallH : Math.min(tallH, 2.33);
    const tx = o.tall === 'end' ? L - tallW : 0, bx = o.tall === 'start' ? tallW : left, bl = clear - tallW;
    for (const start of [left ? 0 : null, right ? L - right : null]) {
      if (start === null) continue;
      box(g, BD + 0.04, PL + BH, BD - 0.004, M.low, start, 0, 0);
      slab(g, start, start + BD + 0.04, 0, BD + 0.02, PL + BH, null);
    }
    if (c.upper === 'var' && !o.low && topY < tallH) {
      // Üst modüllerin bitişinde geriye çekilmiş alçı alın ve gölge derzi.
      const end = o.tall === 'end' ? L - tallW : L;
      const start = o.tall === 'start' ? tallW : 0;
      const extension = BD + 0.02 - UD;
      const sx = o.upExt === 'start' ? start - extension : start;
      const ex = o.upExt === 'end' ? end + extension : end;
      box(g, ex - sx, c.h - topY - 0.018, UD - 0.01, M.wall, sx, topY + 0.018, 0);
      box(g, ex - sx, 0.018, UD - 0.018, M.gap, sx, topY, 0);
    }
    const tallMat = c.upper === 'var' || c.upper === 'tavan' ? M.up : M.low;
    if (bl > 0.05) {
      box(g, bl, PL, BD - 0.08, plinthMat || M.plinth, bx, 0, 0);
      const hasSink = !!o.sink && bl >= 0.9, hasHob = hasSink && bl >= 1.75, SW = 0.5, SZ0 = 0.13, SZ1 = 0.5, SDp = 0.19;
      const underOven = hasHob && c.oven && tallW < 1.5;
      const n = Math.max(1, underOven ? Math.floor(bl / 0.6) : Math.round(bl / 0.6)), w = bl / n, top = c.handle === 'yok' ? 0.028 : 0;
      const tallLeft = o.tall === 'start';
      const sx = bx + bl * (hasHob ? (tallLeft ? 0.28 : 0.72) : 0.5) - SW / 2;
      const hobRatio = tallLeft ? 0.68 : 0.3;
      const hobI = Math.floor(n * hobRatio);
      // Tezgâh altı fırın, ocak ve davlumbaz aynı eksende olmalı.
      const hx = bx + (underOven ? (hobI + 0.5) * w : bl * hobRatio) - 0.3;
      if (hasSink) {
        carcass(g, bx, PL, sx - bx, BH, BD - 0.022, M.low); carcass(g, sx + SW, PL, bx + bl - sx - SW, BH, BD - 0.022, M.low);
        box(g, SW, BH - SDp - 0.01, BD - 0.03, M.gap, sx, PL, 0);
      } else carcass(g, bx, PL, bl, BH, BD - 0.022, M.low);
      if (top) box(g, bl, top, 0.012, c.model === 'mono' ? M.black : M.bronze, bx, PL + BH - top, BD - 0.022, { shadow: false }); // kulpsuz kanal
      for (let i = 0; i < n; i++) {
        const x = bx + i * w;
        if (i === hobI && underOven) {
          const oh = 0.595, oy = PL + BH - top - oh;
          if (oy - PL > 0.05) door(g, c, x, PL, w, oy - PL, BD - 0.022, M.low, null);
          const filler = (w - 0.596) / 2;
          if (filler > 0.005) {
            for (const fx of [x, x + w - filler]) box(g, filler - 0.002, oh, 0.019, M.low, fx + 0.001, oy, BD - 0.022);
          }
          oven(g, x + (w - 0.596) / 2, oy, BD - 0.022);
        } else if (i % 3 === 1 && !(hasSink && x < sx + SW && x + w > sx)) { const hs = [0.14, (BH - top - 0.14) / 2, (BH - top - 0.14) / 2]; let y = PL + BH - top;
          hs.forEach(hh => { y -= hh; door(g, c, x, y, w, hh, BD - 0.022, M.low, c.handle === 'dugme' ? 'mid' : 'top'); }); }
        else door(g, c, x, PL, w, BH - top, BD - 0.022, M.low, 'top');
      }
      // Tezgâh ve duvar kaplaması, yan sıranın köşede bıraktığı boşluğu örter.
      const splashX = bx - left, splashW = bl + left + right;
      if (hasSink) {                                                                        // tezgah (evye boşluklu)
        slab(g, bx, bx + bl, 0, BD + 0.02, PL + BH, { x0: sx + 0.012, x1: sx + SW - 0.012, z0: SZ0 + 0.012, z1: SZ1 - 0.012, r: 0.03 });
        basin(g, sx + 0.004, sx + SW - 0.004, SZ0 + 0.004, SZ1 - 0.004, PL + BH + 0.001, SDp - WT);
      } else slab(g, bx, bx + bl, 0, BD + 0.02, PL + BH, null);
      const hasUp = (c.upper === 'var' || c.upper === 'tavan') && !o.low, shelf = c.upper === 'raf' && !o.low;
      const bsTop = c.splash === 'boya' ? CT + 0.1 : hasUp ? UY : shelf ? UY + 0.42 : CT + 0.6;
      if (o.low) box(g, bl, PL + BH, 0.018, M.low, bx, 0, -0.018, { r: 0.0015 });           // serbest duran sıra: bitmiş arka pano
      else box(g, splashW, bsTop - CT, 0.012, c.splash === 'boya' ? M.stone : M.splash, splashX, CT, 0, { shadow: false, sc: c.splash === 'fayans' ? 0.4 : undefined });
      if (hasUp) {                                                                          // üst dolaplar
        const uh = topY - UY, E = BD + 0.02 - UD, eS = o.upExt === 'start' && bx === 0 ? E : 0, eE = o.upExt === 'end' && o.tall !== 'end' ? E : 0;
        const cornerL = left ? UD + 0.04 : 0, cornerR = right ? UD + 0.04 : 0;
        const ux = bx - eS - left + cornerL, ul = bl + eS + eE + left + right - cornerL - cornerR;
        const un = Math.max(1, Math.round(ul / 0.6)), uw = ul / un;
        if (cornerL) box(g, cornerL, uh, UD - 0.005, M.up, 0, UY, 0);
        if (cornerR) box(g, cornerR, uh, UD - 0.005, M.up, L - cornerR, UY, 0);
        carcass(g, ux, UY, ul, uh, UD - 0.02, M.up);
        const split = uh > 1.05 ? 0.72 : 0;                                                  // tavana kadar: iki sıra kapak
        for (let i = 0; i < un; i++) {
          if (split) { door(g, c, ux + i * uw, UY, uw, split, UD - 0.02, M.up, c.handle === 'yok' ? null : 'low'); door(g, c, ux + i * uw, UY + split, uw, uh - split, UD - 0.02, M.up, null); }
          else door(g, c, ux + i * uw, UY, uw, uh, UD - 0.02, M.up, c.handle === 'yok' ? null : 'low');
        }
        box(g, ul, 0.028, 0.018, M.up, ux, UY - 0.028, UD - 0.04, { r: 0.001 });                   // ışık perdesi
        box(g, bl - 0.04, 0.005, 0.016, M.glow, bx + 0.02, UY - 0.006, UD - 0.09, { shadow: false }); // dolap altı LED
        if (lights && bl > 0.15) lights.push({ g, w: Math.min(bl - 0.1, 3.2), x: bx + bl / 2, y: UY - 0.012, z: UD - 0.08 });
      }
      if (shelf && bl >= 0.55) [UY, UY + 0.38].forEach(y => {                                             // açık raflar
        box(g, bl - 0.3, 0.035, 0.24, M.deco, bx + 0.15, y, 0.012, { r: 0.002 });
        const k = Math.max(2, Math.round(bl / 0.7));
        for (let i = 0; i < k; i++) { const px = bx + 0.3 + (bl - 0.6) * (i + 0.5) / k + (rnd() - 0.5) * 0.12; if (rnd() > 0.45) { const hh = 0.1 + rnd() * 0.08; rod(g, 0.045 + rnd() * 0.02, hh, i % 2 ? M.clay : M.seat, px, y + 0.035 + hh / 2, 0.13, 'y'); } else ball(g, M.clay, 0.07, 0.035, 0.07, px, y + 0.07, 0.13); }
      });
      if (hasSink) {                                                                        // batarya, ocak, davlumbaz
        tap(g, c.metal === 'pirinc' ? M.handle : c.metal === 'siyah' ? M.black : M.chrome, sx + SW / 2, CT, 0.07);
        if (hasHob) {
          box(g, 0.606, 0.002, 0.506, M.steel, hx - 0.003, CT, 0.067, { shadow: false });           // ocak çerçevesi
          box(g, 0.6, 0.006, 0.5, M.glass, hx, CT, 0.07, { shadow: false, r: 0.002 });
          { const ui = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.03), M.hobUI); ui.rotation.x = -Math.PI / 2; ui.position.set(hx + 0.3, CT + 0.0064, 0.535); g.add(ui); }
          [[0.16, 0.36, 0.075], [0.44, 0.36, 0.095], [0.16, 0.15, 0.095], [0.44, 0.15, 0.075]].forEach(b => { const r = new THREE.Mesh(new THREE.RingGeometry(b[2] - 0.003, b[2], 56), M.ring); r.rotation.x = -Math.PI / 2; r.position.set(hx + b[0], CT + 0.0066, 0.07 + 0.5 - b[1]); g.add(r); });
          if (hasUp) { box(g, 0.56, 0.03, UD + 0.06, M.steel, hx + 0.02, UY - 0.035, 0, { shadow: false, r: 0.002 });
            box(g, 0.48, 0.003, 0.24, M.black, hx + 0.06, UY - 0.038, 0.05, { shadow: false });           // filtre paneli
            for (let k = 0; k < 5; k++) box(g, 0.42, 0.002, 0.012, M.gap, hx + 0.09, UY - 0.0395, 0.075 + k * 0.042, { shadow: false }); }
          else if (!shelf) { box(g, 0.7, 0.06, 0.45, M.steel, hx - 0.05, 1.62, 0.012, { r: 0.004 }); box(g, 0.6, 0.003, 0.34, M.black, hx, 1.617, 0.06, { shadow: false }); [0.26, 0.3, 0.34].forEach(q => rod(g, 0.006, 0.003, M.chrome, hx + q, 1.65, 0.4635, 'z')); box(g, 0.26, Math.max(0.1, c.h - 1.68 - 0.02), 0.24, M.steel, hx + 0.17, 1.68, 0.012, { r: 0.003 }); }
          const vx = (sx + hx + (sx < hx ? SW : 0.6)) / 2;
          const hasVase = (!c.ada || c.il < 1.8) && Math.abs(hx + 0.3 - sx - SW / 2) > 0.83;
          if (hasVase) branches(g, vx, CT, 0.19);
          const free = (a, b) => (b < sx - 0.04 || a > sx + SW + 0.04) && (b < hx - 0.04 || a > hx + 0.64) && (!hasVase || b < vx - 0.12 || a > vx + 0.12) && a > bx + 0.02 && b < bx + bl - 0.02;
          const cbx = bx + bl - 0.31;
          if (free(cbx, cbx + 0.24)) {
            const cb = box(g, 0.24, 0.34, 0.02, M.deco, cbx, CT, 0.038, { r: 0.004 });
            cb.rotation.x = -0.12;
          }
          const put = (geo, mat, px, pz, k) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, CT + 0.0004, pz); if (k) m.scale.setScalar(k); m.rotation.y = rnd() * 6.28; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
          const gx = bx + bl - 0.74;                                                         // şişeler, kavanoz, fincan: tahtanın yanında
          if (free(gx - 0.16, gx + 0.08)) { put(bottleG, M.bottle, gx, 0.14); put(bottleG, M.oil, gx - 0.085, 0.19, 0.82); rod(g, 0.0125, 0.02, M.cork, gx, CT + 0.31, 0.14, 'y'); rod(g, 0.0105, 0.018, M.cork, gx - 0.085, CT + 0.256, 0.19, 'y'); put(jarG, M.ceramic, gx + 0.02, 0.27, 0.9); }
          const kx = vx - 0.24; if (free(kx - 0.05, kx + 0.05)) put(cupG, M.ceramic, kx, 0.22);
          if (!o.low) { const sy = CT + 0.16 < bsTop ? 0.012 : 0;                             // prizler
            [bx + bl * 0.1, bx + bl - 0.2].forEach(px => { if (!free(px - 0.02, px + 0.1) || (px + 0.1 > gx - 0.2 && px < bx + bl - 0.2)) return;
              box(g, 0.082, 0.082, 0.008, M.trim, px, CT + 0.16, sy, { r: 0.004, shadow: false }); for (const dx of [0.031, 0.051]) rod(g, 0.003, 0.002, M.gap, px + dx, CT + 0.201, sy + 0.0085, 'z').castShadow = false; }); }
        }
      }
    }
    if (tallW && c.upper !== 'yok' && c.upper !== 'raf') {
      const panelX = o.tall === 'end' ? tx - 0.018 : tx + tallW;
      box(g, 0.018, tallH - CT, BD, tallMat, panelX, CT, 0, { r: 0.002 });
    }
    if (tallW) {                                                                            // boy dolaplar: buzdolabı + fırın kolonu
      box(g, tallW, PL, BD - 0.08, c.fridge === 'inox' && tallW < 1.5 ? M.plinth : plinthMat || M.plinth, tx, 0, 0);
      carcass(g, tx, PL, tallW, tallH - PL, BD - 0.022, tallMat);
      const fw = tallW >= 1.5 ? 0.9 : tallW, fx = o.tall === 'end' ? tx + tallW - fw : tx, ox = o.tall === 'end' ? tx : tx + fw;
      if (c.fridge === 'inox') {
        const dz = BD - 0.022, nd = fw > 0.7 ? 2 : 1, dw = (fw - 0.008 - (nd - 1) * 0.004) / nd, fz = dz + 0.012, dt = 0.042, ly = PL + 0.002, s0 = 0.8, s1 = 0.838;
        box(g, fw - 0.008, 1.95 - ly, 0.012, M.black, fx + 0.004, ly, dz, { shadow: false });                         // gövde ön yüzü: kapı aralıklarından görünür
        for (let k = 0; k < nd; k++) { const x0 = fx + 0.004 + k * (dw + 0.004);                                       // düz yüzeyli kapılar: altta dondurucu, üstte soğutucu
          box(g, dw, s0 - ly, dt, M.steel, x0, ly, fz, { r: 0.005 }); box(g, dw, 1.95 - s1, dt, M.steel, x0, s1, fz, { r: 0.005 }); }
        box(g, fw - 0.012, s1 - s0, 0.016, M.black, fx + 0.006, s0, fz, { shadow: false });                             // gömme tutamak kanalı
        box(g, fw - 0.016, 0.004, dt - 0.012, M.steel, fx + 0.008, s1 - 0.004, fz + 0.006, { shadow: false });        // kanalın üst tutma dudağı
        box(g, 0.1, 0.026, 0.0008, M.lcd2, nd === 2 ? fx + fw / 2 - 0.002 - 0.14 : fx + fw - 0.17, 1.6, fz + dt, { shadow: false });   // dokunmatik sıcaklık göstergesi
        box(g, 0.04, 0.008, 0.0008, M.chrome, fx + 0.05, 1.86, fz + dt, { shadow: false });
        for (let k = 0; k < 5; k++) box(g, fw - 0.12, 0.004, 0.003, M.gap, fx + 0.06, 0.022 + k * 0.013, BD - 0.08, { shadow: false });   // baza havalandırma ızgarası
        [fx + 0.03, fx + fw - 0.08].forEach(q => box(g, 0.05, 0.008, 0.05, M.black, q, 1.951, dz + 0.002, { r: 0.002, shadow: false }));   // menteşe kapakları
        // Değişken ortamı yansıtan fırçalı tutamaklar ve gerçek bağlantı ayakları.
        for (let k = 0; k < nd; k++) {
          const px = fx + (nd === 1 ? fw - 0.05 : fw / 2 + (k ? 0.038 : -0.038));
          const z = fz + dt;
          rod(g, 0.012, 0.83, M.chrome, px, 1.39, z + 0.042, 'y');
          for (const y of [1.015, 1.765]) rod(g, 0.009, 0.042, M.steel, px, y, z + 0.021, 'z');
        }
        door(g, c, fx, 1.962, fw, tallH - 1.962, BD - 0.022, tallMat, null);
      } else {
        const half = fw > 0.7 ? fw / 2 : fw;
        for (let k = 0; k * half < fw - 0.01; k++) door(g, c, fx + k * half, PL, half, 1.25, BD - 0.022, tallMat, fw > 0.7 ? (k ? 'left' : 'right') : 'right');
        door(g, c, fx, PL + 1.25, fw, tallH - PL - 1.25, BD - 0.022, tallMat, c.handle === 'yok' ? null : 'low');
      }
      if (tallW >= 1.5) {
        door(g, c, ox, PL, 0.6, 0.62, BD - 0.022, tallMat, c.handle === 'yok' ? null : 'top');
        oven(g, ox + 0.002, 0.725, BD - 0.022, 0.595); oven(g, ox + 0.002, 1.326, BD - 0.022, 0.382, true);   // fırın + üstünde ankastre mikrodalga
        door(g, c, ox, 1.713, 0.6, tallH - 1.713, BD - 0.022, tallMat, null);
        if (c.model === 'modern' && c.door === 'duz' && c.up.wood && tallMat === M.up) {
          // Modern Ceviz örneğindeki düşey yivleri fırın kolonunun üst kapağında sürdür.
          for (let k = 0; k < 24; k++) {
            box(g, 0.019, tallH - 1.721, 0.01, tallMat, ox + 0.003 + 0.025 * k, 1.717, BD - 0.003, { r: 0.002 });
          }
        }
      }
    }
    return g;
  }

  // Ön ayaklar taşın altında, sırtlık tezgâhın önünde kalır.
  function stool(g, model, x, z) {
    const frame = model === 'japandi' || model === 'shaker' ? M.deco : model === 'mono' ? M.black : M.bronze;
    const fabric = model === 'mono' ? M.black : M.seat;
    const r = frame === M.deco ? 0.017 : 0.011;
    box(g, 0.394, 0.026, 0.354, frame, x - 0.197, 0.594, z - 0.177, { r: 0.01 });
    box(g, 0.41, 0.065, 0.38, fabric, x - 0.205, 0.62, z - 0.19, { r: 0.029 });
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const rear = end > 0, height = rear ? 0.91 : 0.604;
        const leg = rod(g, r, height + 0.002, frame, x + side * 0.16, height / 2, z + (rear ? 0.174 : -0.15), 'y');
        leg.rotation.z = side * 0.055;
        leg.rotation.x = -end * 0.04;
      }
      rod(g, 0.008, 0.344, frame, x + side * 0.17, 0.22, z + 0.012, 'z');
      rod(g, 0.009, 0.345, frame, x, 0.22, z + (side > 0 ? 0.183 : -0.154), 'x');
    }
    const pad = box(g, 0.424, 0.192, 0.068, fabric, x - 0.212, 0.798, z + 0.111, { r: 0.03 });
    pad.rotation.x = 0.11;
  }

  function island(c, lights) {
    const g = new THREE.Group(), L = c.il, D = c.id, fall = c.model === 'modern' || c.model === 'mono';
    const seatL = L >= 2.0 ? Math.min(1.16, L * 0.435) : 0, bodyL = L - seatL - (fall ? 0.06 : 0), x0 = fall ? 0.03 : 0;
    box(g, bodyL - 0.06, PL, D - 0.16, plinthMat || M.plinth, x0 + 0.03, 0, 0.08);
    box(g, bodyL, BH, D - 0.044, M.low, x0, PL, 0.02); box(g, bodyL - 0.03, BH - 0.004, 0.004, M.gap, x0 + 0.015, PL + 0.002, D - 0.024, { shadow: false });
    const n = Math.max(1, Math.round(bodyL / 0.68)), w = bodyL / n, channel = c.handle === 'yok' ? 0.026 : 0;
    const hh = BH / 2 - channel;
    for (let row = 0; row < 2; row++) {
      const y = PL + row * BH / 2;
      if (channel) box(g, bodyL, channel, 0.008, c.model === 'mono' ? M.black : M.bronze, x0, y + hh, D - 0.019, { shadow: false });
      for (let i = 0; i < n; i++) door(g, c, x0 + i * w, y, w, hh, D - 0.02, M.low, c.handle === 'dugme' ? 'mid' : 'top');
    }
    const over = fall ? 0 : 0.03;
    box(g, L + over * 2, WT, D + 0.04, M.stone, -over, PL + BH, -0.02, { r: 0.003 });
    if (fall) { box(g, 0.03, PL + BH, D + 0.04, M.stone, 0, 0, -0.02, { r: 0.002 }); box(g, 0.03, PL + BH, D + 0.04, M.stone, L - 0.03, 0, -0.02, { r: 0.002 }); }
    if (seatL) {
      if (!fall) box(g, 0.04, CT - WT, D - 0.18, M.low, L - 0.05, 0, 0.04, { r: 0.002 });
      box(g, seatL - (fall ? 0 : 0.05), CT - WT, 0.02, M.low, x0 + bodyL, 0, 0.02);
      const count = seatL >= 1.01 ? 2 : 1;
      for (let i = 0; i < count; i++) stool(g, c.model, x0 + bodyL + seatL * (i + 0.5) / count, D - 0.044);
    }
    { const bx0 = L * (L >= 1.8 ? 0.75 : 0.3), bz0 = D * 0.45, by0 = CT + 0.0005;                                          // seramik kâse ve meyveler
      const bw = new THREE.Mesh(bowlG, c.model === 'mono' ? M.clay : M.ceramic); bw.position.set(bx0, by0, bz0); bw.castShadow = bw.receiveShadow = true; g.add(bw);
      [[0, 0.05, 0, 0.04, 0], [0.068, 0.062, 0.012, 0.037, 1], [-0.058, 0.06, 0.04, 0.036, 1], [-0.012, 0.064, -0.07, 0.038, 0], [0.03, 0.105, -0.01, 0.036, 1]].forEach(f => { const m = ball(g, f[4] ? M.fruitB : M.fruitA, f[3], f[3] * 0.94, f[3], bx0 + f[0], by0 + f[1], bz0 + f[2]); m.receiveShadow = true; }); }
    if (L >= 1.8) branches(g, L * 0.23, CT, D * 0.46);
    // sarkıt
    const py = Math.min(c.h - 0.5, 1.80), cx = L / 2, cz = D / 2;
    if (c.model === 'japandi') {
      // Kâğıt fenerin halkalarına kabartı ver.
      const ribs = Array.from({ length: 81 }, (_, i) => {
        const a = Math.PI * (i / 80 - 0.5);
        return [Math.cos(a) * (i % 2 ? 0.181 : 0.178), Math.sin(a) * 0.166];
      });
      const lamp = new THREE.Mesh(lathe(ribs, 40), M.paper);
      lamp.position.set(cx, py + 0.22, cz);
      g.add(lamp);
      rod(g, 0.003, c.h - py - 0.38, M.black, cx, (c.h + py + 0.38) / 2, cz, 'y');
    }
    else if (c.model === 'shaker') [-0.4, 0.4].forEach(dx => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.handle); s.scale.setScalar(0.13); s.position.set(cx + dx, py, cz); s.castShadow = true; g.add(s); ball(g, M.paper, 0.035, 0.035, 0.035, cx + dx, py + 0.02, cz); rod(g, 0.003, c.h - py - 0.13, M.black, cx + dx, (c.h + py + 0.13) / 2, cz, 'y'); });
    else { const bl = Math.min(L * 0.75, 2.2); box(g, bl, 0.02, 0.03, M.black, cx - bl / 2, py, cz - 0.015, { shadow: false }); box(g, bl - 0.02, 0.004, 0.02, M.glow, cx - bl / 2 + 0.01, py - 0.004, cz - 0.01, { shadow: false });
      [-1, 1].forEach(s => rod(g, 0.0025, c.h - py - 0.02, M.black, cx + s * bl * 0.42, (c.h + py + 0.02) / 2, cz, 'y')); }
    if (lights) lights.push({ g, w: Math.min(1.1, L * 0.6), d: 0.06, x: cx, y: py - 0.02, z: cz, k: 0.4, pend: 1 });   // alan ışığı gölge üretmez: güçlü olursa adanın içinden geçip zeminde parlar
    return g;
  }

  /* ---------- sahne ---------- */
  let root = null, running = false, zoom = 1, baseDist = 6, lastLay = '', last = null, building = false;
  const target = new THREE.Vector3(), room = { x0: -1, x1: 5, y1: 2.7, z1: 9 }, areaLights = [];
  const dirV = new THREE.Vector3();

  async function materials(c) {
    const jobs = [];
    const face = async (m, spec) => {
      m.map = m.normalMap = m.roughnessMap = m.clearcoatNormalMap = null; m.clearcoat = 0; m.metalness = 0;
      if (spec.wood) {
        const t = await pbr(spec.wood); Object.assign(m, t); m.color.set(WOODTINT[spec.wood] || '#FFFFFF').multiplyScalar(WOODGAIN[spec.wood] || 1); m.roughness = 1; m.normalScale = new THREE.Vector2(1.1, 1.1); m.clearcoat = 0.16; m.clearcoatRoughness = 0.4;   // pürüz haritası mutlak değer taşır
        if (c.finish === 'parlak') { m.clearcoat = 0.7; m.clearcoatRoughness = 0.08; }
      } else {
        m.color.set(spec.hex); { const mx = Math.max(m.color.r, m.color.g, m.color.b); if (mx > 0.6) m.color.multiplyScalar((0.6 + 0.24 * (1 - Math.exp(-(mx - 0.6) / 0.24))) / mx); }   // gerçek boya hiçbir zaman %100 yansıtmaz
        // lake: boya yüzeyinin ince "portakal kabuğu" dokusu ve hafif mat/parlak oynaması (harita ortalaması 0,8)
        const [nm, rm] = await Promise.all([tex('studio/tx/lake-nor.webp'), tex('studio/tx/lake-rough.webp')]);
        m.normalMap = nm; m.roughnessMap = rm;
        if (c.finish === 'parlak') { m.roughness = 0.16 / 0.8; m.clearcoat = 1; m.clearcoatRoughness = 0.04; m.normalScale = new THREE.Vector2(0.04, 0.04); m.clearcoatNormalMap = nm; m.clearcoatNormalScale = new THREE.Vector2(0.05, 0.05); }
        else { m.roughness = 0.44 / 0.8; m.clearcoat = 0.22; m.clearcoatRoughness = 0.45; m.normalScale = new THREE.Vector2(0.05, 0.05); }
      }
      m.needsUpdate = true;
    };
    jobs.push(face(M.low, c.low), face(M.up, c.up));
    jobs.push((async () => { const t = await pbr(c.up.wood || c.low.wood || 'mese'); Object.assign(M.deco, t); M.deco.color.set('#FFFFFF'); M.deco.roughness = 1; M.deco.needsUpdate = true; })());
    jobs.push((async () => {
      const S = { beyaz: ['cfg/tx/mermer-beyaz.webp', '#FFFFFF', 0.12, 0.5], siyah: ['cfg/tx/mermer-siyah.webp', '#FFFFFF', 0.12, 0.55], krem: ['cfg/tx/traverten.webp', '#FFFFFF', 0.4, 0.1], kuvars: [null, '#EDEBE6', 0.22, 0.3], gri: ['cfg/tx/beton.webp', '#C3C2BC', 0.5, 0.05] }[c.top] || [null, '#EDEBE6', 0.22, 0.3];
      M.stone.map = S[0] ? await tex(S[0], true) : null; M.stone.color.set(S[1]); M.stone.roughness = S[2]; M.stone.clearcoat = S[3]; M.stone.needsUpdate = true;
      if (c.splash === 'fayans') { M.splash.map = TILE; M.splash.color.set('#FFFFFF'); M.splash.roughness = 0.14; M.splash.clearcoat = 0.6; M.splash.clearcoatRoughness = 0.08; }
      else { M.splash.map = M.stone.map; M.splash.color.copy(M.stone.color); M.splash.roughness = M.stone.roughness; M.splash.clearcoat = M.stone.clearcoat; M.splash.clearcoatRoughness = 0.1; }
      M.splash.needsUpdate = true;
    })());
    jobs.push((async () => {
      const F = { balik: ['balik', '#E1E2E4'], parke: ['parke', '#F6F1E8'], koyu: ['parke', '#7A5C47'], beton: ['beton', '#FFFFFF'] }[c.floor] || ['balik', '#FFFFFF'];
      const cer = CER[c.floor];
      Object.assign(M.floor, cer ? cerTex(c.floor) : await pbr(F[0])); M.floor.color.set(cer ? '#FFFFFF' : F[1]); if (c.floor === 'balik' || c.floor === 'parke') M.floor.color.multiplyScalar(1.04); if (c.floor === 'beton') { M.floor.map = null; M.floor.color.set('#B4B1AA'); }
      // beton: lekesiz düz ton. Pürüz haritası kapalı ve yüzey mat: LED alan ışıkları gölge üretmediğinden
      // parlak zeminde dolabın içinden geçip kıvrımlı beyaz lekeler bırakıyordu; parlaklık düzlem yansımasından gelir.
      M.floor.roughnessMap = null; M.floor.roughness = cer ? cer.rough : c.floor === 'beton' ? 0.8 : 0.9; M.floor.normalScale = new THREE.Vector2(cer ? 0.7 : 0.3, cer ? 0.7 : 0.3); M.floor.needsUpdate = true;
    })());
    // Sonraki seçime geçmeden önce ortak malzemelere yazan tüm işleri bekle.
    const failed = (await Promise.allSettled(jobs)).find(job => job.status === 'rejected');
    if (failed) throw failed.reason;
    const hm = METAL[c.metal] || METAL.siyah; M.handle.color.set(hm[0]); M.handle.roughness = hm[1]; M.handle.metalness = hm[2];
    M.wall.color.set(c.wallHex || '#E4DED3');
    M.gap.color.set('#130F0B');
  }

  const SHARED = new Set([cyl, sph, bezelG, bowlG, bottleG, jarG, cupG, vaseG, leafG]);
  function dispose(o) { o.traverse(m => { if (m.geometry && !SHARED.has(m.geometry)) m.geometry.dispose(); }); }

  /* Sahne kurulduktan sonra parçalar malzemeye göre tek geometride birleştirilir: her örnekte sahne
     gölgeli ışık sayısı + 1 kez çizildiği için çizim çağrısı sayısı hızı belirler. */
  function mergeStatic() {
    root.updateMatrixWorld(true);
    const B = new Map();
    root.traverse(m => {
      if (!m.isMesh || m === floorMesh || m.userData.keep || m.material.transparent) return;
      const key = m.material.uuid + (m.castShadow ? 's' : 'n');
      if (!B.has(key)) B.set(key, { mat: m.material, cast: m.castShadow, src: [] });
      B.get(key).src.push(m);
    });
    B.forEach(b => {
      const vc = b.mat.vertexColors, list = b.src.map(m => {
        let g = m.geometry.clone(); if (g.index) { const t = g.toNonIndexed(); g.dispose(); g = t; }
        g.applyMatrix4(m.matrixWorld);
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
        if (vc && !g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
        if (!vc && g.attributes.color) g.deleteAttribute('color');
        return g;
      });
      const g = list.length ? mergeGeometries(list, false) : null; list.forEach(x => x.dispose());
      if (!g) return;                                                     // birleşmezse parçalar olduğu gibi kalır
      b.src.forEach(m => { m.removeFromParent(); if (!SHARED.has(m.geometry)) m.geometry.dispose(); });
      const mm = new THREE.Mesh(g, b.mat); mm.castShadow = b.cast; mm.receiveShadow = true; mm.frustumCulled = false; root.add(mm);
    });
  }

  /* ---------- dolaylı ışık: ışık yolları kurulumda işlemcide izlenir, her örnekte bir "sanal ışık" yakılır ---------- */
  const AVG = new Map(), _alb = new THREE.Color(), rc = new THREE.Raycaster(), _nm = new THREE.Matrix3(); rc.near = 0.01; rc.far = 30;
  function albedo(mat) {
    _alb.copy(mat.color); const t = mat.map;
    if (t && t.image) {
      if (!AVG.has(t)) { let col = new THREE.Color(0.6, 0.6, 0.6);
        try { const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(t.image, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0; for (let k = 0; k < 256; k += 4) { r += d[k]; gg += d[k + 1]; b += d[k + 2]; } col = new THREE.Color().setRGB(r / 16320, gg / 16320, b / 16320, THREE.SRGBColorSpace); } catch (e) { /* okunamayan dokuda orta gri */ }
        AVG.set(t, col); }
      _alb.multiply(AVG.get(t));
    }
    if (mat.metalness > 0.5) _alb.multiplyScalar(0.5);
    const mx = Math.max(_alb.r, _alb.g, _alb.b); if (mx > 0.85) _alb.multiplyScalar(0.85 / mx);
    return _alb;
  }
  const SKIP = () => new Set([M.linen, M.pane, M.glow, M.spot, M.paper, M.sky, M.back, M.hobUI]);
  function hit(o, d, skip) {
    rc.set(o, d); const hs = rc.intersectObject(root, true);
    for (const h of hs) {
      if (!h.face || skip.has(h.object.material) || h.object.userData.keep) continue;
      const n = h.face.normal.clone().applyMatrix3(_nm.getNormalMatrix(h.object.matrixWorld)).normalize(); if (n.dot(d) > 0) n.negate();
      return { p: h.point.clone(), n, rho: albedo(h.object.material).clone() };
    }
    return null;
  }
  const _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3();
  function cosDir(n, u1, u2, spread) {             // n çevresinde kosinüs ağırlıklı yön (spread < 1: dar koni)
    const st = Math.sqrt(u1) * (spread || 1), ct = Math.sqrt(Math.max(0, 1 - st * st)), ph = u2 * Math.PI * 2;
    _t1.set(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(); _t2.copy(n).cross(_t1);
    return new THREE.Vector3().copy(n).multiplyScalar(ct).addScaledVector(_t1, Math.cos(ph) * st).addScaledVector(_t2, Math.sin(ph) * st).normalize();
  }
  function tracePaths(emitters) {
    vplSeq = []; if (!portal) return;
    const skip = SKIP(), N = TARGET * VPLN, src = [];
    const sunDir = new THREE.Vector3().copy(sun.target.position).sub(sunPos).normalize();
    const PhiS = sun.intensity * portal.area * 0.9 * Math.abs(sunDir.dot(portal.n)), PhiK = skyI * Math.PI * LOBE;
    if (PhiS > 1e-3) src.push({ t: 'sun', phi: PhiS, col: sun.color });
    if (PhiK > 1e-3) src.push({ t: 'sky', phi: PhiK, col: sky.color });
    emitters.forEach(e => src.push({ t: 'prac', phi: e.P * 2 * Math.PI * (1 - Math.cos(Math.min(e.ang, 1.45))) * 0.6, col: new THREE.Color(e.col), e }));
    const Phi = src.reduce((a, x) => a + x.phi, 0); if (!(Phi > 0)) return;
    let rhoSum = 0, rhoN = 0; const down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3();
    for (let j = 0; j < N; j++) {
      let u = (j + rnd()) / N * Phi, S = src[src.length - 1]; for (const x of src) { if (u < x.phi) { S = x; break; } u -= x.phi; }
      let d, h1 = null;
      for (let tr = 0; tr < 3 && !h1; tr++) {
        if (S.t === 'prac') { o.lerpVectors(S.e.a, S.e.b, rnd()); d = cosDir(down, rnd(), rnd(), Math.sin(Math.min(S.e.ang, 1.45) * 0.85)); }
        else { o.copy(portal.c).addScaledVector(portal.u, (rnd() * 2 - 1) * 0.96).addScaledVector(portal.v, (rnd() * 2 - 1) * 0.96); d = S.t === 'sun' ? sunDir : cosDir(portal.n, rnd(), rnd()); }
        const h = hit(o, d, skip);
        if (h && S.t !== 'prac' && Math.abs(_t1.copy(h.p).sub(portal.c).dot(portal.n)) < 0.35) continue;   // doğramaya çarptı: bu yol içeri girmedi
        h1 = h;
      }
      if (!h1) { vplSeq.push(null); continue; }
      rhoSum += (h1.rho.r + h1.rho.g + h1.rho.b) / 3; rhoN++;
      const col = new THREE.Color().copy(S.col).multiply(h1.rho).multiplyScalar(Phi * GC * 2);
      { const l = col.r * 0.2126 + col.g * 0.7152 + col.b * 0.0722; col.r += (l - col.r) * 0.35; col.g += (l - col.g) * 0.35; col.b += (l - col.b) * 0.35; }   // zemin rengi tavana fazla bulaşmasın
      if (j % 2 === 0) { vplSeq.push({ p: h1.p.addScaledVector(h1.n, 0.06), n: h1.n, col, deep: false }); continue; }
      const h2 = hit(o.copy(h1.p).addScaledVector(h1.n, 0.02), cosDir(h1.n, rnd(), rnd()), skip);
      if (!h2) { vplSeq.push(null); continue; }
      vplSeq.push({ p: h2.p.addScaledVector(h2.n, 0.06), n: h2.n, col: col.multiply(h2.rho), deep: true });
    }
    const rhoAvg = Math.min(0.7, rhoN ? rhoSum / rhoN : 0.5), k = 1 / (1 - rhoAvg);              // 3. ve sonraki sekmelerin payı
    vplSeq.forEach(q => { if (q && q.deep) q.col.multiplyScalar(k); });
    for (let j = vplSeq.length - 1; j > 0; j--) { const r = Math.floor(rnd() * (j + 1)), t = vplSeq[j]; vplSeq[j] = vplSeq[r]; vplSeq[r] = t; }
  }
  function schedule(emitters) {                    // armatürler güçleriyle orantılı sıklıkta örneklenir
    pracSeq = []; pracPrev = null; if (!emitters.length) return;
    const len = TARGET, sum = emitters.reduce((a, e) => a + e.P, 0);
    emitters.forEach(e => { const n = Math.max(1, Math.round(len * e.P / sum)); for (let k = 0; k < n; k++) pracSeq.push({ e, t: fr(0.5 + (k + 1) * PHI), n }); });
    const L2 = pracSeq.length; pracSeq.forEach(q => { q.w = q.e.P * L2 / q.n; });
    for (let j = L2 - 1; j > 0; j--) { const r = Math.floor(rnd() * (j + 1)), t = pracSeq[j]; pracSeq[j] = pracSeq[r]; pracSeq[r] = t; }
    pracPrev = emitters.reduce((a, e) => (e.spot && (!a || e.P > a.P) ? e : a), null);
  }
  const VIEW = [null, null];
  const roomBox = new THREE.Box3(), _lm = new THREE.Matrix4(), _lp = new THREE.Vector3();
  function fitOrtho(light, pos, pad) {             // gölge kamerası odaya tam oturur: derinlik aralığı kısalır, milimetrik sapma yeter
    const cam = light.shadow.camera, b = roomBox;
    _lm.lookAt(pos, light.target.position, cam.up).setPosition(pos).invert();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let k = 0; k < 8; k++) { _lp.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(_lm);
      x0 = Math.min(x0, _lp.x); x1 = Math.max(x1, _lp.x); y0 = Math.min(y0, _lp.y); y1 = Math.max(y1, _lp.y); z0 = Math.min(z0, _lp.z); z1 = Math.max(z1, _lp.z); }
    cam.left = x0 - pad; cam.right = x1 + pad; cam.bottom = y0 - pad; cam.top = y1 + pad; cam.near = Math.max(0.1, -z1 - pad); cam.far = -z0 + pad; cam.updateProjectionMatrix();
    light.shadow.normalBias = Math.min(0.02, Math.max(0.004, 1.75 * (cam.right - cam.left) / light.shadow.mapSize.x));
  }

  async function build(c) {
    TONE.set(M.low, c.low.wood ? 0.09 : 0.026); TONE.set(M.up, c.up.wood ? 0.09 : 0.026);
    await materials(c);
    if (c !== last) return;
    rnd = rng(77); rndTone = rng(31); plinthMat = c.model === 'shaker' || c.model === 'japandi' ? M.low : null;                                      // aynı seçim her zaman aynı görüntüyü verir
    if (root) { scene.remove(root); dispose(root); }
    areaLights.length = 0;
    root = new THREE.Group(); scene.add(root);
    const W = c.a, lay = c.lay, night = c.light === 'aksam';
    let D = Math.max(BD + 1.6, lay === 'l' || lay === 'u' ? c.b : 0, lay === 'u' ? c.c : 0);
    if (c.d) D = Math.max(D, c.d);
    const lw = lay !== 'par', SM = 1.2, WTK = 0.14;
    const wx0 = lay === 'l' || lay === 'u' ? 0 : -SM, wx1 = lay === 'u' ? W : W + SM, RW = wx1 - wx0;

    // kamera
    const depth = c.ada || lay !== 'duz' ? D : BD + 1.2;
    const old = target.clone(), off = camera.position.clone().sub(old), had = off.lengthSq() > 0.01;
    target.set(W / 2, lay === 'u' ? 1.15 : c.ada ? 1.025 : lay === 'duz' ? 1.29 : 1.19, lay === 'par' ? D / 2 : Math.min(depth, 4.2) * 0.31);
    const tv = Math.tan(camera.fov * Math.PI / 360);
    let fitHeight, fitWidth, fitDepth;
    if (lay === 'par') {
      fitHeight = 1.54 / tv + W * 0.49;
      fitWidth = (D / 2 + 0.32) / tv;
      fitDepth = W * 0.44;
    } else {
      const straight = lay === 'duz';
      fitHeight = (Math.min(c.h, 3) / 2 + 0.06) / tv + (straight ? (c.ada ? 1.11 : 0.58) : lay === 'u' ? 1.95 : 1.62);
      fitWidth = (W / 2 + (straight ? 0.28 : 0.45)) / tv;
      fitDepth = straight ? (c.ada ? 0.3 : 0) : Math.max(0, Math.max(c.b, c.c) - target.z) * 0.9;
    }
    baseDist = Math.max(fitHeight, fitWidth / camera.aspect + fitDepth);
    const DR = Math.max(D + 3.2, target.z + baseDist * 1.5 + 1.5), x00 = lay === 'par' ? wx0 - baseDist * 1.5 - 2 : wx0;
    Object.assign(room, { x0: (lay === 'par' ? x00 + 1 : wx0) + 0.25, x1: wx1 - 0.25, y1: c.h - 0.18, z1: DR - 0.6 });

    // zemin, tavan
    const fsc = CER[c.floor] ? 1.2 : c.floor === 'balik' ? 2.65 : 2.2;
    const fg = new THREE.PlaneGeometry(wx1 - x00, DR + 0.2); { const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (wx1 - x00) / fsc, uv.getY(i) * (DR + 0.2) / fsc); }
    const fl = new THREE.Mesh(fg, M.floor); fl.rotation.x = -Math.PI / 2; fl.position.set((x00 + wx1) / 2, 0, DR / 2 - 0.1); fl.receiveShadow = true; root.add(fl); floorMesh = fl;
    // kapalı oda: tavan ve dört duvar gölge düşürür; ışık yalnız pencere açıklığından girer
    const WT2 = 0.28, FW = wx1 - x00 + WTK + WT2, PW = Math.min(1.3, W / 2 - 0.08);
    box(root, FW + 0.1, 0.12, DR + WTK * 2 + 0.1, M.ceil, x00 - WTK - 0.05, c.h, -WTK - 0.05);
    box(root, FW, c.h, WTK, M.wall, x00 - WTK, 0, -WTK);
    box(root, RW, 0.08, 0.012, M.trim, wx0, 0, 0, { shadow: false });
    if (lw) { box(root, WTK, c.h, DR, M.wall, wx0 - WTK, 0, 0); box(root, 0.012, 0.08, DR, M.trim, wx0, 0, 0, { shadow: false }); }
    else box(root, WTK, c.h, DR, M.wall, x00 - WTK, 0, 0);
    const win = lay !== 'u';
    const wz0 = BD + 0.6, wz1 = Math.min(wz0 + 2.3, DR - 0.5), wy0 = 0.06, wy1 = Math.min(c.h - 0.12, 2.55), zc = (wz0 + wz1) / 2, yc = (wy0 + wy1) / 2;
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const skyPlane = (w, h, pos, rotY) => {         // pencere dışı: gök, ufuk pusu, ağaç hattı (gece: koyu gök ve uzak ışıklar)
      if (!VIEW[night ? 1 : 0]) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d'), r0 = rng(night ? 9 : 4), hz = 256;
        const gr = g.createLinearGradient(0, 0, 0, hz); (night ? [[0, '#0B1226'], [0.7, '#1B2745'], [1, '#2A3350']] : [[0, '#8FB8EE'], [0.55, '#C9DEF6'], [1, '#F1F2EC']]).forEach(q => gr.addColorStop(q[0], q[1])); g.fillStyle = gr; g.fillRect(0, 0, 512, hz);
        const g2 = g.createLinearGradient(0, hz, 0, 512); (night ? [[0, '#0A0E16'], [1, '#05070A']] : [[0, '#A7B098'], [0.3, '#93A083'], [1, '#7C8B6E']]).forEach(q => g2.addColorStop(q[0], q[1])); g.fillStyle = g2; g.fillRect(0, hz, 512, 256);
        if (!night) { g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 7; k++) { const cx = r0() * 512, cy = 40 + r0() * 120, rx = 40 + r0() * 60, ry = 8 + r0() * 10; [-512, 0, 512].forEach(dx => { g.beginPath(); g.ellipse(cx + dx, cy, rx, ry, 0, 0, 6.2832); g.fill(); }); } }
        try { g.filter = 'blur(3px)'; } catch (e) { /* bulanıklık desteklenmiyorsa keskin kalır */ }
        for (let k = 0; k < 110; k++) { const x = r0() * 512, rr = 6 + r0() * 9, v = 10 + r0() * 8, yy = hz - rr * 0.3 + r0() * 6;      // uzak ağaç hattı (yatayda dikişsiz)
          g.fillStyle = night ? 'rgb(' + Math.round(v) + ',' + Math.round(v + 4) + ',' + Math.round(v + 2) + ')' : 'rgb(' + Math.round(104 + r0() * 14) + ',' + Math.round(124 + r0() * 14) + ',' + Math.round(98 + r0() * 10) + ')';
          const ry = rr * (0.7 + r0() * 0.6); [-512, 0, 512].forEach(dx => { g.beginPath(); g.ellipse(x + dx, yy, rr, ry, 0, 0, 6.2832); g.fill(); }); }
        g.filter = 'none';
        if (night) for (let k = 0; k < 16; k++) { g.fillStyle = k % 3 ? '#FFC98A' : '#FFE9C4'; g.fillRect(r0() * 512, hz - 18 + r0() * 30, 2, 2); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); t.offset.x = 0.37; VIEW[night ? 1 : 0] = t; }
      M.back.map = VIEW[night ? 1 : 0]; M.back.color.setScalar(night ? 0.55 : 2.0); M.back.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), M.back); m.position.copy(pos); m.position.y = 1.35; m.rotation.y = rotY; m.userData.keep = true; root.add(m);
    };
    if (win) {
      box(root, WT2, c.h, wz0, M.wall, wx1, 0, 0); box(root, WT2, c.h, DR - wz1, M.wall, wx1, 0, wz1);
      box(root, WT2, wy0, wz1 - wz0, M.wall, wx1, 0, wz0); box(root, WT2, c.h - wy1, wz1 - wz0, M.wall, wx1, wy1, wz0);
      box(root, FW, c.h, WTK, M.wall, x00 - WTK, 0, DR);                                         // kamera arkasındaki duvar
      const fr0 = 0.045, fx = wx1 + 0.10;                                                        // doğrama (duvar kalınlığının içinde)
      box(root, 0.05, fr0, wz1 - wz0, M.frame, fx, wy0, wz0); box(root, 0.05, fr0, wz1 - wz0, M.frame, fx, wy1 - fr0, wz0);
      [wz0, (wz0 + wz1) / 2 - fr0 / 2, wz1 - fr0].forEach(z => box(root, 0.05, wy1 - wy0, fr0, M.frame, fx, wy0, z));
      box(root, 0.006, wy1 - wy0, wz1 - wz0, M.pane, fx + 0.02, wy0, wz0, { shadow: false });
      box(root, 0.2 + 0.1, 0.03, wz1 - wz0 + 0.1, M.trim, wx1 - 0.06, wy0 - 0.03, wz0 - 0.05, { r: 0.004 });   // denizlik
      // Pileli tül: düşey kıvrımlar pencere önünde, camın ve duvarın içinde değil.
      const fabric = new THREE.PlaneGeometry(1, 1, 216, 12);
      const pos = fabric.attributes.position;
      const weave = new Float32Array(pos.count * 3);
      const wide = wz1 - wz0 + 0.52;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) + 0.5, v = 0.5 - pos.getY(i);
        const phase = u * Math.PI * 34 + 0.82 * Math.sin(23 * u + v) + v * 0.42 * Math.sin(47 * u);
        const fold = Math.sin(phase) + 0.22 * Math.sin(phase * 2 + 0.8);
        const shade = (0.78 + 0.18 * fold) * (0.79 + 0.21 * Math.sin(v * Math.PI));
        weave.fill(shade, i * 3, i * 3 + 3);
        pos.setXYZ(i, wx1 - 0.158 + (0.05 + 0.018 * v) * fold, c.h * (1 - v) + v * (0.014 + fold * 0.008), zc + (u - 0.5) * (wide + v * 0.09));
      }
      fabric.setAttribute('color', new THREE.BufferAttribute(weave, 3));
      fabric.computeVertexNormals();
      M.linen.emissiveIntensity = night ? 0.025 : 0.21;
      const curtain = new THREE.Mesh(fabric, M.linen);
      curtain.receiveShadow = true;
      root.add(curtain);
      skyPlane(56, 0, V3(wx1 + WT2 + 9, 0, zc), -Math.PI / 2);
      portal = { c: V3(wx1 + WT2, yc, zc), n: V3(-1, 0, 0), u: V3(0, 0, (wz1 - wz0) / 2), v: V3(0, (wy1 - wy0) / 2, 0) };
    } else {                                                                                     // U düzen: pencere kamera arkasındaki duvarda
      box(root, WT2, c.h, DR, M.wall, wx1, 0, 0);
      const xa = W / 2 - PW, xb = W / 2 + PW;
      box(root, xa - (x00 - WTK), c.h, WTK, M.wall, x00 - WTK, 0, DR); box(root, wx1 + WT2 - xb, c.h, WTK, M.wall, xb, 0, DR);
      box(root, PW * 2, wy0, WTK, M.wall, xa, 0, DR); box(root, PW * 2, c.h - wy1, WTK, M.wall, xa, wy1, DR);
      skyPlane(56, 0, V3(W / 2, 0, DR + WTK + 9), Math.PI);
      portal = { c: V3(W / 2, yc, DR + WTK), n: V3(0, 0, -1), u: V3(PW, 0, 0), v: V3(0, (wy1 - wy0) / 2, 0) };
    }
    portal.area = 4 * portal.u.length() * portal.v.length();
    box(root, 0.012, 0.08, DR, M.trim, wx1 - 0.012, 0, 0, { shadow: false });
    const DL = [];
    { const sg = new THREE.CircleGeometry(0.04, 28), nx = Math.max(2, Math.round(W / 1.1)), xL = lay === 'l' || lay === 'u' ? BD + 0.25 : 0.3, xR = lay === 'u' ? W - BD - 0.25 : W - 0.3;   // tavan spotları (boy dolapların üstüne gelmez)
      [1.05, Math.min(D - 0.2, 2.5)].forEach(z => { for (let k = 0; k < nx; k++) { const d = new THREE.Mesh(sg, M.spot); d.rotation.x = Math.PI / 2; d.position.set(xL + (xR - xL) * (k + 0.5) / nx, c.h - 0.003, z); root.add(d); DL.push(d.position.clone()); const bz = new THREE.Mesh(bezelG, M.trim); bz.rotation.x = Math.PI / 2; bz.position.set(d.position.x, c.h - 0.001, z); bz.receiveShadow = true; root.add(bz); } }); }

    // dolap dizileri
    const L = [];
    const tallA = lay === 'duz' ? 'start' : lay === 'l' || lay === 'par' ? 'end' : null;
    root.add(run(c, W, { tall: tallA, sink: true, cornerL: lay === 'l' || lay === 'u', cornerR: lay === 'u' }, L));
    if (lay === 'l' || lay === 'u') { const B = run(c, c.b - BD - 0.02, { tall: null, upExt: 'end' }, L); B.rotation.y = Math.PI / 2; B.position.set(0, 0, c.b); root.add(B); }
    if (lay === 'u') { const C = run(c, c.c - BD - 0.02, { tall: 'end', upExt: 'start' }, L); C.rotation.y = -Math.PI / 2; C.position.set(W, 0, BD + 0.02); root.add(C); }
    if (lay === 'par') { const len = Math.min(c.b, W), P = run(c, len, { tall: null, low: true }); P.rotation.y = Math.PI; P.position.set((W - len) / 2 + len, 0, D); root.add(P); }
    if (c.ada) {
      const fL = lay === 'l' || lay === 'u' ? BD : 0, fR = lay === 'u' ? BD : 0, yEnd = lay === 'par' ? D - BD : D;
      const il = Math.min(c.il, W - fL - fR - (fL ? 0.5 : 0) - (fR ? 0.5 : 0)), id = Math.min(c.id, yEnd - BD - 0.7);
      if (il >= 0.8 && id >= 0.5) {
        const pass = Math.max(0.35, Math.min(1.2, (yEnd - BD - id) / (lay === 'par' ? 2 : 1.6)));
        const I = island(Object.assign({}, c, { il, id }), L); I.position.set(fL + (W - fL - fR - il) / 2, 0, BD + pass); root.add(I);
      }
    }
    // dolap altı ve sarkıt ışıkları (alan ışığı: yumuşak düşer)
    L.slice(0, 4).forEach(l => {
      const a = new THREE.RectAreaLight('#FFD9A6', (night ? 28 : 22) * (l.k || 1), l.w, l.d || 0.03);
      a.position.set(l.x, l.y, l.z); a.rotation.x = -Math.PI / 2; l.g.add(a); areaLights.push(a); a.userData.I = a.intensity;
    });

    // ışıklar
    scene.background.set(night ? '#141B29' : '#EAF2FC');
    if (envBase) envBase.dispose(); envBase = baseEnv(night ? '#27324A' : '#E8F0FA', night ? '#3A3027' : '#CFC2AE');
    M.glow.emissiveIntensity = night ? 9 : 5; M.spot.emissiveIntensity = night ? 12 : 5; M.paper.emissiveIntensity = night ? 5 : 1.8;
    sun.color.set(night ? '#FFB98A' : '#FFF0DD'); sky.color.set(night ? '#5B74B5' : '#E7F1FF');
    bounce.color.set(night ? '#635952' : '#E7E9F0'); bounce.groundColor.set(CER[c.floor] ? (c.floor === 'santrasit' ? '#8E8E90' : c.floor === 'sbej' ? '#DDD5C8' : c.floor === 'sgri' ? '#C2C2BF' : '#D2D1CD') : c.floor === 'beton' ? '#CFCCC6' : c.floor === 'koyu' ? '#A58E7C' : '#DDD2C2');
    { const uh = portal.u.clone().normalize();                                                   // güneş aynı açıklıktan, yaklaşık 30° yükseklikten girer
      sunPos.copy(portal.c).addScaledVector(portal.n, -5).addScaledVector(uh, -1.2); sunPos.y += night ? 0.8 : win ? 3 : 1.5;   // U düzende güneş alçaktan girer, adaya kadar uzanır
      sun.target.position.copy(portal.c).addScaledVector(tD.copy(portal.c).sub(sunPos).normalize(), 4); }
    sun.intensity = night ? 0 : (win ? 3.6 : 2.6); sun.shadow.autoUpdate = !night;
    skyI = (night ? 0.62 : win ? 8.2 : 19 * Math.min(2.2, Math.pow((DR - D / 2) / (3.2 + D / 2), 2))) * portal.area;   // U düzende pencere uzaklığı ekran oranına göre değişir: güç buna göre dengelenir
    fillPrev = night ? 0.44 : 0.85;
    fillAcc = night ? 0.38 : win ? 0.54 : 0.32;
    nightTarget = night ? 1 : 0;
    layout = [lay, c.ada, c.a, c.b, c.c, c.d, c.h, c.il, c.id].join('/');
    roomBox.min.set(x00 - 0.3, -0.05, -0.3); roomBox.max.set(wx1 + 0.45, c.h + 0.2, DR + 0.3); fitOrtho(sun, sunPos, 0.5);
    floorU.reflK.value = reflOK ? (CER[c.floor] ? CER[c.floor].k : c.floor === 'beton' ? 0.12 : c.floor === 'koyu' ? 0.12 : 0.08) : 0; floorU.reflBlur.value = c.floor === 'smermer' ? 2.6 : c.floor === 'beton' ? 4.2 : 3.6;

    const keep = had && lay === lastLay;
    const az0 = lay === 'par' ? -Math.PI * 0.47 : lay === 'u' ? 0 : lay === 'l' ? 0.29 : -0.19, el0 = lay === 'u' ? 0.095 : 0.074;
    const dir = keep ? off.normalize() : new THREE.Vector3(Math.sin(az0) * Math.cos(el0), Math.sin(el0), Math.cos(az0) * Math.cos(el0)); lastLay = lay;
    if (lay === 'par') { controls.minAzimuthAngle = -Math.PI * 0.6; controls.maxAzimuthAngle = -Math.PI * 0.36; }
    else { const azM = lay === 'u' ? 0.2 : 0.36; controls.minAzimuthAngle = -Math.PI * azM; controls.maxAzimuthAngle = Math.PI * azM; }
    camera.position.copy(target).addScaledVector(dir, baseDist * zoom);
    controls.target.copy(target); controls.update(); place();
    scene.updateMatrixWorld(true);

    // armatürler (gölgeli örnekleme için): LED şeritler, sarkıt, tavan spotları
    const EM = [];
    L.forEach(l => { const a = l.g.localToWorld(V3(l.x - l.w / 2, l.y - 0.01, l.z)), b = l.g.localToWorld(V3(l.x + l.w / 2, l.y - 0.01, l.z));
      EM.push({ a, b, ang: 1.3, pen: 1, nb: 0.008, col: '#FFD9A6', P: (night ? (l.pend ? 3 : 2.3) : 0.55) * l.w }); });
    const strips = L.some(l => !l.pend);                                                       // üst dolap LED'i yoksa akşam aydınlatmasını spotlar üstlenir
    DL.forEach(p => { const a = p.clone(); a.y = c.h - 0.02; EM.push({ a, b: a, ang: 0.62, pen: 0.7, nb: 0.012, col: '#FFE4C4', P: night ? (strips ? 8.5 : 19) : 1.18, spot: 1 }); });
    schedule(EM);
    try { tracePaths(prac || (night && !strips) ? EM : EM.slice(0, Math.min(4, L.length))); } catch (e) { vplSeq = []; }   // telefonda yalnız doğrudan ışığı da olan şeritler (şerit yoksa akşam spotları) seken ışık üretir
    mergeStatic();
    scene.updateMatrixWorld(true);

    // Fotoğraf stüdyosundaki geniş yansıtıcılar gibi, yalnız parlak yüzeylere yansıyan ışıklar.
    // Aynı oda haritasını kullanır, her örnekte ek ışık veya gölge hesabı gerekmez.
    const cards = new THREE.Group();
    const reflection = new THREE.MeshBasicMaterial({ color: night ? '#FFCB8E' : '#FBFCFF', side: THREE.DoubleSide });
    reflection.color.multiplyScalar(night ? 0.7 : 2.6);
    const card = new THREE.PlaneGeometry(1, 1);
    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(card, reflection);
      panel.scale.set(side < 0 ? 0.45 : 1.15, 2.25, 1);
      panel.position.set(W / 2 + side * 1.25, 1.44, Math.min(DR - 0.2, 6.35));
      cards.add(panel);
    }
    scene.add(cards);
    const reflectivity = floorU.reflK.value;
    // oda yansıması: parlak yüzeyler pencereyi, zemini ve dolapları yansıtır (önizleme ışıklarıyla iki geçiş)
    try {
      floorU.reflK.value = 0;
      scene.environment = envBase.texture; scene.environmentIntensity = 1.25;
      setLights(0); renderer.shadowMap.needsUpdate = true;
      { let cz = Math.min(D, 4.2) * 0.5 + 0.7; cubeCam.position.set(W / 2, 1.3, c.ada ? Math.min(DR - 1, cz + 0.9) : cz); }
      cubeCam.update(renderer, scene);
      let e1 = pmrem.fromCubemap(cubeRT.texture);
      if (!mobile) { scene.environment = e1.texture; cubeCam.update(renderer, scene); const e2 = pmrem.fromCubemap(cubeRT.texture); e1.dispose(); e1 = e2; }
      if (envRoom) envRoom.dispose(); envRoom = e1;
      scene.environment = envRoom.texture;
    } catch (error) {
      scene.environment = envBase.texture;
      console.warn('Oda yansıması oluşturulamadı', error);
    } finally {
      floorU.reflK.value = reflectivity;
      scene.remove(cards);
      card.dispose();
      reflection.dispose();
      renderer.setRenderTarget(null);
    }
    acc = 0; emit(0);
  }

  const sunPos = new THREE.Vector3(), tA = new THREE.Vector3(), tB = new THREE.Vector3(), tD = new THREE.Vector3();
  function setLights(i) {
    if (!portal) return;
    RECT.value = i && prac ? 0 : 1;                // biriken karelerde LED'in yayınık ışığını gölgeli spot verir; alan ışığı yalnız parlamayı taşır
    // güneş: küçük bir disk içinde gezer (yumuşak yarı gölge)
    if (!i) sun.position.copy(sunPos);
    else { const a = halton(i, 5) * Math.PI * 2, r = Math.sqrt(halton(i, 7)) * 0.16;
      tD.copy(sun.target.position).sub(sunPos).normalize(); tA.set(0, 1, 0).cross(tD).normalize(); tB.copy(tD).cross(tA);
      sun.position.copy(sunPos).addScaledVector(tA, Math.cos(a) * r).addScaledVector(tB, Math.sin(a) * r); }
    // gök: pencere açıklığı üzerinde gezen nokta (ilk karede merkezden biraz kaçık: orta kayıt geniş gölge atmasın)
    const a = i ? fr(0.5 + i * R2A) * 2 - 1 : 0.5, b = i ? fr(0.5 + i * R2B) * 2 - 1 : 0.3;
    sky.position.copy(portal.c).addScaledVector(portal.u, a * 0.97).addScaledVector(portal.v, b * 0.97); sky.target.position.copy(sky.position).add(portal.n);
    sky.intensity = skyI * (i ? 1 : 0.7);
    bounce.intensity = i ? fillAcc : fillPrev;
    // seken ışık
    [vpl, vpl2].forEach((l, k) => { if (!l) return;
      const q = i && vplSeq.length ? vplSeq[(i * VPLN + k) % vplSeq.length] : null;
      if (q) { l.position.copy(q.p); l.target.position.copy(q.p).add(q.n); l.color.copy(q.col); l.intensity = VPL_GAIN / VPLN; } else l.intensity = 0;
      l.shadow.autoUpdate = !!q; });
    // armatürler
    if (prac) {
      const s = i && pracSeq.length ? pracSeq[i % pracSeq.length] : null;
      if (s) { const e = s.e; prac.position.lerpVectors(e.a, e.b, s.t); prac.angle = e.ang; prac.penumbra = e.pen; prac.shadow.normalBias = e.nb; prac.color.set(e.col); prac.intensity = PRAC_GAIN * s.w; }
      else if (pracPrev) { const e = pracPrev; prac.position.copy(e.a); prac.angle = e.ang; prac.penumbra = e.pen; prac.shadow.normalBias = e.nb; prac.color.set(e.col); prac.intensity = PRAC_GAIN * e.P; }
      else prac.intensity = 0;
      prac.target.position.copy(prac.position); prac.target.position.y -= 1;
      prac.shadow.autoUpdate = prac.intensity > 0;
    }
  }

  /* Mimari fotoğrafçı gibi: kamera yere paralel tutulur, aşağı bakış mercek kaydırmayla sağlanır;
     böylece dolap ve duvar kenarları yukarı doğru daralmaz. Büyük eğimlerde kalan kısım gerçek eğim olur. */
  let shiftPx = 0; const SHIFT_MAX = 0.2;
  function aim() {
    const dx = target.x - camera.position.x, dz = target.z - camera.position.z, hd = Math.hypot(dx, dz) || 1e-3;
    const p = Math.atan2(camera.position.y - target.y, hd), pc = Math.max(-SHIFT_MAX, Math.min(SHIFT_MAX, p));
    camera.lookAt(target.x, camera.position.y - Math.tan(p - pc) * hd, target.z); camera.updateMatrixWorld();
    shiftPx = Math.tan(pc) * rtFrame.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  }
  // kamera oda içinde kalır: duvara yaklaşınca duvar boyunca kayar
  function place() {
    dirV.copy(camera.position).sub(target); const len = dirV.length() || 1; dirV.divideScalar(len);
    let t = baseDist * zoom;
    if (dirV.x > 1e-4) t = Math.min(t, (room.x1 - target.x) / dirV.x); else if (dirV.x < -1e-4) t = Math.min(t, (room.x0 - target.x) / dirV.x);
    if (dirV.y > 1e-4) t = Math.min(t, (room.y1 - target.y) / dirV.y);
    if (dirV.z > 1e-4) t = Math.min(t, (room.z1 - target.z) / dirV.z);
    camera.position.copy(target).addScaledVector(dirV, Math.max(0.8, t));
    aim();
  }

  /* zemin yansıması: sahne, zeminin altındaki sanal kameradan yarım çözünürlükte çizilir */
  const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  function reflect() {
    if (!reflOK || !floorMesh || !floorU.reflK.value) return;
    try {
      camera.updateMatrixWorld(); camera.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
      vcam.position.set(camera.position.x, -camera.position.y, camera.position.z); vcam.up.set(_u.x, -_u.y, _u.z);
      vcam.lookAt(vcam.position.x + _f.x, vcam.position.y - _f.y, vcam.position.z + _f.z);
      vcam.fov = camera.fov; vcam.aspect = camera.aspect; vcam.near = camera.near; vcam.far = camera.far; vcam.updateProjectionMatrix(); vcam.setViewOffset(rtFrame.width, rtFrame.height, 0, shiftPx, rtFrame.width, rtFrame.height); vcam.updateMatrixWorld();
      floorU.reflM.value.copy(_bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
      floorMesh.visible = false; renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, vcam); floorMesh.visible = true;
    } catch (e) { reflOK = false; floorU.reflK.value = 0; if (floorMesh) floorMesh.visible = true; }
  }

  let progressCb = null, lastEmit = -1;
  function emit(s) { if (progressCb && s !== lastEmit) { lastEmit = s; progressCb({ samples: s, target: TARGET, ratio: Math.min(1, s / TARGET) }); } }

  function renderFrame(i) {
    if (i === 0) { aim(); setLights(0); renderer.shadowMap.needsUpdate = true; reflect(); }             // zemin yansıması sabit önizleme ışıklarıyla alınır
    else {
      if (i === 1) ao.render(renderer); // İlk karenin kaydırılmamış kamera matrisi.
      setLights(i);
      renderer.shadowMap.needsUpdate = true;
    }
    const rt = i === 0 ? rtFrame0 : rtFrame, w = rt.width, h = rt.height;
    camera.setViewOffset(w, h, i ? halton(i, 2) - 0.5 : 0, (i ? halton(i, 3) - 0.5 : 0) + shiftPx, w, h);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
    const ac = renderer.autoClear, bm = blendQ.material; renderer.autoClear = false;
    if (i === 0) {
      // Hızlı seçimde ekrandaki ara kareyi, rtAcc üzerine yazmadan önce koru.
      fade = displayed ? { night: shownNight, sweep: shownLayout !== layout, elapsed: 0, last: null } : null;
      if (displayed !== rtPrev) {
        bm.map = (displayed || rt).texture; bm.opacity = 1;
        renderer.setRenderTarget(rtPrev); blendQ.render(renderer);
      }
    }
    // Aynı dokunun komşu noktalarını da biriktir. Sabit gölge gürültüsü ahşaba basılmasın.
    if (i) ao.gtaoMap.offset.set((halton(i, 5) - 0.5) * 3 / ao.width, (halton(i, 7) - 0.5) * 3 / ao.height);
    const sample = i ? shaded : blendQ;
    sample.material.map = rt.texture;
    sample.material.opacity = 1 / (i + 1);
    renderer.setRenderTarget(rtAcc); sample.render(renderer);
    renderer.autoClear = ac;
  }

  function showFrame(now) {
    // İlk açılış ve sürükleme sırasında tek kareyi geciktirmeden göster.
    // Seçimlerde ise gürültülü ilk örnekleri atla ve geçişi ekran hızından ayır.
    let progress = acc >= TARGET ? 1 : THREE.MathUtils.smoothstep(acc, FADE0, FADE1);
    if (fade && progress > 0 && !reducedMotion.matches) {
      // Takılan bir kare veya sekmeye geri dönüş geçişin tamamını atlamasın.
      if (fade.last !== null) fade.elapsed += Math.min(50, now - fade.last);
      fade.last = now;
      progress = Math.min(progress, THREE.MathUtils.smoothstep(fade.elapsed, 0, fade.sweep ? 640 : 480));
    }
    if (progress >= 1) {
      fade = null;
      shownLayout = layout;
      present(rtAcc);
    } else if (!progress) {
      if (displayed !== rtPrev) present(rtPrev, fade?.night ?? nightTarget);
    } else {
      dissolve.material.uniforms.amount.value = progress;
      dissolve.material.uniforms.sweep.value = !!fade?.sweep && !reducedMotion.matches;
      renderer.setRenderTarget(rtMix);
      dissolve.render(renderer);
      present(rtMix, THREE.MathUtils.lerp(fade?.night ?? nightTarget, nightTarget, progress));
    }
  }
  let cost = 20, frameId = 0;
  function schedule() {
    if (running && !frameId && root && !building && !buildError && (acc < TARGET || fade)) {
      frameId = requestAnimationFrame(frame);
    }
  }
  // Kamera hareketi ve yeni seçimler çizimi uyandırır. Hazır görüntüde döngü durur.
  function cameraChanged() {
    if (building || !root) return;
    displayed = fade = null;
    acc = 0;
    schedule();
  }
  controls.addEventListener('change', cameraChanged);
  function frame(now) {
    frameId = 0;
    if (!running || !root || building || buildError) return;
    controls.update();
    if (!acc) place();
    else aim();
    if (acc < TARGET) {                                                    // hızlı cihazda karede birden çok örnek: daha çabuk durulur
      const t0 = performance.now(), n = acc < 2 ? 1 : Math.max(1, Math.min(mobile ? 2 : 4, Math.floor(13 / cost)));
      for (let j = 0; j < n && acc < TARGET; j++) { renderFrame(acc); acc++; }
      if (acc > 2) cost = cost * 0.8 + ((performance.now() - t0) / n) * 0.2;
    }
    showFrame(now);
    emit(acc);
    schedule();
  }

  // İndirme her zaman yeni tasarımı alır. Devam eden geçişi ekranda kesme.
  function exportFrame(type, quality) {
    const previous = displayed === rtAcc ? rtPrev : displayed, night = shownNight;
    present(rtAcc);
    try { return canvas.toDataURL(type, quality); }
    finally { if (fade && previous) present(previous, night); }
  }

  let queue = Promise.resolve(), buildError = null;
  return {
    update(c) {
      last = c;
      // Malzemeler aynı nesnelere yazılır. Yükleme sürerken yarım sahne çizme.
      building = true;
      buildError = null;
      const pending = queue.then(() => c === last ? build(c) : null).catch(error => {
        if (c !== last) return;
        buildError = error;
        throw error;
      }).finally(() => {
        if (c === last) { building = false; schedule(); }
      });
      queue = pending.catch(() => {}); // Hatayı çağırana ilet, sonraki seçimi engelleme.
      return pending;
    },
    start() { running = true; schedule(); },
    stop() { running = false; cancelAnimationFrame(frameId); frameId = 0; if (fade) fade.last = null; },
    zoom(f) { zoom = Math.min(1.45, Math.max(0.5, zoom * f)); place(); cameraChanged(); },
    reset() { zoom = 1; camera.position.copy(target); lastLay = ''; if (last) return this.update(last); },
    onProgress(cb) { progressCb = cb; },
    /* o anki görüntüyü veri adresi olarak verir; kareler tamamlanmadıysa önce tamamlar */
    snapshot(type = 'image/jpeg', q = 0.92, finish = true) {
      if (!root || building || buildError) return null;
      if (finish) while (acc < TARGET) { renderFrame(acc); acc++; }
      if (acc === 0) { renderFrame(0); acc = 1; }
      emit(acc);
      return exportFrame(type, q);
    },
    /* aynı görüntü, sayfayı dondurmadan: kalan kareler küçük parçalar halinde tamamlanır */
    snapshotAsync(type = 'image/jpeg', q = 0.92) {
      return new Promise((res, reject) => {
        const t0 = performance.now();
        const step = () => {
          if (buildError) return reject(buildError);
          if (performance.now() - t0 >= 60000) return reject(new Error('Önizleme zamanında tamamlanamadı'));
          if (building) return setTimeout(step, 16);
          if (!root) return res(null);
          for (let j = 0; j < 4 && acc < TARGET; j++) { renderFrame(acc); acc++; }
          emit(acc);
          if (acc < TARGET) return setTimeout(step, 0);
          res(exportFrame(type, q));
        };
        step();
      });
    },
    get samples() { return acc; }
  };
}
