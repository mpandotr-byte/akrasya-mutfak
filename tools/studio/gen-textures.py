# Mobilya yüzey dokularını üretir (dış dosya indirmez, tamamen hesapla; kenarları dikişsiz döşenir).
#   python tools/studio/gen-textures.py            -> assets/studio/tx/{ceviz,mese,siyahmese}-{diff,nor,rough}.webp + lake-{nor,rough}.webp
# Doku 1,25 m'lik alanı kaplar; damar dikeydir (y ekseni).
import sys, os
import numpy as np
from PIL import Image

N = 2048
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'studio', 'tx')
fx = np.fft.fftfreq(N)[None, :]; fy = np.fft.fftfreq(N)[:, None]

def pnoise(sx, sy, seed, n=N):
    """Dikişsiz (periyodik) gürültü: sx, sy piksel cinsinden yumuşatma; std=1."""
    r = np.random.default_rng(seed).standard_normal((n, n))
    gx = np.fft.fftfreq(n)[None, :]; gy = np.fft.fftfreq(n)[:, None]
    f = np.exp(-2 * np.pi ** 2 * ((sx * gx) ** 2 + (sy * gy) ** 2))
    o = np.real(np.fft.ifft2(np.fft.fft2(r) * f))
    return (o - o.mean()) / (o.std() + 1e-9)

def blur(a, sx, sy):
    f = np.exp(-2 * np.pi ** 2 * ((sx * fx) ** 2 + (sy * fy) ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * f))

def unit(a, lo=1, hi=99):
    p0, p1 = np.percentile(a, lo), np.percentile(a, hi)
    return np.clip((a - p0) / (p1 - p0 + 1e-9), 0, 1)

def normal_map(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = np.ones_like(h); l = np.sqrt(dx * dx + dy * dy + 1)
    n = np.stack([-dx / l, dy / l, nz / l], -1)
    return np.clip((n * 0.5 + 0.5) * 255, 0, 255).astype('uint8')

def save(arr, name, q=90):
    Image.fromarray(arr).save(os.path.join(OUT, name), quality=q, method=6)

def wood(name, light, dark, bands, seed, pore=0.3, ring_porous=False, figure=1.0, contrast=1.0, pore_light=False):
    x = np.arange(N)[None, :] / N
    warp = pnoise(70, 620, seed) + 0.4 * pnoise(26, 260, seed + 1)
    p = bands * x + 2.3 * figure * warp                        # yıllık halka evresi (hafif dalgalı, kaplama gibi düz)
    t = p - np.floor(p)
    ring = blur(t ** 1.5, 2.4, 1.0)                              # yaz odunu koyulaşır, halka sınırı yumuşatılmış
    fine = 0.5 + 0.5 * np.sin(2 * np.pi * (bands * 4 * x + 3.2 * figure * warp))
    fibre = pnoise(2.4, 280, seed + 2); fibre2 = pnoise(0.9, 95, seed + 3)
    blotch = pnoise(230, 430, seed + 4); stripe = pnoise(30, 1500, seed + 7)   # geniş açık/koyu şeritler
    v = unit(0.30 * ring + 0.06 * fine + 0.24 * unit(fibre) + 0.13 * unit(fibre2) + 0.10 * unit(blotch) + 0.22 * unit(stripe))
    v = np.clip(0.5 + (v - 0.5) * contrast, 0, 1)
    pn = pnoise(0.8, 24, seed + 5)
    w = (1 - t) ** 2 if ring_porous else 1.0                     # meşe: gözenekler halka başında toplanır
    pores = np.clip((pn - (1.25 if ring_porous else 1.55)) / 1.0, 0, 1) * w
    pores = np.clip(pores * 1.6, 0, 1)
    L = np.array(light, float)[None, None, :]; D = np.array(dark, float)[None, None, :]
    col = L * (1 - v[..., None]) + D * v[..., None]
    hue = unit(pnoise(160, 520, seed + 6))[..., None]            # hafif sıcak/soğuk ton oynaması
    col = col * (0.965 + 0.07 * hue * np.array([1.0, 0.92, 0.8])[None, None, :])
    col = col * (1 + pore * pores[..., None]) if pore_light else col * (1 - pore * pores[..., None])
    save(np.clip(col, 0, 255).astype('uint8'), f'{name}-diff.webp', 92)
    h = -0.9 * pores - 0.22 * ring + 0.10 * unit(fibre2) + 0.06 * unit(fibre)
    save(normal_map(blur(h, 0.6, 0.6), 5.5), f'{name}-nor.webp', 95)
    rough = 0.66 + 0.26 * pores - 0.10 * ring + 0.05 * (unit(blotch) - 0.5)
    g = np.clip(rough * 255, 0, 255).astype('uint8')
    save(np.stack([g, g, g], -1), f'{name}-rough.webp', 90)
    print(name, 'ton', col.mean((0, 1)).round(0), 'kontrast', col.mean(2).std().round(1))

def lacquer():
    n = 1024
    h = pnoise(2.2, 2.2, 41, n) + 0.2 * pnoise(9, 9, 42, n) + 0.3 * pnoise(0.8, 0.8, 43, n)   # boya "portakal kabuğu"
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.55; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.55
    l = np.sqrt(dx * dx + dy * dy + 1); nm = np.stack([-dx / l, dy / l, 1 / l], -1)
    Image.fromarray(np.clip((nm * 0.5 + 0.5) * 255, 0, 255).astype('uint8')).save(os.path.join(OUT, 'lake-nor.webp'), quality=95, method=6)
    r = 0.8 + 0.07 * pnoise(70, 70, 44, n) + 0.035 * pnoise(4, 4, 45, n) + 0.03 * pnoise(1.2, 30, 46, n)   # silme izi / hafif mat-parlak oynaması
    g = np.clip(r * 255, 0, 255).astype('uint8')
    Image.fromarray(np.stack([g, g, g], -1)).save(os.path.join(OUT, 'lake-rough.webp'), quality=90, method=6)
    print('lake pürüz ort', r.mean().round(3))

if __name__ == '__main__':
    # Ahşaplar artık Poly Haven fotoğraf dokularından gelir (ph-textures.py). Hesapla üretmek için: gen-textures.py ahsap
    if 'ahsap' in sys.argv:
        wood('ceviz', (172, 120, 80), (92, 56, 34), 38, 11, pore=0.30, figure=1.0, contrast=0.95)
        wood('mese', (226, 198, 158), (184, 148, 106), 46, 23, pore=0.34, ring_porous=True, figure=0.8, contrast=0.9)
        wood('siyahmese', (72, 68, 65), (32, 30, 29), 46, 37, pore=0.28, ring_porous=True, figure=0.8, pore_light=True, contrast=0.9)
    lacquer()
