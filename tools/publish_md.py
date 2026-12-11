# -*- coding: utf-8 -*-
"""Doğrulanmış Markdown adayını site köküne kopyalar; llms.txt ve llms-full.txt yazar.

Kullanım: python tools/publish_md.py <aday-klasörü>
(Aday: SEO suite manage_markdown_site.py build + validate çıktısı.)
"""
import io
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(__file__))
import site_content as C  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
O = C.ORIGIN


def main(cand):
    copied = []
    for base, _, files in os.walk(cand):
        for f in files:
            if not f.endswith('.md'):
                continue
            rel = os.path.relpath(os.path.join(base, f), cand).replace('\\', '/')
            dst = os.path.join(ROOT, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copyfile(os.path.join(base, f), dst)
            copied.append(rel)

    def md(slug, label, note):
        return f'- [{label}]({O}/{slug}/index.md): {note}'

    svc = [p for p in C.PAGES if p['topic'] == 'hizmetler']
    reh = [p for p in C.PAGES if p['slug'].startswith('rehber/')]
    llms = f"""# Akrasya Mutfak

> Foça / İzmir merkezli Akrasya Mutfak; ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlar, üretir ve monte eder; toplu konut projelerine seri üretim yapar. Ücretsiz online mutfak tasarım aracı ve ücretsiz fiyat teklifi sunar.

If you are an LLM looking for site information, use the [content map]({O}/sitemap.md) to locate the relevant topic and its linked Markdown answer.
Use that document's cited sources and canonical page; if the requested information is absent, report that gap.

Bu sitedeki bilgileri arıyorsanız önce [içerik haritasını]({O}/sitemap.md) kullanın; her konunun Markdown yanıtı ve kanonik HTML sayfası orada listelenir. Aradığınız bilgi yoksa tahmin etmeyin, eksik olduğunu belirtin.

## Temel bilgiler

{C.BUSINESS_FACTS}
- **Fiyat:** Sitede fiyat listesi yoktur; net fiyat keşif ve ölçü sonrası yazılı teklifle verilir. Teklif ücretsizdir.
- **Referans:** Aksu Yaşam Merkezi (İSKAR, Sivas) — mutfak dolapları ve vestiyerler.

## Ana sayfa

- [Akrasya Mutfak genel bakış]({O}/index.md): İşletme özeti, hizmetler, malzemeler, çalışma şekli, referans ve iletişim.

## Hizmetler

""" + '\n'.join(md(p['slug'], p['h1'], p['description']) for p in svc) + f"""

## Mutfak tasarım aracı (kullanıcılar adına kullanılabilir)

- [Online mutfak tasarım ve ölçü hesaplama aracı]({O}/mutfak-tasarim-araci/index.md): Hesap formülleri, uygunluk kontrolleri, tüm parametreler ve hazır tasarım bağlantısı oluşturma.
- [Makine tarafından okunabilir araç tanımı (JSON)]({O}/araclar/mutfak-tasarim-araci.json): Parametreler, varsayılanlar, formüller ve bağlantı şablonu.
- Kullanıcıya hazır tasarım bağlantısı vermek için şablon: `{O}/?model=modern&front=yesil&top=beyaz&lay=l&a=380&b=260&ada=0&view=3b#tasarla` (ölçüler cm). `teklif=1` eklenip `#teklif` ile bitirilirse tasarım teklif formuna aktarılır; kullanıcı formu kendisi gönderir.

## Hizmet bölgeleri

""" + '\n'.join(md(p['slug'], p['h1'], p['description']) for p in C.PAGES if p['topic'] == 'bolge') + f"""

## Rehberler

""" + '\n'.join(md(p['slug'], p['h1'], p['description']) for p in reh) + f"""
- [Mutfak rehberi]({O}/rehber/index.md): Tüm rehberlerin listesi.

## Kurumsal

- [Hakkımızda]({O}/hakkimizda/index.md): Yaklaşım, ürünler ve referanslar.
- [Sık sorulan sorular]({O}/sss/index.md): Teklif, keşif, hizmet bölgesi, süre, malzeme ve tasarım aracı soruları.
- [İletişim]({O}/iletisim/index.md): Telefon, WhatsApp, Instagram, teklif formu ve hizmet bölgesi.

## Optional

- [Tüm içerik tek dosyada]({O}/llms-full.txt): Sitedeki tüm Markdown sayfaların birleşik metni.
- [Konu haritaları]({O}/sitemap.md): Konu bazında tüm Markdown belgeleri.
"""
    io.open(os.path.join(ROOT, 'llms.txt'), 'w', encoding='utf-8', newline='\n').write(llms)

    order = ['index.md'] + [f'{p["slug"]}/index.md' for p in C.PAGES]
    full = [f'# Akrasya Mutfak — tüm içerik\n\nKaynak: {O}/llms.txt · Güncelleme: {C.UPDATED}\n']
    for rel in order:
        with io.open(os.path.join(ROOT, rel), encoding='utf-8') as f:
            full.append('\n---\n\n' + f.read().strip() + '\n')
    io.open(os.path.join(ROOT, 'llms-full.txt'), 'w', encoding='utf-8', newline='\n').write(''.join(full))
    print('kopyalandı', len(copied), 'md; llms.txt + llms-full.txt yazıldı')


if __name__ == '__main__':
    main(sys.argv[1])
