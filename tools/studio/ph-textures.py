# Poly Haven (CC0, polyhaven.com) ahşap kaplama dokularını sitenin kullandığı biçime çevirir.
#   python tools/studio/ph-textures.py <indirilen 2k dosyaların klasörü>
# Kaynaklar: black_walnut_veneer_02 -> ceviz, oak_veneer_03 -> mese, black_oak_veneer -> siyahmese
# Yapılanlar: damar dikey olsun diye 90° döndürülür (normal haritası vektörleri de döndürülür),
# renk hedef tona çekilir, 2048 px webp olarak assets/studio/tx/ içine yazılır.
import sys, os
import numpy as np
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'studio', 'tx')
SETS = {  # ad: (kaynak, hedef ortalama renk, kontrast çarpanı)
    'ceviz': ('black_walnut_veneer_02', (126, 85, 56), 1.25),
    'mese': ('oak_veneer_03', (208, 176, 134), 1.0),
    'siyahmese': ('black_oak_veneer', (54, 50, 47), 1.5),
}
for name, (src, target, k) in SETS.items():
    d = Image.open(os.path.join(SRC, f'{src}_Diffuse_2k.jpg')).convert('RGB').rotate(90, expand=True)
    a = np.asarray(d).astype(np.float32)
    mean = a.mean((0, 1)); t = np.array(target, np.float32)
    a = (a / mean) ** k * t                                   # tonu hedefe çek, damar kontrastını biraz aç
    Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(os.path.join(OUT, f'{name}-diff.webp'), quality=90, method=6)

    n = np.asarray(Image.open(os.path.join(SRC, f'{src}_nor_gl_2k.jpg')).convert('RGB').rotate(90, expand=True)).astype(np.float32)
    r, g = n[..., 0].copy(), n[..., 1].copy()
    n[..., 0] = 255 - g; n[..., 1] = r                        # 90° saat yönünün tersine: (x, y) -> (-y, x)
    Image.fromarray(n.astype('uint8')).save(os.path.join(OUT, f'{name}-nor.webp'), quality=92, method=6)

    ro = Image.open(os.path.join(SRC, f'{src}_Rough_2k.jpg')).convert('RGB').rotate(90, expand=True)
    ro.save(os.path.join(OUT, f'{name}-rough.webp'), quality=60, method=6)
    print(name, 'renk', np.clip(a, 0, 255).mean((0, 1)).round(0), 'kontrast', a.mean(2).std().round(1), 'pürüz ort', (np.asarray(ro)[..., 1].mean() / 255).round(2))
