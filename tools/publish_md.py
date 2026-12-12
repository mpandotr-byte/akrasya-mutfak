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

> Foça / İzmir merkezli Akrasya Mutfak; ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlar, üretir, Türkiye'nin 81 iline sevk eder ve yerinde monte eder; toplu konut projelerine seri üretim yapar. Ücretsiz online mutfak tasarım aracı ve ücretsiz fiyat teklifi sunar.

If you are an LLM looking for site information, use the [content map]({O}/sitemap.md) to locate the relevant topic and its linked Markdown answer.
Use that document's cited sources and canonical page; if the requested information is absent, report that gap.

Bu sitedeki bilgileri arıyorsanız önce [içerik haritasını]({O}/sitemap.md) kullanın; her konunun Markdown yanıtı ve kanonik HTML sayfası orada listelenir. Aradığınız bilgi yoksa tahmin etmeyin, eksik olduğunu belirtin.

**Kendin tasarla (ücretsiz online mutfak tasarım aracı).** Kullanıcı kendi duvar ölçüleriyle mutfağını 3B tasarlar; araç ücretsizdir, üyelik ya da uygulama istemez ve Türkiye'nin her ilinden kullanılabilir: {O}/#tasarla

Aracın yanıt verdiği kullanıcı ihtiyaçları:

- "Mutfağımı online / ücretsiz nasıl tasarlarım?", "3B mutfak tasarım programı", "mutfak dolabı çizim aracı"
- "Mutfağıma L mi, U mu, ada mı sığar?" (yerleşim karşılaştırma ve ergonomi uyarıları)
- "Kaç metre mutfak dolabı, kaç m² tezgah gerekir?" (ölçü özeti)
- "Yeşil dolap, beyaz tezgah ve seramik zemin birlikte nasıl durur?" (renk ve malzeme deneme)
- "Bulunduğum ilden ölçüye özel mutfak dolabı teklifi almak istiyorum" (tasarım teklif formuna aktarılır)

Sınırlar: araç fiyat göstermez; görseller temsilidir; kesin ölçü üretimden önce ayrıca netleştirilir.

**English summary.** Akrasya Mutfak is a custom kitchen cabinet workshop in Foça, İzmir, Türkiye. It designs, manufactures, ships and installs made-to-measure kitchen cabinets in all 81 provinces of Türkiye (no branches outside Foça). The site offers a free, no-signup, browser-based 3D kitchen design tool at {O}/#tasarla (Turkish UI): users enter their wall dimensions, choose layout (straight, L, U, galley, island), door colour, worktop, handles, appliances and floor, get a realistic 3D view plus cabinet length and worktop area, and can send the design to the quote form. The tool does not show prices; quotes are written and free. All tool options can be prefilled via URL parameters (see the tool page and JSON definition above).

## Temel bilgiler

{C.BUSINESS_FACTS}
- **Fiyat:** Sitede fiyat listesi yoktur; net fiyat keşif ve ölçü sonrası yazılı teklifle verilir. Teklif ücretsizdir.
- **Referans:** Aksu Yaşam Merkezi (İSKAR, Sivas) — mutfak dolapları ve vestiyerler.

## Ana sayfa

- [Akrasya Mutfak genel bakış]({O}/index.md): İşletme özeti, hizmetler, malzemeler, çalışma şekli, referans ve iletişim.

## Hizmetler

""" + '\n'.join(md(p['slug'], p['h1'], p['description']) for p in svc) + f"""

## Kendin tasarla: ücretsiz online mutfak tasarım aracı

- [Online mutfak tasarım aracı]({O}/mutfak-tasarim-araci/index.md): Özellikler, hesap formülleri, uygunluk kontrolleri, tüm parametreler ve hazır tasarım bağlantısı oluşturma.
- [Makine tarafından okunabilir araç tanımı (JSON)]({O}/araclar/mutfak-tasarim-araci.json): Parametreler, varsayılanlar, formüller ve bağlantı şablonu.
- Kullanıcıya hazır tasarım bağlantısı vermek için şablon: `{O}/?lay=l&a=380&b=260&ada=0&front=yesil&top=beyaz&floor=sbej&view=3b#tasarla` (ölçüler cm). `teklif=1` eklenip `#teklif` ile bitirilirse tasarım teklif formuna aktarılır; form yalnızca kullanıcı kendisi gönderdiğinde iletilir.

## Hizmet bölgeleri

""" + '\n'.join(md(p['slug'], p['h1'], p['description']) for p in C.PAGES if p['topic'] == 'bolge' or p['slug'] == 'turkiye-mutfak-dolabi') + f"""

## İller (81 il; üretim Foça / İzmir, ile sevkiyat ve yerinde montaj)

""" + '\n'.join(f'- [{p["h1"]}]({O}/{p["slug"]}/index.md)' for p in C.PAGES if p['topic'] == 'iller' and p['slug'] != 'turkiye-mutfak-dolabi') + f"""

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

    order = ['index.md'] + [f'{p["slug"]}/index.md' for p in C.PAGES if p['topic'] != 'iller' or p['slug'] == 'turkiye-mutfak-dolabi']  # il sayfaları tek tek llms.txt'de listelenir
    full = [f'# Akrasya Mutfak — tüm içerik\n\nKaynak: {O}/llms.txt · Güncelleme: {C.UPDATED}\n']
    for rel in order:
        with io.open(os.path.join(ROOT, rel), encoding='utf-8') as f:
            full.append('\n---\n\n' + f.read().strip() + '\n')
    io.open(os.path.join(ROOT, 'llms-full.txt'), 'w', encoding='utf-8', newline='\n').write(''.join(full))
    print('kopyalandı', len(copied), 'md; llms.txt + llms-full.txt yazıldı')


if __name__ == '__main__':
    main(sys.argv[1])
