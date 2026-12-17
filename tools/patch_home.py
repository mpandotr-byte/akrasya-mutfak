# -*- coding: utf-8 -*-
"""Ana sayfaya SEO/AI eklerini uygular (tekrar çalıştırılabilir)."""
import html
import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import site_content as C  # noqa: E402
import build_site as B  # noqa: E402

ROOT = B.ROOT
O = C.ORIGIN
p = os.path.join(ROOT, 'index.html')
s = io.open(p, encoding='utf-8').read()


def once(old, new, cnt=1):
    global s
    if new in s:
        return
    assert s.count(old) == cnt, (old[:80], s.count(old))
    s = s.replace(old, new)


# ---- head
once('<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">',
     '<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">\n  <link rel="icon" href="/favicon.ico" sizes="48x48">\n  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">\n  <link rel="alternate" type="text/markdown" href="https://akrasyamutfak.com/index.md" title="Markdown">')
once('<meta property="og:title" content="Akrasya Mutfak · Mutfaktaki sanat">',
     '<meta property="og:title" content="Akrasya Mutfak · Ölçüye özel mutfak dolabı · Foça / İzmir">')
once('<meta property="og:description" content="Ölçüye özel mutfak dolabı, vestiyer ve gardırop. Foça / İzmir.">',
     '<meta property="og:description" content="Ölçüye özel mutfak dolabı, vestiyer ve gardırop. Ücretsiz online mutfak tasarım aracı ve fiyat teklifi. Foça / İzmir.">')
once('Toplu konut projelerine seri üretim. Ücretsiz fiyat teklifi alın.">',
     'Ücretsiz online mutfak tasarım aracı ve fiyat teklifi. Toplu konut projelerine seri üretim.">')

# ---- JSON-LD (@graph)
faqs = re.findall(r'<details class="reveal"><summary>(.*?)</summary><p>(.*?)</p></details>', s)
faqs = [(html.unescape(re.sub('<[^>]+>', '', q)), html.unescape(re.sub('<[^>]+>', '', a))) for q, a in faqs]
assert len(faqs) >= 6, faqs
graph = [B.BUSINESS,
         {'@type': 'WebSite', '@id': f'{O}/#site', 'url': f'{O}/', 'name': 'Akrasya Mutfak', 'inLanguage': 'tr-TR', 'publisher': {'@id': B.BIZ_ID}},
         {'@type': 'WebPage', '@id': f'{O}/#sayfa', 'url': f'{O}/', 'name': 'Akrasya Mutfak · Ölçüye Özel Mutfak Dolabı, Vestiyer & Gardırop · Foça / İzmir',
          'inLanguage': 'tr-TR', 'isPartOf': {'@id': f'{O}/#site'}, 'about': {'@id': B.BIZ_ID}, 'dateModified': C.UPDATED,
          'hasPart': {'@id': f'{O}/#tasarim-araci'}},
         {'@type': 'WebApplication', '@id': f'{O}/#tasarim-araci', 'name': 'Akrasya Mutfak online mutfak tasarım aracı', 'url': f'{O}/#tasarla',
          'applicationCategory': 'DesignApplication', 'operatingSystem': 'Web tarayıcısı', 'inLanguage': 'tr-TR', 'isAccessibleForFree': True,
          'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TRY'}, 'provider': {'@id': B.BIZ_ID},
          'description': 'Kullanıcının kendi duvar ölçüleriyle mutfağını tasarladığı ücretsiz, üyeliksiz araç: yerleşim, kapak, tezgah, kulp, beyaz eşya ve zemin seçimi; gerçekçi 3B görünüm, ölçekli plan, toplam dolap uzunluğu, tezgah alanı ve modül sayısı. Türkiye\'nin her ilinden kullanılabilir.', 'alternateName': 'Kendi mutfağını tasarla',
          'subjectOf': {'@type': 'WebPage', 'url': f'{O}/mutfak-tasarim-araci/'}},
         {'@type': 'OfferCatalog', '@id': f'{O}/#hizmetler', 'name': 'Akrasya Mutfak hizmetleri', 'itemListElement': [
             {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': pg['service'], 'url': B.url(pg['slug']), 'provider': {'@id': B.BIZ_ID}}}
             for pg in C.PAGES if pg['kind'] == 'Service' and pg['topic'] == 'hizmetler']},
         {'@type': 'FAQPage', '@id': f'{O}/#sss', 'mainEntity': [
             {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faqs]}]
ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, indent=1)
s = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">\n' + ld.replace('\\', '\\\\') + '\n  </script>', s, count=1, flags=re.S)

# ---- menüler
once('    <a href="#sss">SSS</a>\n    <a href="#iletisim">İletişim</a>\n  </nav>\n  <div class="nav__right">',
     '    <a href="/rehber/">Rehber</a>\n    <a href="#sss">SSS</a>\n    <a href="#iletisim">İletişim</a>\n  </nav>\n  <div class="nav__right">')
once('    <a href="#sss">SSS</a>\n    <a href="#iletisim">İletişim</a>\n  </nav>\n  <p class="mmenu__foot">',
     '    <a href="#sss">SSS</a>\n    <a href="/rehber/">Rehber</a>\n    <a href="#iletisim">İletişim</a>\n  </nav>\n  <p class="mmenu__foot">')
once('<a class="nav__phone js-phone-link" href="#iletisim"><span class="dot"></span><span class="js-phone-text">Foça · İzmir</span></a>',
     f'<a class="nav__phone js-phone-link" href="tel:{C.PHONE_E164}"><span class="dot"></span><span class="js-phone-text">{C.PHONE_DISPLAY}</span></a>')

# ---- hizmet sayfası bağlantıları
links = ' · '.join(f'<a href="/{sl}/">{t}</a>' for sl, t in [
    ('mutfak-dolabi', 'Mutfak dolabı'), ('vestiyer', 'Vestiyer'), ('gardirop', 'Gardırop'), ('banyo-dolabi', 'Banyo dolabı'),
    ('tv-unitesi', 'TV ünitesi'), ('toplu-konut-mutfak-dolabi', 'Toplu konut projeleri')])
once('      <button class="cf__btn" data-dir="1" aria-label="Sonraki">→</button>\n    </div>\n  </div>\n</section>',
     f'      <button class="cf__btn" data-dir="1" aria-label="Sonraki">→</button>\n    </div>\n    <p class="svc-links">Ayrıntılı bilgi: {links}</p>\n  </div>\n</section>')

# ---- tasarım aracı: paylaş düğmesi + açıklama bağlantısı
once('<button type="button" class="btn btn--ghost" id="cfgShuffle">Bana fikir ver ↻</button>',
     '<button type="button" class="btn btn--ghost" id="cfgShuffle">Bana fikir ver ↻</button>\n          <button type="button" class="btn btn--ghost" id="cfgShare" aria-live="polite">Bağlantıyı kopyala</button>')
once('kesin ölçü ücretsiz keşifte yerinde alınır.</p>',
     'kesin ölçü ücretsiz keşifte yerinde alınır. <a href="/mutfak-tasarim-araci/">Araç nasıl hesaplıyor?</a></p>')

# ---- SSS: tüm sorular
once('      <p class="sub dark reveal">Burada bulamadığınızı sorun; hemen yanıtlayalım.</p>',
     '      <p class="sub dark reveal">Burada bulamadığınızı sorun; hemen yanıtlayalım.</p>\n      <p class="sub dark reveal"><a href="/sss/">Tüm sorular</a> · <a href="/rehber/">Mutfak rehberi</a></p>')

# ---- alt bilgi: sabit telefon + sayfa bağlantıları
once('<p class="js-phone-row" hidden><a class="js-phone-link"><span class="js-phone-text"></span></a></p>',
     f'<p class="js-phone-row"><a class="js-phone-link" href="tel:{C.PHONE_E164}"><span class="js-phone-text">{C.PHONE_DISPLAY}</span></a></p>\n        <p><a href="{C.WA}" target="_blank" rel="noopener">WhatsApp ↗</a></p>')
once('''        <h4>Menü</h4>
        <p><a href="#hizmetler">Hizmetler</a> · <a href="#malzemeler">Malzemeler</a> · <a href="#surec">Süreç</a></p>
        <p><a href="#referanslar">Referanslar</a> · <a href="#teklif">Teklif</a> · <a href="#sss">SSS</a></p>''',
     '''        <h4>Sayfalar</h4>
        <p><a href="/mutfak-dolabi/">Mutfak dolabı</a> · <a href="/vestiyer/">Vestiyer</a> · <a href="/gardirop/">Gardırop</a></p>
        <p><a href="/banyo-dolabi/">Banyo dolabı</a> · <a href="/tv-unitesi/">TV ünitesi</a> · <a href="/toplu-konut-mutfak-dolabi/">Projeler</a></p>
        <p><a href="/mutfak-tasarim-araci/">Tasarım aracı</a> · <a href="/rehber/">Rehber</a> · <a href="/sss/">SSS</a></p>
        <p><a href="/hakkimizda/">Hakkımızda</a> · <a href="/iletisim/">İletişim</a></p>''')
once('        <p><a href="/hakkimizda/">Hakkımızda</a> · <a href="/iletisim/">İletişim</a></p>\n',
     '        <p><a href="/hakkimizda/">Hakkımızda</a> · <a href="/iletisim/">İletişim</a></p>\n        <p><a href="/izmir-mutfak-dolabi/">İzmir</a> · <a href="/foca-mutfak-dolabi/">Foça</a> · <a href="/menemen-mutfak-dolabi/">Menemen</a> · <a href="/aliaga-mutfak-dolabi/">Aliağa</a> · <a href="/turkiye-mutfak-dolabi/">81 il</a></p>\n')

io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('ok, faq', len(faqs))
