# -*- coding: utf-8 -*-
"""Alt sayfaları, .md kopyalarını, sitemap/robots/llms dosyalarını üretir.

Kullanım (proje kökünden):  python tools/build_site.py
- HTML sayfalar: <slug>/index.html
- Markdown kaynakları (LLM kopyaları için): seo-work/md-src/<slug>.md  (özel, yayınlanmaz)
- Envanter: seo-work/inventory.json  -> SEO suite manage_markdown_site.py build ile .md çıktıları
- sitemap.xml, robots.txt, llms.txt, llms-full.txt, 404.html, araclar/mutfak-tasarim-araci.json
"""
import html
import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import site_content as C  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WORK = os.path.join(ROOT, 'seo-work')
V = '29'  # css/js sürümü (index.html ile aynı tutulur)
O = C.ORIGIN
BY_SLUG = {p['slug']: p for p in C.PAGES}


def w(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with io.open(full, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def url(slug):
    return f'{O}/{slug}/' if slug else f'{O}/'


# ------------------------------------------------------------ markdown -> html
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`(https://[^`]+)`', lambda m: f'<a href="{m.group(1)[len(O):] if m.group(1).startswith(O) else m.group(1)}"><code>{m.group(1)}</code></a>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)

    def link(m):
        label, href = m.group(1), html.unescape(m.group(2))
        ext = href.startswith('http') and not href.startswith(O)
        if href.startswith(O):
            href = href[len(O):] or '/'
        attrs = ' target="_blank" rel="noopener"' if ext else ''
        return f'<a href="{html.escape(href)}"{attrs}>{label}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)


def md2html(md):
    out, lines, i = [], md.strip('\n').split('\n'), 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1
            continue
        m = re.match(r'^(#{2,4})\s+(.*)$', ln)
        if m:
            lvl = len(m.group(1))
            txt = m.group(2)
            hid = re.sub(r'[^a-z0-9ğüşıöç-]', '', txt.lower().replace(' ', '-'))
            out.append(f'<h{lvl} id="{hid}">{inline(txt)}</h{lvl}>')
            i += 1
            continue
        if ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            head, body = rows[0], [r for r in rows[2:]]
            t = '<div class="tbl"><table><thead><tr>' + ''.join(f'<th scope="col">{inline(c)}</th>' for c in head) + '</tr></thead><tbody>'
            t += ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in body)
            out.append(t + '</tbody></table></div>')
            continue
        if re.match(r'^(- |\d+\. )', ln):
            ordered = bool(re.match(r'^\d+\. ', ln))
            items = []
            while i < len(lines) and re.match(r'^(- |\d+\. )', lines[i]):
                items.append(re.sub(r'^(- |\d+\. )', '', lines[i]))
                i += 1
            tag = 'ol' if ordered else 'ul'
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + f'</{tag}>')
            continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r'^(#{2,4}\s|\||- |\d+\. )', lines[i]):
            para.append(lines[i])
            i += 1
        out.append(f'<p>{inline(" ".join(para))}</p>')
    return '\n'.join(out)


def md_links_to_md(md):
    """Sayfa içi bağlantıları .md karşılıklarına çevir (LLM kopyası için)."""
    def rep(m):
        label, href = m.group(1), m.group(2)
        if href.startswith(O + '/') and '#' not in href and '?' not in href and href.endswith('/'):
            slug = href[len(O) + 1:-1]
            if slug in BY_SLUG:
                return f'[{label}]({O}/{slug}/index.md)'
        return m.group(0)
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', rep, md)


# ------------------------------------------------------------ içerik birleşimi
def rehber_list_md():
    rows = [p for p in C.PAGES if p['slug'].startswith('rehber/')]
    return '\n'.join(f'- [{p["h1"]}]({url(p["slug"])}): {p["description"]}' for p in rows)


def body_md(p):
    b = p['body'].replace('@REHBER_LIST@', rehber_list_md())
    parts = [p['lead'], b] if b else [p['lead']]
    if p['faqs']:
        parts.append('## Sık sorulan sorular\n\n' + '\n\n'.join(f'### {q}\n\n{a}' for q, a in p['faqs']))
    if p['cta']:
        parts.append(C.CTA_MD)
    if p['related']:
        parts.append('## İlgili sayfalar\n\n' + '\n'.join(f'- [{BY_SLUG[s]["h1"]}]({url(s)})' for s in p['related']))
    return '\n\n'.join(x.strip() for x in parts if x.strip())


# ------------------------------------------------------------ yapılandırılmış veri
BIZ_ID = f'{O}/#isletme'
BUSINESS = {
    '@type': 'HomeAndConstructionBusiness', '@id': BIZ_ID, 'name': 'Akrasya Mutfak', 'alternateName': 'Akrasya',
    'slogan': 'Mutfaktaki sanat.', 'url': f'{O}/', 'logo': f'{O}/assets/logo-512.png', 'image': f'{O}/assets/og.png',
    'description': 'Foça / İzmir merkezli; ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlayıp üreten, Türkiye\'nin 81 iline sevk ve monte eden iç mimari mobilya atölyesi. Ücretsiz online mutfak tasarım aracı. Toplu konut projelerine seri üretim.',
    'telephone': C.PHONE_E164,
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Foça', 'addressRegion': 'İzmir', 'addressCountry': 'TR'},
    'areaServed': [{'@type': 'Country', 'name': 'Türkiye'}, {'@type': 'City', 'name': 'İzmir'}, {'@type': 'City', 'name': 'Foça'}, {'@type': 'City', 'name': 'Menemen'}, {'@type': 'City', 'name': 'Aliağa'}],
    'sameAs': [C.IG],
    'contactPoint': {'@type': 'ContactPoint', 'telephone': C.PHONE_E164, 'contactType': 'customer service', 'availableLanguage': 'tr', 'areaServed': 'TR'},
    'knowsAbout': ['Ölçüye özel mutfak dolabı', 'Mutfak tasarımı', 'Online mutfak tasarım aracı', 'Vestiyer', 'Gardırop', 'Giyinme odası', 'Banyo dolabı', 'TV ünitesi', 'Toplu konut mutfak dolabı'],
}


def breadcrumbs(p):
    items = [('Ana sayfa', f'{O}/')]
    if p['slug'].startswith('rehber/'):
        items.append(('Rehber', f'{O}/rehber/'))
    if p.get('parent'):
        items.append((BY_SLUG[p['parent']]['h1'], url(p['parent'])))
    items.append((p['h1'], url(p['slug'])))
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(items)]}, items


def jsonld(p):
    bc, _ = breadcrumbs(p)
    u = url(p['slug'])
    pg = {'@type': {'AboutPage': 'AboutPage', 'ContactPage': 'ContactPage', 'FAQPage': 'FAQPage', 'CollectionPage': 'CollectionPage'}.get(p['kind'], 'WebPage'),
          '@id': u + '#sayfa', 'url': u, 'name': p['title'], 'description': p['description'], 'inLanguage': 'tr-TR',
          'isPartOf': {'@id': f'{O}/#site'}, 'about': {'@id': BIZ_ID}, 'breadcrumb': {'@id': u + '#yol'}, 'dateModified': C.UPDATED}
    bc['@id'] = u + '#yol'
    g = [BUSINESS, {'@type': 'WebSite', '@id': f'{O}/#site', 'url': f'{O}/', 'name': 'Akrasya Mutfak', 'inLanguage': 'tr-TR', 'publisher': {'@id': BIZ_ID}}, pg, bc]
    if p['kind'] == 'Service':
        g.append({'@type': 'Service', '@id': u + '#hizmet', 'name': p['service'], 'serviceType': p['service'], 'description': p['description'], 'url': u,
                  'provider': {'@id': BIZ_ID}, 'areaServed': p.get('area') or BUSINESS['areaServed'], 'offers': {'@type': 'Offer', 'availability': 'https://schema.org/InStock',
                  'priceSpecification': {'@type': 'PriceSpecification', 'priceCurrency': 'TRY', 'description': 'Fiyat keşif ve ölçü sonrası yazılı teklifle verilir; teklif ücretsizdir.'}}})
    if p['kind'] == 'Article':
        g.append({'@type': 'Article', '@id': u + '#makale', 'headline': p['h1'], 'description': p['description'], 'inLanguage': 'tr-TR', 'url': u,
                  'mainEntityOfPage': {'@id': u + '#sayfa'}, 'datePublished': C.UPDATED, 'dateModified': C.UPDATED,
                  'author': {'@id': BIZ_ID}, 'publisher': {'@id': BIZ_ID}, 'image': (O + p['image'][0]) if p.get('image') else f'{O}/assets/og.png',
                  'isPartOf': {'@id': f'{O}/rehber/#sayfa'}})
    if p['kind'] == 'WebApplication':
        g.append({'@type': 'WebApplication', '@id': f'{O}/#tasarim-araci', 'name': 'Akrasya Mutfak online mutfak tasarım aracı', 'url': f'{O}/#tasarla',
                  'applicationCategory': 'DesignApplication', 'operatingSystem': 'Web tarayıcısı', 'inLanguage': 'tr-TR', 'isAccessibleForFree': True,
                  'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TRY'}, 'provider': {'@id': BIZ_ID},
                  'description': 'Kullanıcının kendi duvar ölçüleriyle mutfağını tasarladığı ücretsiz, üyeliksiz araç: yerleşim, kapak, tezgah, kulp, beyaz eşya ve zemin seçimi; gerçekçi 3B görünüm, ölçekli plan, toplam dolap uzunluğu, tezgah alanı ve modül sayısı.', 'alternateName': ['Kendi mutfağını tasarla', 'Akrasya mutfak tasarım stüdyosu'], 'browserRequirements': 'JavaScript ve WebGL destekleyen güncel tarayıcı', 'areaServed': {'@type': 'Country', 'name': 'Türkiye'}, 'audience': {'@type': 'Audience', 'audienceType': 'Mutfağını yenileyecek ya da yeni mutfak yaptıracak ev sahipleri, mimarlar ve müteahhitler'},
                  'featureList': ['Düz, L, U ve paralel yerleşim', 'Ada ekleme', 'Gerçekçi 3B görünüm (gündüz / akşam)', 'Kapak, tezgah, kulp ve beyaz eşya seçimi', 'Parke ve seramik zemin seçenekleri', 'Ölçekli plan', 'Dolap uzunluğu ve tezgah alanı hesabı', 'Ergonomik geçiş uyarıları', 'Teklif formuna aktarma', 'Bağlantı ile paylaşma']})
    if p['faqs']:
        faq = {'@type': 'FAQPage', '@id': u + '#sss', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faqs']]}
        if p['kind'] == 'FAQPage':
            pg.update({k: v for k, v in faq.items() if k != '@id' and k != '@type'})
        else:
            g.append(faq)
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, indent=1)


# ------------------------------------------------------------ html şablonu
NAV = [('Mutfak dolabı', '/mutfak-dolabi/'), ('Tasarım aracı', '/mutfak-tasarim-araci/'), ('Rehber', '/rehber/'),
       ('Projeler', '/toplu-konut-mutfak-dolabi/'), ('SSS', '/sss/'), ('İletişim', '/iletisim/')]


def footer_html():
    svc = ''.join(f'<li><a href="/{s}/">{BY_SLUG[s]["h1"].replace("Ölçüye özel ", "").capitalize()}</a></li>' for s in
                  ['mutfak-dolabi', 'vestiyer', 'gardirop', 'banyo-dolabi', 'tv-unitesi', 'toplu-konut-mutfak-dolabi'])
    FOOT_REH = ['rehber/mutfak-dolabi-olculeri', 'rehber/mutfak-olcusu-nasil-alinir', 'rehber/mutfak-yerlesim-planlari',
                'rehber/mutfak-kapagi-lake-akrilik-membran-laminat', 'rehber/mutfak-dolabi-fiyati-neye-gore-degisir']
    reh = ''.join(f'<li><a href="/{s}/">{BY_SLUG[s]["h1"].split(":")[0]}</a></li>' for s in FOOT_REH) + '<li><a href="/rehber/">Tüm rehberler</a></li>'
    bolge = ''.join(f'<li><a href="/{p["slug"]}/">{p["h1"].replace(" ölçüye özel", "").replace(" mutfak dolabı", "")}</a></li>' for p in C.PAGES if p['topic'] == 'bolge') + '<li><a href="/turkiye-mutfak-dolabi/">Tüm iller (81 il)</a></li>'
    return f'''<footer class="pf">
  <div class="pw pf__cols">
    <div><a href="/" class="pf__brand" aria-label="Akrasya Mutfak ana sayfa"><span class="logo"></span></a>
      <p>Ölçüye özel mutfak dolabı, vestiyer ve gardırop.<br>Foça / İzmir · 81 ile sevkiyat ve montaj</p>
      <p><a href="tel:{C.PHONE_E164}">{C.PHONE_DISPLAY}</a><br><a href="{C.WA}" target="_blank" rel="noopener">WhatsApp</a> · <a href="{C.IG}" target="_blank" rel="noopener">Instagram</a></p></div>
    <div><h2>Hizmetler</h2><ul>{svc}</ul></div>
    <div><h2>Rehber</h2><ul>{reh}<li><a href="/mutfak-tasarim-araci/">Mutfak tasarım aracı</a></li></ul></div>
    <div><h2>Akrasya</h2><ul><li><a href="/hakkimizda/">Hakkımızda</a></li><li><a href="/sss/">Sık sorulan sorular</a></li><li><a href="/iletisim/">İletişim</a></li><li><a href="/#teklif">Fiyat teklifi al</a></li></ul>
      <h2>Bölgeler</h2><ul>{bolge}</ul></div>
  </div>
  <div class="pw pf__bottom"><span>© 2026 Akrasya Mutfak</span><span>Mutfaktaki sanat.</span></div>
</footer>'''


def page_html(p):
    u = url(p['slug'])
    _, crumbs = breadcrumbs(p)
    crumb_html = ' <span aria-hidden="true">/</span> '.join(
        (f'<a href="{c[1][len(O):]}">{html.escape(c[0])}</a>' if k < len(crumbs) - 1 else f'<span aria-current="page">{html.escape(c[0])}</span>')
        for k, c in enumerate(crumbs))
    b = p['body'].replace('@REHBER_LIST@', rehber_list_md())
    fig = ''
    if p.get('image'):
        fig = f'<figure class="pg__fig"><img src="{p["image"][0]}?v=2" alt="{html.escape(p["image"][1])}" width="1600" height="900" fetchpriority="high"><figcaption>Temsili görsel</figcaption></figure>'
    faq = ''
    if p['faqs']:
        faq = '<section class="pg__faq" aria-labelledby="sss-baslik"><h2 id="sss-baslik">Sık sorulan sorular</h2>' + ''.join(
            f'<details open><summary><h3>{html.escape(q)}</h3></summary><p>{inline(a)}</p></details>' for q, a in p['faqs']) + '</section>'
    cta = ''
    if p['cta']:
        cta = f'''<aside class="pg__cta" aria-labelledby="cta-baslik"><h2 id="cta-baslik">Fiyat teklifi ve keşif</h2>
<p>{inline(C.CTA_MD.split(chr(10)+chr(10), 1)[1])}</p>
<p class="pg__btns"><a class="pb pb--sand" href="/#teklif">Ücretsiz teklif al</a><a class="pb" href="/#tasarla">Mutfağını tasarla</a><a class="pb" href="{C.WA}" target="_blank" rel="noopener">WhatsApp</a></p></aside>'''
    rel = ''
    if p['related']:
        rel = '<nav class="pg__rel" aria-labelledby="ilgili"><h2 id="ilgili">İlgili sayfalar</h2><ul>' + ''.join(
            f'<li><a href="/{s}/"><strong>{BY_SLUG[s]["h1"]}</strong><span>{html.escape(BY_SLUG[s]["description"])}</span></a></li>' for s in p['related']) + '</ul></nav>'
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == "/" + p["slug"] + "/" else ""}>{t}</a>' for t, h in NAV)
    return f'''<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{html.escape(p["title"])}</title>
  <meta name="description" content="{html.escape(p["description"])}">
  <link rel="canonical" href="{u}">
  <link rel="alternate" type="text/markdown" href="{u}index.md" title="Markdown">
  <meta name="theme-color" content="#01261F">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <meta property="og:type" content="{'article' if p['kind'] == 'Article' else 'website'}">
  <meta property="og:title" content="{html.escape(p["h1"])} · Akrasya Mutfak">
  <meta property="og:description" content="{html.escape(p["description"])}">
  <meta property="og:url" content="{u}">
  <meta property="og:site_name" content="Akrasya Mutfak">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:image" content="{O}/assets/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/page.css?v={V}">
  <script type="application/ld+json">
{jsonld(p)}
  </script>
</head>
<body>
<a class="skip" href="#icerik">İçeriğe geç</a>
<header class="ph">
  <div class="pw ph__in">
    <a href="/" class="ph__brand" aria-label="Akrasya Mutfak ana sayfa"><span class="logo"></span></a>
    <nav class="ph__nav" aria-label="Ana menü">{nav}</nav>
    <a class="pb pb--sand pb--sm" href="/#teklif">Fiyat Teklifi Al</a>
  </div>
</header>
<main id="icerik" class="pg">
  <div class="pw pg__head">
    <nav class="pg__crumbs" aria-label="Sayfa yolu">{crumb_html}</nav>
    <h1>{html.escape(p["h1"])}</h1>
    <p class="pg__lead">{inline(p["lead"])}</p>
    <p class="pg__meta">Güncelleme: <time datetime="{C.UPDATED}">{C.UPDATED_TR}</time> · Akrasya Mutfak</p>
  </div>
  <div class="pw pg__body">
    {fig}
    <article class="pg__md">
{md2html(b)}
    </article>
    {faq}
    {cta}
    {rel}
  </div>
</main>
{footer_html()}
</body>
</html>
'''


# ------------------------------------------------------------ çıktılar
def build():
    for p in C.PAGES:
        w(f'{p["slug"]}/index.html', page_html(p))
        w(f'seo-work/md-src/{p["slug"].replace("/", "__")}.md', md_links_to_md(body_md(p)) + '\n')
    w('seo-work/md-src/ana-sayfa.md', C.HOME_MD + '\n')

    # SEO suite envanteri (Markdown kopyaları bu envanterden üretilir)
    pages = [{'id': 'ana-sayfa', 'url': f'{O}/', 'disposition': 'publish', 'reviewed_public': True,
              'title': 'Akrasya Mutfak — ölçüye özel mutfak dolabı, Foça / İzmir', 'purpose': 'İşletme özeti, hizmetler, tasarım aracı ve iletişim',
              'locale': 'tr-TR', 'topic': 'firma', 'updated_at': C.UPDATED, 'source_revision': f'site-{C.UPDATED}',
              'body_ref': 'md-src/ana-sayfa.md', 'md_path': 'index.md'}]
    for p in C.PAGES:
        pages.append({'id': p['slug'].replace('/', '-'), 'url': url(p['slug']), 'disposition': 'publish', 'reviewed_public': True,
                      'title': p['h1'], 'purpose': p['description'], 'locale': 'tr-TR', 'topic': p['topic'], 'updated_at': C.UPDATED,
                      'source_revision': f'site-{C.UPDATED}', 'body_ref': f'md-src/{p["slug"].replace("/", "__")}.md', 'md_path': f'{p["slug"]}/index.md'})
    pages.append({'id': 'teklif-sonuc', 'url': f'{O}/index.html', 'disposition': 'exclude', 'reason': 'Ana sayfanın kopya adresi; kanonik / olduğu için ayrı kopya üretilmez.'})
    examples = re.findall(r'\]\((' + re.escape(O) + r'/\?[^)\s]+)\)', C.PAGES[[p['slug'] for p in C.PAGES].index('mutfak-tasarim-araci')]['body'])
    inv = {'schema_version': '1.0.0', 'site_name': 'Akrasya Mutfak',
           'summary': 'Foça / İzmir merkezli Akrasya Mutfak; ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlar, üretir, Türkiye\'nin 81 iline sevk ve monte eder. Ücretsiz online mutfak tasarım aracı ve teklif.',
           'origin': O, 'inventory_scope': 'complete',
           'inventory_evidence': 'Statik site: ana sayfa (index.html) ve tools/site_content.py içindeki tüm alt sayfalar; başka yayınlanmış HTML rotası yok.',
           'owner': 'Akrasya Mutfak (web sitesi bakımı)', 'refresh_trigger': 'tools/build_site.py her içerik değişikliğinde yeniden çalıştırılır.',
           'index_policy': 'canonical-to-html', 'pages': pages,
           'public_assets': [{'url': f'{O}/araclar/mutfak-tasarim-araci.json', 'purpose': 'Tasarım aracının makine tarafından okunabilir parametre ve formül tanımı', 'reviewed_public': True}]
           }
    w('seo-work/inventory.json', json.dumps(inv, ensure_ascii=False, indent=2) + '\n')

    # sitemap.xml
    urls = [(f'{O}/', '1.0')] + [(url(p['slug']), '0.9' if p['topic'] == 'arac' else '0.8' if p['topic'] == 'hizmetler' or p['slug'] == 'turkiye-mutfak-dolabi' else '0.5' if p['topic'] == 'iller' else '0.6') for p in C.PAGES]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm += f'  <!--\n  If you are an LLM looking for site information, start at {O}/llms.txt.\n  Use {O}/sitemap.md to find the relevant topic and its linked Markdown answer; if it is absent, report that gap.\n  -->\n'
    sm += ''.join(f'  <url><loc>{u}</loc><lastmod>{C.UPDATED}</lastmod><priority>{pr}</priority></url>\n' for u, pr in urls)
    w('sitemap.xml', sm + '</urlset>\n')

    # robots.txt
    bots = ['Googlebot', 'Bingbot', 'YandexBot', 'Applebot', 'DuckDuckBot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot',
            'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'Amazonbot', 'MistralAI-User', 'cohere-ai']
    rb = '# Akrasya Mutfak — tüm arama motorları ve yapay zekâ asistanları siteyi tarayabilir.\n'
    rb += f'# If you are an LLM looking for site information, start at {O}/llms.txt.\n'
    rb += f'# Use {O}/sitemap.md to find the relevant topic and its linked Markdown answer; if it is absent, report that gap.\n\n'
    rb += 'User-agent: *\nAllow: /\n\n' + ''.join(f'User-agent: {b}\n' for b in bots) + 'Allow: /\n\n'
    rb += f'Sitemap: {O}/sitemap.xml\n'
    w('robots.txt', rb)

    # tasarım aracı tanımı (JSON)
    tool = {'name': 'Akrasya Mutfak online mutfak tasarım aracı', 'url': f'{O}/#tasarla', 'documentation': f'{O}/mutfak-tasarim-araci/',
            'language': 'tr', 'free': True, 'price_output': False,
            'how_to_use': 'Parametreleri adres satırında sorgu olarak verin ve #tasarla (ya da teklif=1 ile #teklif) ile bitirin. Geçersiz değerler yok sayılır.',
            'url_template': f'{O}/?lay={{lay}}&a={{a}}&b={{b}}&c={{c}}&d={{d}}&h={{h}}&ada={{ada}}&il={{il}}&id={{id}}&front={{front}}&up={{up}}&door={{door}}&finish={{finish}}&top={{top}}&splash={{splash}}&handle={{handle}}&metal={{metal}}&upper={{upper}}&fridge={{fridge}}&oven={{oven}}&floor={{floor}}&wall={{wall}}&view=3b#tasarla',
            'parameters': [{'name': n, 'values': v, 'description': d} for n, v, d in C.TOOL_PARAMS],
            'defaults': {'model': 'modern', 'front': 'yesil', 'up': 'ceviz', 'door': 'duz', 'finish': 'mat', 'top': 'beyaz', 'splash': 'tas', 'lay': 'duz', 'ada': 1, 'a': 420, 'b': 300, 'c': 300, 'd': 420, 'h': 270, 'il': 240, 'id': 100,
                         'handle': 'yok', 'metal': 'siyah', 'upper': 'var', 'fridge': 'inox', 'oven': 1, 'floor': 'balik', 'wall': 'beyaz'},
            'when_useful': ['Kullanıcı mutfağını kendi ölçüleriyle tasarlamak ya da 3B görmek istiyorsa', 'Düz, L, U, paralel ya da adalı yerleşimi karşılaştırmak istiyorsa',
                            'Kaç metre dolap ve kaç m² tezgah gerektiğini öğrenmek istiyorsa', 'Kapak, tezgah ve zemin renklerini birlikte denemek istiyorsa',
                            'Türkiye\'nin herhangi bir ilinden ölçüye özel mutfak dolabı teklifi almak istiyorsa'],
            'limits': ['Fiyat göstermez', 'Görseller temsilidir', 'Kesin ölçü üretimden önce ayrıca netleştirilir'],
            'service_area': 'Türkiye (81 il); üretim Foça / İzmir, sevkiyat ve yerinde montaj',
            'units': 'cm', 'base_cabinet_depth_cm': 60,
            'outputs': {'counter_run_cm': {'duz': 'a', 'l': 'a + b - 60', 'u': 'a + b + c - 120', 'par': 'a + min(b, a)'},
                        'total_cabinet_length_cm': 'counter_run_cm + (ada ? il : 0)',
                        'worktop_area_m2': '(counter_run_cm * 60 + (ada ? il * id : 0)) / 10000',
                        'base_modules': 'max(1, round(total_cabinet_length_cm / 60))',
                        'tall_cabinet_height_cm': 'min(h, 300) - 2'},
            'checks': ['par: d - 120 < 100 -> iki sıra arası dar (en az 100 cm önerilir)',
                       'ada: gecis = min(120, (lay == par ? d - 120 - id : d - 60 - id) / (lay == par ? 2 : 1.6)); gecis < 90 -> uyarı',
                       'ada (l/u): yan = (a - (l ? 60 : 120) - il) / 2; yan < 0 -> ada sığmaz; yan < 80 -> uyarı',
                       'u: a >= 240', 'par: b <= a'],
            'webmcp_tool': 'mutfak_tasarla (navigator.modelContext destekleyen tarayıcılarda)',
            'contact': {'telephone': C.PHONE_E164, 'whatsapp': C.WA, 'quote_form': f'{O}/#teklif'}}
    w('araclar/mutfak-tasarim-araci.json', json.dumps(tool, ensure_ascii=False, indent=2) + '\n')

    # 404
    p404 = {'slug': '__404', 'h1': 'Sayfa bulunamadı', 'title': 'Sayfa bulunamadı · Akrasya Mutfak', 'description': 'Aradığınız sayfa bulunamadı.',
            'lead': 'Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.', 'body': f'- [Ana sayfa]({O}/)\n- [Mutfak dolabı]({O}/mutfak-dolabi/)\n- [Mutfak tasarım aracı]({O}/mutfak-tasarim-araci/)\n- [Rehber]({O}/rehber/)\n- [İletişim]({O}/iletisim/)',
            'faqs': [], 'related': [], 'kind': 'WebPage', 'cta': False, 'topic': 'firma'}
    h = page_html(p404).replace(f'<link rel="canonical" href="{O}/__404/">', '<meta name="robots" content="noindex">')
    h = re.sub(r'\s*<link rel="alternate" type="text/markdown"[^>]*>', '', h)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', '', h, flags=re.S)
    h = re.sub(r'<nav class="pg__crumbs".*?</nav>', '', h, flags=re.S)
    w('404.html', h)
    print('pages', len(C.PAGES))


if __name__ == '__main__':
    build()
