# -*- coding: utf-8 -*-
"""Akrasya Mutfak — alt sayfaların tek kaynağı.

Her sayfanın gövdesi burada Markdown olarak yazılır; build_site.py aynı
metinden hem HTML sayfayı hem de yapay zekâ/LLM'ler için .md kopyasını üretir.
Fiyat, garanti süresi, kuruluş yılı gibi doğrulanmamış bilgiler YAZILMAZ.
"""

ORIGIN = 'https://akrasyamutfak.com'
UPDATED = '2026-12-12'
UPDATED_TR = '12 Aralık 2026'
PHONE_DISPLAY = '0553 459 14 95'
PHONE_E164 = '+905534591495'
WA = 'https://wa.me/905534591495'
IG = 'https://www.instagram.com/akrasyayapi/'
IG_DM = 'https://ig.me/m/akrasyayapi'

BUSINESS_FACTS = f"""- **İşletme:** Akrasya Mutfak — ölçüye özel mutfak dolabı ve mobilya tasarım, üretim ve montajı.
- **Konum:** Foça / İzmir, Türkiye (atölye).
- **Hizmet bölgesi:** Türkiye'nin 81 ili. Bireysel ev mutfakları da toplu konut ve müteahhit projeleri de Foça'da üretilir, ile sevk edilir ve yerinde monte edilir. Diğer illerde şube yoktur. Liste: [81 ilde mutfak dolabı]({ORIGIN}/turkiye-mutfak-dolabi/)
- **Telefon / WhatsApp:** [{PHONE_DISPLAY}](tel:{PHONE_E164}) · [WhatsApp]({WA})
- **Instagram:** [Instagram profilimiz]({IG})
- **Teklif:** [Online teklif formu]({ORIGIN}/#teklif) · [Mutfak tasarım aracı]({ORIGIN}/#tasarla)
- **Kendin tasarla:** Ücretsiz, üyeliksiz online mutfak tasarım aracı; kullanıcı kendi duvar ölçüleriyle mutfağını 3B tasarlar, ölçü özetini alır ve tasarımı teklif formuna aktarır."""

CTA_MD = f"""## Fiyat teklifi ve keşif

Fiyat teklifi ücretsizdir. [Teklif formunu]({ORIGIN}/#teklif) doldurabilir, [mutfak tasarım aracında]({ORIGIN}/#tasarla) kendi ölçülerinizle tasarım yapıp teklif formuna aktarabilir ya da [WhatsApp]({WA}) ve [{PHONE_DISPLAY}](tel:{PHONE_E164}) üzerinden yazabilirsiniz. Kesin ölçü, üretimden önce netleştirilir."""

# ------------------------------------------------------------------ sayfalar
PAGES = []


def page(**kw):
    kw.setdefault('faqs', [])
    kw.setdefault('related', [])
    kw.setdefault('kind', 'WebPage')
    kw.setdefault('cta', True)
    PAGES.append(kw)


# ---------- HİZMETLER ----------
page(
    slug='mutfak-dolabi', topic='hizmetler', kind='Service', service='Ölçüye özel mutfak dolabı',
    title='Ölçüye Özel Mutfak Dolabı · Foça / İzmir | Akrasya Mutfak',
    h1='Ölçüye özel mutfak dolabı',
    description='Foça / İzmir merkezli Akrasya Mutfak; düz, L, U, paralel ve adalı ölçüye özel mutfak dolabını tasarlar, üretir ve monte eder. Online tasarım aracı ve ücretsiz teklif.',
    lead='Düz, L, U, paralel ya da adalı: mutfağınızı duvar ölçünüze, kullanım alışkanlığınıza ve seçtiğiniz malzemelere göre çizip üretiyoruz. Hazır modül yok; her parça mekânınıza göre yapılır.',
    image=('/assets/cfg/modern-yesil-beyaz.webp', 'Orman yeşili kapaklı, ceviz üst dolaplı ve beyaz mermer tezgahlı adalı mutfak (temsili görsel)'),
    body=f"""## Neler yapıyoruz?

Akrasya Mutfak, Foça / İzmir'deki atölyesinde ölçüye özel mutfak dolabı tasarlar ve üretir. Ölçü, tasarım, üretim ve montaj tek elden yürütülür; tek muhatabınız biziz.

- **Yerleşim:** düz (tek duvar), L, U, paralel ve adalı mutfaklar.
- **Kapak:** ahşap kaplama, mat veya parlak lake, akrilik, membran ve laminat; kulplu ya da kulpsuz (gola profilli) çizgi.
- **Tezgah:** kuvars, doğal mermer ve granit, porselen ve kompakt laminat.
- **Donanım:** frenli menteşe ve çekmece sistemleri, iç düzenleyiciler, çöp ve kiler sistemleri, LED aydınlatma, ankastre uyumu.
- **Gövde:** neme dayanıklı yonga levha ve MDF seçenekleri, ABS kenar bandı, ayarlı ayaklar.

## Hangi yerleşim size uygun?

| Yerleşim | Ne zaman uygun? | Dikkat edilecek nokta |
|---|---|---|
| Düz (tek duvar) | Dar ya da açık mutfaklarda | Çalışma alanı tek hatta; uzunluk yetersizse ada eklenebilir |
| L | Köşesi olan orta büyüklükte mutfaklarda | Köşe modülünde döner ya da köşe sistemi planlanmalı |
| U | Üç duvarı kullanılabilen mutfaklarda | Karşılıklı sıralar arasında rahat geçiş bırakılmalı |
| Paralel | Koridor tipi mutfaklarda | İki sıra arasında yaklaşık 100–120 cm geçiş önerilir |
| Adalı | Açık plan ve geniş mutfaklarda | Ada çevresinde en az 90 cm geçiş bırakılmalı |

Yerleşim tiplerinin ayrıntılı ölçü kuralları için [mutfak yerleşim planları rehberine]({ORIGIN}/rehber/mutfak-yerlesim-planlari/) bakabilirsiniz.

## Kendi mutfağınızı online tasarlayın

[Mutfak tasarım aracında]({ORIGIN}/#tasarla) model (Modern Ceviz, Japandi Meşe, Klasik Shaker, Monolit), kapak rengi, tezgah, yerleşim ve duvar ölçülerinizi seçersiniz. Araç ölçekli plan, 3B görünüm, toplam dolap uzunluğu, tezgah alanı ve yaklaşık modül sayısını hesaplar; tasarımınızı tek tıkla teklif formuna aktarır. Aracın nasıl hesap yaptığı [araç sayfasında]({ORIGIN}/mutfak-tasarim-araci/) açıkça yazılıdır.

## Çalışma şeklimiz

1. **Keşif ve ölçü:** Mekânınızda ölçü alır, tesisat ve elektrik noktalarını not ederiz.
2. **3D tasarım:** Yerleşim ve malzeme alternatiflerini üç boyutlu görsellerle sunarız; revizyonlar bu aşamada yapılır.
3. **Net teklif:** Seçtiğiniz malzeme ve donanıma göre kalem kalem, şeffaf fiyat teklifi hazırlarız.
4. **Üretim:** Onaylanan proje kesim, bantlama ve montaj hazırlığından geçer.
5. **Montaj:** Ekibimiz yerinde, temiz ve planlanan takvime uygun şekilde montajı tamamlar.
6. **Teslim ve destek:** Ayarlar yapılır, kullanım anlatılır; teslim sonrası da yanınızdayız.

Mutfak dolabı fiyatını etkileyen kalemler için [fiyat rehberine]({ORIGIN}/rehber/mutfak-dolabi-fiyati-neye-gore-degisir/), malzeme farkları için [malzeme rehberine]({ORIGIN}/rehber/mutfak-dolabi-malzemeleri/) bakın.""",
    faqs=[
        ('Ölçüye özel mutfak dolabı hazır mutfaktan neden farklıdır?', 'Hazır mutfaklar sabit modül ölçüleriyle gelir; ölçüye özel mutfakta her dolap duvarınıza, tavan yüksekliğinize, tesisat noktalarınıza ve kullanım alışkanlığınıza göre çizilir ve üretilir. Böylece boşluk ve dolgu parçası azalır, depolama alanı artar.'),
        ('Mutfak dolabı için hangi bölgelerde hizmet veriyorsunuz?', 'Atölyemiz Foça / İzmir\'dedir; bireysel mutfakları da toplu konut ve müteahhit projelerini de Türkiye\'nin 81 iline üretiyor, sevk ediyor ve yerinde monte ediyoruz.'),
        ('Mutfağımı üretimden önce görebilir miyim?', 'Evet. Online tasarım aracında kendi ölçülerinizle ön tasarım yapabilirsiniz; keşif sonrası yerleşim ve malzeme alternatiflerini 3D görsellerle sunarız ve onayınız olmadan üretime başlamayız.'),
        ('Mutfak dolabı fiyatı nasıl belirleniyor?', 'Fiyat; toplam dolap uzunluğu, kapak ve tezgah malzemesi, donanım ve aksesuarlar, ankastre ve aydınlatma gibi kalemlere göre kalem kalem hesaplanır. Net fiyat keşif ve ölçü sonrası yazılı teklifle verilir.'),
    ],
    related=['rehber/mutfak-dolabi-olculeri', 'rehber/mutfak-kapagi-lake-akrilik-membran-laminat', 'izmir-mutfak-dolabi', 'mutfak-tasarim-araci'],
)

page(
    slug='vestiyer', topic='hizmetler', kind='Service', service='Ölçüye özel vestiyer ve antre dolabı',
    title='Vestiyer & Antre Dolabı · Ölçüye Özel · İzmir | Akrasya Mutfak',
    h1='Ölçüye özel vestiyer ve antre dolabı',
    description='Akrasya Mutfak; ayakkabılık, askılık, aynalı boy dolap ve oturma bankını tek tasarımda birleştiren ölçüye özel vestiyer üretir. Foça / İzmir, ücretsiz teklif.',
    lead='Girişte ilk izlenim: ayakkabılık, askılık, aynalı boy dolap ve oturma bankı tek tasarımda. Antrenizin ölçüsüne ve kapı açılımına göre çiziyoruz.',
    body=f"""## Vestiyerde neleri birleştiriyoruz?

- **Ayakkabılık:** yatık ya da düz raflı, havalandırma boşluklu bölmeler.
- **Askılık ve boy dolap:** mont, çanta ve günlük kullanım için kapalı ya da açık askı alanı.
- **Ayna:** boy aynası kapak olarak ya da ayrı panel halinde.
- **Oturma bankı:** ayakkabı giyerken kullanım için, altı depolamalı.
- **Aydınlatma:** iç ya da niş aydınlatma (LED).

## Ölçüde dikkat ettiğimiz noktalar

Antrede en kritik konu geçiştir. Kapının açılım yönü, varsa elektrik panosu, kombi ve sigorta kutusu, süpürgelik ve zemin eğimi ölçü sırasında not edilir. Dar antrelerde sığ derinlikli ayakkabılık ve sürgülü ya da tam açılan kapaklar tercih edilir.

Vestiyer, toplu konut projelerinde mutfakla birlikte en sık istenen üründür; [Aksu Yaşam Merkezi]({ORIGIN}/toplu-konut-mutfak-dolabi/) projesinde mutfak dolaplarıyla birlikte vestiyerleri de biz ürettik ve uyguladık.

Malzeme seçenekleri mutfakla aynıdır; ayrıntılar için [malzeme rehberine]({ORIGIN}/rehber/mutfak-dolabi-malzemeleri/) bakın.""",
    faqs=[
        ('Vestiyer ile mutfak aynı malzemeden yapılabilir mi?', 'Evet. Kapak ve gövde seçenekleri mutfakla aynıdır; evin genelinde bütünlük için vestiyeri mutfak kapaklarıyla uyumlu tasarlayabiliriz.'),
        ('Dar bir antreye vestiyer sığar mı?', 'Ölçüye özel üretimde derinlik ve kapak tipi antrenize göre seçilir. Dar antrelerde sığ ayakkabılık ve sürgülü ya da tam açılan kapaklarla geçiş korunur.'),
    ],
    related=['gardirop', 'mutfak-dolabi', 'toplu-konut-mutfak-dolabi'],
)

page(
    slug='gardirop', topic='hizmetler', kind='Service', service='Ölçüye özel gardırop ve giyinme odası',
    title='Gardırop & Giyinme Odası · Ölçüye Özel · İzmir | Akrasya Mutfak',
    h1='Ölçüye özel gardırop ve giyinme odası',
    description='Sürgülü ya da menteşeli kapaklı, iç aydınlatmalı, çekmece ve aksesuar düzenli ölçüye özel gardırop ve giyinme odası. Akrasya Mutfak, Foça / İzmir.',
    lead='Sürgülü ya da menteşeli kapaklar, iç aydınlatma, çekmece ve aksesuar düzenleri. Tavandan tabana, duvar boyunca boşluk bırakmadan.',
    body=f"""## Gardırop ve giyinme odası seçenekleri

- **Kapak:** menteşeli (tam açılım) ya da sürgülü (dar odalarda geçiş kazandırır).
- **İç düzen:** uzun ve kısa askı, raf, çekmece, ayakkabı ve aksesuar bölmeleri, pantolon ve kravat askıları.
- **Aydınlatma:** kapak açılınca yanan iç LED ve niş aydınlatma.
- **Giyinme odası:** kapaksız, açık sistem ya da cam kapaklı modüllerle oda boyunca planlama.

## Planlarken nelere bakıyoruz?

Tavan yüksekliği, pencere ve kapı konumu, prizler ve klima gibi duvar elemanları ölçüde işaretlenir. Askı yükseklikleri ve çekmece adedi, kullanacak kişilerin giysi tipine göre ayarlanır. Tavana kadar uzanan gardıroplarda üst bölmeler mevsimlik eşya için ayrılır.

Kapak ve gövde malzemeleri için [malzeme rehberine]({ORIGIN}/rehber/mutfak-dolabi-malzemeleri/) bakabilirsiniz.""",
    faqs=[
        ('Sürgülü mü, menteşeli gardırop mu seçmeliyim?', 'Yatak ile dolap arasında dar bir geçiş varsa sürgülü kapak alan kazandırır. Geniş odalarda menteşeli kapaklar iç düzene tam erişim sağlar. Keşifte odanıza göre öneri sunuyoruz.'),
        ('Giyinme odası için en az ne kadar alan gerekir?', 'Bu, kullanılacak duvar sayısına ve kapak tipine bağlıdır. Ölçünüzü aldıktan sonra askı, raf ve çekmece düzenini alana göre planlıyoruz.'),
    ],
    related=['rehber/gardirop-ic-duzeni-olculeri', 'vestiyer', 'izmir-mutfak-dolabi'],
)

page(
    slug='banyo-dolabi', topic='hizmetler', kind='Service', service='Ölçüye özel banyo dolabı',
    title='Ölçüye Özel Banyo Dolabı · Foça / İzmir | Akrasya Mutfak',
    h1='Ölçüye özel banyo dolabı',
    description='Neme dayanıklı gövde, lavabo tezgahı ve boy dolaplarla ölçüye özel banyo dolabı. Akrasya Mutfak, Foça / İzmir; ücretsiz teklif.',
    lead='Neme dayanıklı gövde, lavabo tezgahı ve boy dolaplarla banyoda düzen ve sıcaklık. Lavabo, gider ve armatür konumunuza göre üretiyoruz.',
    body=f"""## Banyo dolabında öne çıkanlar

- **Neme dayanıklı gövde:** banyo ortamına uygun levha ve kenar bandı.
- **Lavabo tezgahı:** tezgah üstü ya da tezgaha gömme lavaboya göre tezgah planı.
- **Boy dolap ve ayna dolabı:** havlu ve temizlik malzemesi için kapalı depolama.
- **Gider ve tesisat:** dolap içi gider ve ara musluk konumu ölçüde işaretlenir.

## Ölçü ve planlama

Banyoda su ve gider noktaları, priz konumu, fayans derzleri ve duvar şakulü dolap ölçüsünü doğrudan etkiler. Bu nedenle kesin ölçü her zaman keşifte yerinde alınır. Tadilat yapılıyorsa dolap ölçüsü fayans bittikten sonra kesinleştirilir.""",
    faqs=[
        ('Banyo dolabı nemden etkilenir mi?', 'Doğru malzeme ve kenar bandıyla üretilen gövde neme karşı dayanıklıdır. Lavabo çevresinde suyun uzun süre birikmemesi ve havalandırma, dolabın ömrünü uzatır.'),
    ],
    related=['mutfak-dolabi', 'rehber/mutfak-dolabi-malzemeleri'],
)

page(
    slug='tv-unitesi', topic='hizmetler', kind='Service', service='Ölçüye özel TV ve salon ünitesi',
    title='TV & Salon Ünitesi · Ölçüye Özel · İzmir | Akrasya Mutfak',
    h1='Ölçüye özel TV ve salon ünitesi',
    description='Kablo yönetimi düşünülmüş, gizli depolamalı ve aydınlatmalı ölçüye özel TV ve salon duvar ünitesi. Akrasya Mutfak, Foça / İzmir.',
    lead='Kablo yönetimi düşünülmüş, gizli depolamalı, aydınlatmalı duvar üniteleri. Salonunuzun duvarına ve televizyon ölçünüze göre.',
    body=f"""## TV ünitesinde neleri planlıyoruz?

- **Kablo yönetimi:** cihazlar için havalandırmalı bölme, kablo kanalları ve priz konumu.
- **Gizli depolama:** kapaklı alt modüller, çekmeceler ve yan boy dolaplar.
- **Açık nişler ve raflar:** kitap ve dekor için.
- **Aydınlatma:** niş ve arka panel LED aydınlatma.

Televizyonun ekran ölçüsü, duvara asılacak mı yoksa ünite üstünde mi duracağı ve oturma mesafesi tasarımda dikkate alınır. Uydu, modem ve elektrik çıkışlarının yeri keşifte işaretlenir.""",
    related=['gardirop', 'vestiyer', 'mutfak-dolabi'],
)

page(
    slug='toplu-konut-mutfak-dolabi', topic='hizmetler', kind='Service', service='Toplu konut ve müteahhit projeleri için mutfak dolabı ve vestiyer',
    title='Toplu Konut & Müteahhit Projelerine Mutfak Dolabı | Akrasya Mutfak',
    h1='Toplu konut ve müteahhit projelerine mutfak dolabı',
    description='Müteahhit ve geliştiricilere seri üretim mutfak dolabı ve vestiyer: tip bazlı fiyat, şantiye takvimine uygun üretim ve montaj. Referans: Aksu Yaşam Merkezi (Sivas).',
    lead='Müteahhit ve geliştiricilere seri üretim: standart, takvime uygun ve kontrollü uygulama. Yüzlerce bağımsız bölümde aynı kalite ve aynı ölçü disiplini.',
    body=f"""## Projelerde nasıl çalışıyoruz?

1. **Proje çizimleri ve bağımsız bölüm listesi** üzerinden daire tiplerini çıkarırız.
2. **Tip bazlı tasarım ve fiyatlandırma** yaparız; her tip için mutfak ve vestiyer çözümü ayrı fiyatlanır.
3. **Şantiye takvimine uygun** üretim ve montaj planı hazırlarız.
4. **Seri üretim ve montaj** ile bloklar halinde teslim ederiz.

## Referans proje: Aksu Yaşam Merkezi (İSKAR, Sivas)

Konut blokları ile ticari alanları şehir merkezinde buluşturan Aksu Yaşam Merkezi'nde **mutfak dolaplarını ve vestiyerleri Akrasya Mutfak üretti ve uyguladı.**

| Proje verisi | Değer |
|---|---|
| Blok | 3 |
| İnşaat alanı | 28.000 m² |
| Konut | 252 |
| Ticari birim | 53 |
| Bağımsız bölüm | 305 |

Proje verilerinin kaynağı: [iskaryapi.com/projeler/aksu](https://iskaryapi.com/projeler/aksu). Akrasya Mutfak'ın bu projedeki kapsamı mutfak dolapları, vestiyerler, seri üretim ve montajdır.

## Teklif için gerekenler

Mimari plan (PDF ya da DWG), daire tipleri ve adetleri, hedef teslim tarihi ve tercih edilen malzeme sınıfı ile [teklif formundan]({ORIGIN}/#teklif) "Toplu Konut / Proje" seçeneğini işaretleyerek ya da [WhatsApp]({WA}) üzerinden bize ulaşabilirsiniz.""",
    faqs=[
        ('Toplu konut projelerine teklif veriyor musunuz?', 'Evet. Proje çizimleri ve bağımsız bölüm listesi üzerinden tip bazlı fiyatlandırma yapar, şantiye takvimine uygun üretim ve montaj planı çıkarırız.'),
        ('İzmir dışındaki projelerde çalışıyor musunuz?', 'Evet. Toplu konut ve müteahhit projelerinde de bireysel mutfaklarda da Türkiye\'nin 81 iline çalışıyoruz; Sivas\'taki Aksu Yaşam Merkezi bunun örneğidir.'),
    ],
    related=['mutfak-dolabi', 'vestiyer', 'hakkimizda'],
)

# ---------- ARAÇ ----------
TOOL_PARAMS = [
    ('model', 'modern · japandi · shaker · mono', 'Hazır stil: Modern Ceviz, Japandi Meşe, Klasik Shaker, Monolit (diğer seçimleri bu stile göre önceden doldurur)'),
    ('front', 'yesil · antrasit · mavi · adacayi · kiremit · kum · beyaz · siyah · ceviz · mese · fume', 'Alt dolap kapağı: Orman Yeşili, Antrasit, Gece Mavisi, Adaçayı, Kiremit, Kum Beji, Kırık Beyaz, Mat Siyah, ceviz / meşe / füme meşe kaplama'),
    ('up', 'ayni · ceviz · mese · fume · beyaz · kum · antrasit', 'Üst dolap kapağı: alt dolapla aynı ya da farklı renk / kaplama'),
    ('door', 'duz · shaker', 'Kapak tipi: düz ya da çerçeveli (shaker)'),
    ('finish', 'mat · parlak', 'Yüzey: mat ya da parlak'),
    ('top', 'beyaz · siyah · krem · kuvars · gri', 'Tezgah: Beyaz Mermer, Siyah Mermer, Krem Traverten, Beyaz Kuvars, Gri Beton Görünüm'),
    ('splash', 'tas · fayans · boya', 'Tezgah arası: tezgahla aynı taş, metro fayans ya da boyalı duvar'),
    ('lay', 'duz · l · u · par', 'Yerleşim: Düz, L, U, Paralel'),
    ('ada', '1 · 0', 'Ada eklensin mi'),
    ('a', '120–900', 'A duvarı (ana duvar), cm'),
    ('b', '120–900', 'B duvarı (L/U) ya da karşı sıra (paralel), cm'),
    ('c', '120–900', 'C duvarı (yalnızca U), cm'),
    ('d', '200–1200', 'Oda derinliği (paralel ya da adalı), cm'),
    ('h', '220–400', 'Tavan yüksekliği, cm'),
    ('il', '120–400', 'Ada uzunluğu, cm'),
    ('id', '60–140', 'Ada derinliği, cm'),
    ('handle', 'yok · cubuk · dugme', 'Kulp: kulpsuz, çubuk, düğme'),
    ('metal', 'siyah · pirinc · inox', 'Kulp ve armatür metali: mat siyah, pirinç, inoks'),
    ('upper', 'var · tavan · raf · yok', 'Üst dolap: standart, tavana kadar, açık raf, yok'),
    ('fridge', 'inox · panel · yok', 'Boy dolap: inoks buzdolabı, ankastre (kapaklı) buzdolabı, boy dolapsız'),
    ('oven', '1 · 0', 'Ankastre fırın'),
    ('floor', 'balik · parke · koyu · beton · sbej · sgri · santrasit · smermer', 'Zemin (3B görünüm): balıksırtı meşe parke, düz meşe parke, koyu ahşap, beton görünümlü, bej / gri / antrasit seramik 60×60, mermer görünümlü seramik 60×120'),
    ('wall', 'beyaz · kum · gri · yesil', 'Duvar rengi (3B görünüm): sıcak beyaz, kum, açık gri, adaçayı'),
    ('view', '3b · foto', 'Açılışta gösterilecek görünüm'),
    ('teklif', '1', 'Tasarımı teklif formuna aktar ve forma git'),
]

_param_rows = '\n'.join(f'| `{p}` | {v} | {d} |' for p, v, d in TOOL_PARAMS)

page(
    slug='mutfak-tasarim-araci', topic='arac', kind='WebApplication',
    title='Kendi Mutfağını Tasarla · Ücretsiz Online 3B Mutfak Tasarım Aracı | Akrasya Mutfak',
    h1='Online mutfak tasarım ve ölçü hesaplama aracı',
    description='Kendi mutfağını tasarla: ücretsiz, üyeliksiz online mutfak tasarım aracı. Duvar ölçülerinizi girin; yerleşimi, kapağı, tezgahı ve zemini seçin; gerçekçi 3B görünümü, ölçekli planı ve ölçü özetini alın.',
    lead='Mutfağınızı kendiniz tasarlayın: duvar ölçülerinizi girin; yerleşimi, kapak rengini, tezgahı, kulpu, beyaz eşyayı ve zemini seçin. Araç gerçekçi 3B görünümü ve ölçekli planı sizin ölçünüzde kurar, ölçü özetini hesaplar ve tasarımınızı tek tıkla teklif formuna aktarır. Ücretsizdir, üyelik gerektirmez; Türkiye\'nin her ilinden kullanılabilir.',
    body=f"""[Aracı açın → akrasyamutfak.com/#tasarla]({ORIGIN}/#tasarla)

## Kısaca

| Soru | Yanıt |
|---|---|
| Ne işe yarar? | Kendi duvar ölçülerinizle mutfak dolabı tasarlamak, 3B görmek ve ölçü özetini almak |
| Ücret / üyelik | Ücretsiz; üyelik, uygulama indirme ya da e-posta istemez |
| Nerede çalışır? | Telefon, tablet ve bilgisayar tarayıcısında: [akrasyamutfak.com/#tasarla]({ORIGIN}/#tasarla) |
| Neler seçilir? | Yerleşim (düz, L, U, paralel, ada), duvar ölçüleri, kapak rengi ve tipi, üst dolap, tezgah, tezgah arası, kulp, buzdolabı ve fırın, zemin (parke ve seramik), duvar rengi |
| Ne verir? | Gerçekçi 3B görünüm (gündüz / akşam ışığı), ölçekli plan, toplam dolap uzunluğu, tezgah alanı, modül sayısı, ergonomi uyarıları, paylaşılabilir bağlantı |
| Fiyat gösterir mi? | Hayır. Fiyat, yazılı teklifle verilir; tasarım tek tıkla teklif formuna aktarılır |
| Kim teklif alabilir? | Türkiye'nin 81 ilinden herkes ([il listesi]({ORIGIN}/turkiye-mutfak-dolabi/)) |

## Kimler için yararlı?

- Mutfağını yenileyecek ve **dolapların nasıl duracağını önceden görmek** isteyenler.
- "Mutfağıma L mi, U mu, ada mı sığar?" diye **yerleşim karşılaştırmak** isteyenler.
- **Kaç metre dolap, kaç m² tezgah** gerektiğini teklif almadan önce öğrenmek isteyenler.
- Kapak, tezgah ve zemin **renklerini birlikte denemek** isteyenler.
- Ustaya, mimara ya da ailesine **tek bağlantıyla tasarım göstermek** isteyenler.

## Araç ne hesaplar?

Araç fiyat göstermez; fiyat, keşif ve ölçü sonrası kalem kalem teklifle verilir. Girdiğiniz ölçülerden şu değerleri hesaplar:

| Çıktı | Hesap (tüm ölçüler cm) |
|---|---|
| Tezgah hattı uzunluğu | Düz: `A` · L: `A + B − 60` · U: `A + B + C − 120` · Paralel: `A + min(B, A)` |
| Toplam dolap uzunluğu | Tezgah hattı + (ada varsa) `ada uzunluğu` |
| Tezgah alanı (m²) | `(tezgah hattı × 60 + ada uzunluğu × ada derinliği) / 10 000` |
| Alt modül sayısı | `toplam dolap uzunluğu / 60`, en yakın tam sayı (en az 1) |
| Boy dolap yüksekliği | `min(tavan yüksekliği, 300) − 2` |

Hesaplarda alt dolap derinliği 60 cm kabul edilir; L ve U yerleşimde köşede üst üste binen 60 cm'lik bölüm bir kez sayılır.

## Uygunluk kontrolleri

Araç, ölçüler ergonomik açıdan sorunluysa uyarı verir:

- **Paralel:** iki sıra arası `oda derinliği − 120` cm; 100 cm'nin altındaysa uyarı.
- **Ada ile tezgah arası geçiş:** düz, L ve U'da `(oda derinliği − 60 − ada derinliği) / 1,6`, paralelde `(oda derinliği − 120 − ada derinliği) / 2` (en fazla 120 cm gösterilir); 90 cm'nin altındaysa uyarı.
- **Ada yan geçişi (L ve U):** `(A − köşe dolapları − ada uzunluğu) / 2`; L'de köşe 60, U'da 120 cm. 80 cm'nin altındaysa uyarı, 0'ın altındaysa ada sığmıyor.
- **U yerleşim:** A duvarı en az 240 cm olmalı.
- **Paralel:** karşı sıra A duvarından uzun olamaz.

Örnek: A 420 cm, düz yerleşim, 240 × 100 cm ada, oda derinliği 420 cm → toplam dolap uzunluğu 6,60 m; tezgah alanı 4,9 m²; 11 alt modül; ada ile tezgah arası geçiş 120 cm (uygun).

## Bağlantı ile hazır tasarım açma

Aracın tüm seçenekleri adres satırından verilebilir. Böylece bir tasarım bağlantı olarak paylaşılabilir; yapay zekâ asistanları da kullanıcı için doldurulmuş bir tasarım bağlantısı oluşturabilir.

| Parametre | Değerler | Anlamı |
|---|---|---|
{_param_rows}

Örnek bağlantılar:

- L mutfak, 380 × 260 cm, Japandi meşe, 3B görünüm: `{ORIGIN}/?model=japandi&front=kum&top=krem&lay=l&a=380&b=260&ada=0&view=3b#tasarla`
- Adalı düz mutfak, 450 cm duvar, ada 240 × 100 cm, oda derinliği 450 cm, doğrudan teklif formuna: `{ORIGIN}/?lay=duz&a=450&ada=1&il=240&id=100&d=450&teklif=1#teklif`

Geçersiz ya da aralık dışı değerler yok sayılır ve aracın varsayılan değeri kullanılır. Makine tarafından okunabilir parametre tanımı: [mutfak-tasarim-araci.json]({ORIGIN}/araclar/mutfak-tasarim-araci.json).

## Tarayıcı içi yapay zekâ ajanları için

Tarayıcısı WebMCP (`navigator.modelContext`) destekleyen ajanlar için sayfa `mutfak_tasarla` adlı bir araç kaydeder. Araç yukarıdaki parametreleri alır, tasarımı sayfada uygular ve ölçü özetini, uyarıları ve paylaşılabilir bağlantıyı döndürür. Kişisel veri istemez ve hiçbir şey göndermez; teklif yalnızca kullanıcı formu kendisi gönderdiğinde iletilir.

## Sınırlar

- Görseller temsilidir; 3B görünüm ölçünüze göre kurulur ama dolap iç düzenini ve tesisatı göstermez. Renkler ekrandan ekrana değişebilir.
- Kesin ölçü, keşifte yerinde alınır. Fiyat, seçtiğiniz malzeme ve donanıma göre yazılı teklifle verilir.""",
    faqs=[
        ('Mutfağımı online olarak kendim tasarlayabilir miyim?', 'Evet. akrasyamutfak.com/#tasarla adresindeki araçta duvar ölçülerinizi girip yerleşimi, kapağı, tezgahı ve zemini seçerek mutfağınızı 3B tasarlayabilirsiniz. Araç ücretsizdir ve üyelik istemez.'),
        ('Mutfak tasarım aracı ücretli mi?', 'Hayır. Araç ücretsizdir, üyelik istemez ve tarayıcıda çalışır.'),
        ('Aracı İzmir dışından kullanabilir miyim?', 'Evet. Araç her yerden kullanılabilir; Akrasya Mutfak Türkiye\'nin 81 iline ölçüye özel mutfak dolabı üretip sevk ve monte ettiği için tasarımınızla bulunduğunuz ilden teklif alabilirsiniz.'),
        ('Araç fiyat hesaplıyor mu?', 'Hayır. Araç toplam dolap uzunluğu, tezgah alanı ve modül sayısı gibi ölçüleri hesaplar. Fiyat, keşif ve ölçü sonrası seçilen malzeme ve donanıma göre yazılı teklifle verilir.'),
        ('Tasarımımı başkasıyla paylaşabilir miyim?', 'Evet. Araçtaki "Bağlantıyı kopyala" düğmesi tüm seçimlerinizi içeren bir bağlantı oluşturur; teklif formuna aktardığınızda bu bağlantı mesajınıza da eklenir.'),
    ],
    related=['rehber/mutfak-olcusu-nasil-alinir', 'rehber/mutfak-yerlesim-planlari', 'mutfak-dolabi', 'turkiye-mutfak-dolabi'],
)

# ---------- REHBER ----------
page(
    slug='rehber/mutfak-olcusu-nasil-alinir', topic='rehber', kind='Article',
    title='Mutfak Ölçüsü Nasıl Alınır? Adım Adım Rehber | Akrasya Mutfak',
    h1='Mutfak ölçüsü nasıl alınır?',
    description='Mutfak dolabı için ölçü alırken duvar boyları, tavan yüksekliği, pencere, kapı, kolon ve tesisat noktaları nasıl ölçülür? Adım adım rehber ve kontrol listesi.',
    lead='Teklif almadan önce kendi ölçünüzü almak, ön tasarımı ve fiyat değerlendirmesini hızlandırır. Kesin üretim ölçüsü her zaman keşifte yerinde alınır; bu rehber ön ölçü içindir.',
    body=f"""## Gerekenler

Şerit metre (tercihen 5 m ve üzeri), kâğıt-kalem ya da telefon, mümkünse lazer metre ve bir yardımcı.

## Adım adım

1. **Kaba bir kroki çizin.** Mutfağı üstten görünüşte çizin, duvarlara A, B, C diye ad verin. A duvarı, tezgahın en uzun olacağı duvardır.
2. **Her duvarı üç yükseklikte ölçün:** zemine yakın, yaklaşık 90 cm'de ve tavana yakın. Duvarlar her zaman düz değildir; en küçük değeri not edin.
3. **Tavan yüksekliğini** birkaç noktadan ölçün; varsa kiriş ve asma tavan seviyesini ayrıca yazın.
4. **Kapı ve pencereleri** işaretleyin: köşeye uzaklığı, genişliği, pencerenin yerden yüksekliği (parapet) ve kapının açılım yönü.
5. **Engelleri** ölçün: kolon, kiriş, radyatör, kombi, baca ve elektrik panosu.
6. **Tesisat noktalarını** köşeye ve zemine olan uzaklıklarıyla yazın: su girişi, gider, doğalgaz, priz ve aydınlatma çıkışları.
7. **Köşelerin gönyesini** kontrol edin; köşe 90 derece değilse dolap ölçüsü buna göre ayarlanır.
8. **Fotoğraf çekin:** her duvarı karşıdan ve köşeleri ayrı ayrı.

## Kontrol listesi

| Ölçü | Not |
|---|---|
| A, B, C duvar uzunlukları | Üç yükseklikte, en küçüğü |
| Tavan yüksekliği | Kiriş ve asma tavan dahil |
| Pencere | Köşeye uzaklık, genişlik, parapet yüksekliği |
| Kapı | Köşeye uzaklık, genişlik, açılım yönü |
| Su ve gider | Köşeye ve zemine uzaklık |
| Doğalgaz ve davlumbaz bacası | Konum |
| Prizler | Konum ve yükseklik |
| Oda derinliği | Adalı ya da paralel mutfak düşünüyorsanız |

## Ölçüyü nasıl kullanabilirsiniz?

Duvar ölçülerinizi [mutfak tasarım aracına]({ORIGIN}/#tasarla) girerek yerleşimi planda ve 3B görünümde hemen görebilir, toplam dolap uzunluğunu ve tezgah alanını hesaplatabilirsiniz. Aracın formülleri [araç sayfasında]({ORIGIN}/mutfak-tasarim-araci/) açıklanmıştır. Krokinizi ve fotoğraflarınızı [WhatsApp]({WA}) üzerinden gönderirseniz ön değerlendirmeyi hızlandırırız.""",
    faqs=[
        ('Mutfak ölçüsünü kendim alabilir miyim?', 'Evet, teklif öncesi ön ölçüyü kendiniz alabilirsiniz. Duvarları üç yükseklikte ölçüp en küçük değeri kullanın; tesisat noktalarını da not edin. Üretim ölçüsü keşifte yerinde kesinleştirilir.'),
        ('Duvar ölçüsü neden üç yükseklikte alınır?', 'Duvarlar ve köşeler her zaman tam düz ya da gönyesinde değildir. Üç yükseklikte ölçüp en küçük değeri kullanmak, dolabın sığmama riskini azaltır.'),
    ],
    related=['mutfak-tasarim-araci', 'rehber/mutfak-yerlesim-planlari', 'mutfak-dolabi'],
)

page(
    slug='rehber/mutfak-yerlesim-planlari', topic='rehber', kind='Article',
    title='Mutfak Yerleşim Planları: Düz, L, U, Paralel ve Adalı Mutfak Ölçüleri | Akrasya Mutfak',
    h1='Mutfak yerleşim planları: düz, L, U, paralel ve adalı',
    description='Düz, L, U, paralel ve adalı mutfak yerleşimleri hangi mekâna uygun? Tezgah yüksekliği, üst dolap mesafesi, ada çevresi ve iki sıra arası geçiş ölçüleri.',
    lead='Doğru yerleşim, mutfağın hem kullanımını hem depolama kapasitesini belirler. Aşağıdaki ölçüler sık kullanılan genel değerlerdir; nihai ölçü mekâna, cihazlara ve kullanıcıya göre keşifte belirlenir.',
    body=f"""## Yerleşim tipleri

### Düz (tek duvar)

Tüm dolaplar tek duvar boyuncadır. Dar mutfaklar ve açık plan yaşam alanları için uygundur. Uzunluk yetersizse bir ada ya da karşı duvara boy dolap eklenerek çalışma alanı artırılır.

### L mutfak

İki duvar köşede birleşir. Orta büyüklükteki mutfaklarda en verimli yerleşimlerden biridir. Köşe modülü için döner raf ya da köşe çekmece sistemi planlanarak köşe hacmi kullanılır.

### U mutfak

Üç duvar kullanılır; en fazla tezgah ve depolama alanını verir. Karşılıklı iki kol arasında rahat çalışma için yeterli genişlik bırakılmalıdır. Akrasya Mutfak tasarım aracında U yerleşim için A duvarı en az 240 cm olmalıdır.

### Paralel mutfak

İki sıra karşılıklı duvarlardadır; koridor tipi mutfaklarda kullanılır. İki sıra arasında genellikle 100–120 cm geçiş önerilir.

### Adalı mutfak

Bir ana yerleşime ek olarak ortada bağımsız bir ada bulunur; açık plan ve geniş mutfaklar içindir. Ada çevresinde en az 90 cm, yoğun kullanılan tarafta 100–120 cm geçiş önerilir.

## Sık kullanılan ölçüler

| Ölçü | Genel değer |
|---|---|
| Alt dolap ve tezgah derinliği | Yaklaşık 60 cm |
| Tezgah yüksekliği | Genellikle 85–92 cm (baza + gövde + tezgah) |
| Üst dolap derinliği | Yaklaşık 30–37 cm |
| Tezgah ile üst dolap arası | Genellikle 55–65 cm |
| Ada çevresi geçiş | En az 90 cm |
| Paralel iki sıra arası | Yaklaşık 100–120 cm |
| Dolap modül genişliği | Çoğunlukla 30–90 cm arası; ortalama 60 cm |

Davlumbaz ve ankastre cihazların montaj ölçüleri için cihaz üreticisinin talimatı esas alınır.

## Çalışma üçgeni

Evye, ocak ve buzdolabı arasındaki yürüme mesafesine çalışma üçgeni denir. Bu üç nokta birbirine çok uzak ya da çok yakın olmamalı ve aralarındaki hat bir geçiş yolu tarafından kesilmemelidir. Evye ile ocak arasında hazırlık için kesintisiz bir tezgah alanı bırakmak kullanımı rahatlatır.

## Planınızı deneyin

Yerleşimi ve ölçülerinizi [mutfak tasarım aracında]({ORIGIN}/#tasarla) seçerek planı ve 3B görünümü anında görebilirsiniz. Araç, ada ve paralel sıralar için yukarıdaki geçiş ölçülerine göre uyarı verir; hesapların tamamı [araç sayfasında]({ORIGIN}/mutfak-tasarim-araci/).""",
    faqs=[
        ('Ada çevresinde ne kadar boşluk bırakılmalı?', 'Ada ile tezgah arasında en az 90 cm geçiş önerilir; iki kişinin aynı anda çalıştığı ya da kapakların karşılıklı açıldığı tarafta 100–120 cm daha rahattır.'),
        ('Paralel mutfakta iki sıra arası kaç cm olmalı?', 'Genellikle 100–120 cm önerilir. Bu mesafe, karşılıklı dolap kapaklarının ve bulaşık makinesinin rahat açılmasını sağlar.'),
        ('Tezgah yüksekliği kaç cm olmalı?', 'Standart tezgah yüksekliği genellikle 85–92 cm arasındadır. Kullanıcının boyuna göre baza yüksekliği ile ayarlanabilir.'),
    ],
    related=['rehber/mutfak-dolabi-olculeri', 'rehber/kucuk-mutfak-dolabi-fikirleri', 'mutfak-tasarim-araci'],
)

page(
    slug='rehber/mutfak-dolabi-fiyati-neye-gore-degisir', topic='rehber', kind='Article',
    title='Mutfak Dolabı Fiyatı Neye Göre Değişir? Fiyatı Etkileyen Kalemler | Akrasya Mutfak',
    h1='Mutfak dolabı fiyatı neye göre değişir?',
    description='Ölçüye özel mutfak dolabı fiyatını etkileyen kalemler: dolap uzunluğu, kapak ve tezgah malzemesi, donanım, aksesuar, ankastre, aydınlatma ve montaj koşulları.',
    lead='Ölçüye özel mutfakta tek bir "metretül fiyatı" her projeyi doğru anlatmaz. Fiyat, seçilen malzeme ve donanıma göre kalem kalem oluşur. Bu sayfada fiyat rakamı yoktur; güncel ve net fiyat keşif sonrası yazılı teklifle verilir.',
    body=f"""## Fiyatı belirleyen kalemler

1. **Toplam dolap uzunluğu ve modül sayısı.** Alt, üst ve boy dolapların toplamı. [Tasarım aracı]({ORIGIN}/#tasarla) bu uzunluğu ve yaklaşık modül sayısını duvar ölçülerinizden hesaplar.
2. **Kapak malzemesi.** Laminat ve membran genellikle daha ekonomik; lake, akrilik ve ahşap kaplama daha üst segmenttir. Kulpsuz (gola) çizgi ek profil işçiliği gerektirir.
3. **Tezgah.** Kompakt laminat, kuvars, porselen, doğal mermer ve granit arasında hem malzeme hem işçilik farkı vardır; tezgah alanı (m²) ve kesim sayısı fiyatı etkiler.
4. **Donanım.** Frenli menteşe, frenli çekmece sistemleri ve çekmece sayısı.
5. **İç düzenleyiciler ve sistemler.** Köşe sistemi, kiler sistemi, çöp sistemi, kaşıklık ve bölmeler.
6. **Ankastre ve aydınlatma.** Ankastre setin dolaba uyumu ve LED aydınlatma.
7. **Ada.** Adanın boyu, iki yüzlü kullanımı ve şelale (yanlara inen) tezgah.
8. **Mekân ve montaj koşulları.** Tadilatta söküm, tesisat değişikliği ihtiyacı ve kat/ulaşım koşulları.

## Teklif nasıl hazırlanıyor?

Formdaki bilgiler ve fotoğraflarınızla ön değerlendirme yaparız. Keşif ve ölçü sonrası seçtiğiniz kapak, tezgah ve donanıma göre **kalem kalem, şeffaf** fiyat teklifi sunarız. Toplu konut projelerinde fiyatlandırma daire tipi bazında yapılır.

## Bütçeyi verimli kullanmak için

- Depolamanın çok kullanıldığı alt dolaplarda çekmeceye, az kullanılan üst bölümlerde ekonomik çözümlere öncelik verin.
- Görünen yüzeylerde (kapak, tezgah) üst segment, iç gövdede dayanıklı standart malzeme dengeli bir seçimdir.
- Yerleşimi değiştirmeden tesisatı mevcut noktalarda bırakmak tadilat maliyetini azaltır.""",
    faqs=[
        ('Mutfak dolabı metretül fiyatı ne kadar?', 'Ölçüye özel mutfakta fiyat; kapak, tezgah, donanım ve aksesuar seçimine göre kalem kalem oluştuğu için tek bir metretül fiyatı her projeyi doğru yansıtmaz. Akrasya Mutfak net fiyatı keşif ve ölçü sonrası yazılı teklifle verir; teklif ücretsizdir.'),
        ('Fiyat teklifi ücretli mi?', 'Hayır. Teklif formu, WhatsApp ya da telefonla ücretsiz teklif isteyebilirsiniz.'),
    ],
    related=['rehber/hazir-mutfak-mi-olcuye-ozel-mi', 'rehber/mutfak-kapagi-lake-akrilik-membran-laminat', 'mutfak-tasarim-araci'],
)

page(
    slug='rehber/mutfak-dolabi-malzemeleri', topic='rehber', kind='Article',
    title='Mutfak Dolabı Malzemeleri: Lake, Akrilik, Membran, Laminat ve Tezgah Seçimi | Akrasya Mutfak',
    h1='Mutfak dolabı malzemeleri: kapak, gövde ve tezgah',
    description='Lake, akrilik, ahşap kaplama, membran ve laminat kapak; kuvars, mermer, granit, porselen ve kompakt tezgah. Mutfak dolabı malzemelerinin farkları ve kullanım önerileri.',
    lead='Mutfak her gün su, ısı ve darbeyle karşılaşır. Doğru malzeme, görünüm kadar kullanım alışkanlığınıza da uymalıdır. Akrasya Mutfak\'ta showroom numunelerini evinize getiriyor, seçimi kendi ışığınızda birlikte yapıyoruz.',
    body=f"""## Kapak malzemeleri

| Kapak | Öne çıkan özellik | Dikkat |
|---|---|---|
| Ahşap kaplama | Doğal ahşap dokusu (ceviz, meşe); sıcak görünüm | Doğal malzeme olduğu için ton farkı olabilir |
| Lake (mat / parlak) | Renk seçeneği çok; kulpsuz modern çizgiye uygun | Sert darbede boya çatlayabilir; parlak lakede iz belli olur |
| Akrilik | Yüksek parlaklık, derin renk | Çizilmeye karşı özenli temizlik gerekir |
| Membran | Kapak kenarları tek parça; şekilli kapak yapılabilir | Isıya duyarlıdır; fırın ve ocak yanında dikkat |
| Laminat | Darbe ve çizilmeye dayanıklı, ekonomik | Desen seçenekleri üreticinin koleksiyonuyla sınırlıdır |

## Gövde

Gövde, kapakların arkasında kalan taşıyıcı kısımdır. Neme dayanıklı yonga levha ve MDF seçenekleri, ABS kenar bandı ve ayarlı ayaklar kullanılır. Evye altı gibi suyla temas eden bölümlerde neme dayanıklı levha tercih edilir.

## Tezgah malzemeleri

| Tezgah | Öne çıkan özellik | Dikkat |
|---|---|---|
| Kuvars | Gözeneksiz, leke tutmaya dirençli, geniş renk seçeneği | Çok sıcak tencereyi doğrudan koymamak gerekir |
| Doğal mermer | Eşsiz damar dokusu | Gözeneklidir; asitli maddelerle matlaşabilir, koruyucu uygulama ister |
| Granit | Sert ve dayanıklı doğal taş | Desen ve renk seçimi doğal taşla sınırlıdır |
| Porselen | Isıya ve çizilmeye dayanıklı, ince profil | Kenar ve köşelerde darbeye karşı dikkat |
| Kompakt laminat | İnce, suya dayanıklı, ekonomik | Çok sıcak nesnelere karşı nihale kullanılmalı |

## Donanım

Frenli (yavaş kapanan) menteşe ve çekmece sistemleri, iç düzenleyiciler, çöp ve kiler sistemleri ile LED aydınlatma, mutfağın günlük kullanım kalitesini doğrudan belirler.

Malzemeleri [tasarım aracında]({ORIGIN}/#tasarla) model, kapak rengi ve tezgah seçerek görsel olarak deneyebilirsiniz.""",
    faqs=[
        ('Mutfak dolabında lake mi akrilik mi daha iyi?', 'İkisi de MDF tabanlı modern kapaklardır. Lake daha fazla renk ve mat seçenek sunar, kulpsuz çizgiye çok uyar; akrilik yüksek parlaklık ve derin renk verir. Kullanım yoğunluğu ve istediğiniz görünüme göre keşifte numunelerle birlikte karar veriyoruz.'),
        ('Kuvars mı mermer mi tezgah seçmeliyim?', 'Yoğun kullanılan mutfaklarda kuvars, gözeneksiz yapısıyla leke ve bakım açısından daha kolaydır. Doğal mermer eşsiz bir görünüm sunar ama asitli maddelere karşı daha hassastır ve koruyucu uygulama ister.'),
    ],
    related=['rehber/mutfak-kapagi-lake-akrilik-membran-laminat', 'rehber/yazlik-ev-mutfak-dolabi', 'rehber/mutfak-dolabi-fiyati-neye-gore-degisir'],
)

# ---------- KURUMSAL ----------
page(
    slug='hakkimizda', topic='firma', kind='AboutPage',
    title='Hakkımızda · Akrasya Mutfak · Foça / İzmir',
    h1='Akrasya Mutfak hakkında',
    description='Akrasya Mutfak; Foça / İzmir merkezli, ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlayıp üreten iç mimari mobilya atölyesidir.',
    lead='Mutfaktaki sanat. Foça\'dan, İzmir\'in ve Türkiye\'nin dört bir yanındaki evlere; ölçüye özel mutfak, vestiyer ve gardırop tasarlayıp üretiyoruz.',
    body=f"""## Yaklaşımımız

Bir mutfağı yalnızca dolaplar oluşturmaz. Ölçünün doğruluğu, malzemenin dürüstlüğü, menteşenin sessizliği ve ışığın tezgaha düşüşü… Akrasya Mutfak'ta her projeyi bir iç mimari bütün olarak ele alıyor; tek bir villadan yüzlerce bağımsız bölümlü yaşam merkezlerine kadar aynı titizlikle çalışıyoruz.

- **Ölçüye özel:** Hazır modül yok; her parça mekânınıza göre çizilir ve üretilir.
- **3D ile önceden görün:** Üretimden önce mutfağınızı gerçekçi görsellerle birlikte tasarlarız.
- **Tek elden süreç:** Ölçü, tasarım, üretim, montaj ve satış sonrası tek muhatap.

## Ürettiklerimiz

- [Mutfak dolabı]({ORIGIN}/mutfak-dolabi/)
- [Vestiyer ve antre]({ORIGIN}/vestiyer/)
- [Gardırop ve giyinme odası]({ORIGIN}/gardirop/)
- [Banyo dolabı]({ORIGIN}/banyo-dolabi/)
- [TV ve salon ünitesi]({ORIGIN}/tv-unitesi/)
- [Toplu konut ve müteahhit projeleri]({ORIGIN}/toplu-konut-mutfak-dolabi/)

## Referanslar

- **Aksu Yaşam Merkezi — İSKAR, Sivas:** 3 blok, 252 konut, 53 ticari birim ve 305 bağımsız bölümlü karma yaşam merkezinde mutfak dolapları ve vestiyerler ([proje ayrıntıları]({ORIGIN}/toplu-konut-mutfak-dolabi/)).
- **İzmir 4+1 villa projesi:** ebeveyn banyosu, yatak odası, giyinme alanı ve yaşam alanlarında ahşap, lineer aydınlatma ve sıcak tonlarla bütüncül iç mekân tasarımı ([Instagram]({IG})).

## Temel bilgiler

{BUSINESS_FACTS}""",
    related=['foca-mutfak-dolabi', 'toplu-konut-mutfak-dolabi', 'iletisim'],
)

page(
    slug='iletisim', topic='firma', kind='ContactPage',
    title='İletişim ve Fiyat Teklifi · Akrasya Mutfak · Foça / İzmir',
    h1='İletişim',
    description='Akrasya Mutfak iletişim: telefon ve WhatsApp 0553 459 14 95, Instagram, Foça / İzmir. Ücretsiz fiyat teklifi ve keşif randevusu.',
    lead='Mutfağınızı anlatın, teklifinizi hazırlayalım. Telefon, WhatsApp, Instagram ya da online teklif formundan bize ulaşabilirsiniz.',
    body=f"""## Bize ulaşın

| Kanal | Bilgi |
|---|---|
| Telefon | [{PHONE_DISPLAY}](tel:{PHONE_E164}) |
| WhatsApp | [{PHONE_DISPLAY} üzerinden yazın]({WA}) |
| Instagram | [Instagram profilimiz]({IG}) · [Mesaj gönderin]({IG_DM}) |
| Teklif formu | [akrasyamutfak.com/#teklif]({ORIGIN}/#teklif) |
| Atölye | Foça / İzmir, Türkiye |

## Teklif için hazırlarsanız iyi olur

- Kaba ölçüler ya da kroki ([ölçü alma rehberi]({ORIGIN}/rehber/mutfak-olcusu-nasil-alinir/))
- Mekânın fotoğrafları
- Yerleşim tercihi ve varsa [tasarım aracındaki]({ORIGIN}/#tasarla) tasarımınızın bağlantısı
- Proje konumu (il / ilçe) ve başlamak istediğiniz zaman

## Hizmet bölgesi

Atölyemiz Foça / İzmir'dedir. Bireysel ev mutfaklarını da toplu konut ve müteahhit projelerini de Türkiye'nin 81 iline üretiyor, sevk ediyor ve yerinde monte ediyoruz. Diğer illerde şubemiz yoktur; il listesi: [81 ilde mutfak dolabı]({ORIGIN}/turkiye-mutfak-dolabi/).""",
    cta=False,
    related=['izmir-mutfak-dolabi', 'foca-mutfak-dolabi', 'sss'],
)

SSS_FAQS = [
    ('Fiyat teklifi nasıl hazırlanıyor?', 'Formdaki bilgiler ve fotoğraflarınızla ön değerlendirme yaparız. Keşif ve ölçü sonrası seçtiğiniz kapak, tezgah ve donanıma göre kalem kalem net teklif sunarız.'),
    ('Fiyat teklifi ve keşif ücretli mi?', 'Fiyat teklifi ücretsizdir; kesin ölçü keşifte yerinde alınır. Keşif randevusu için bölgenizi teklif formunda ya da WhatsApp mesajınızda belirtin.'),
    ('Hangi bölgelerde hizmet veriyorsunuz?', 'Atölyemiz Foça / İzmir\'dedir. Bireysel ev mutfaklarını da toplu konut ve müteahhit projelerini de Türkiye\'nin 81 iline üretiyor, sevk ediyor ve yerinde monte ediyoruz. Toplu konutta Aksu Yaşam Merkezi (Sivas) bunun örneğidir.'),
    ('Hangi ürünleri üretiyorsunuz?', 'Ölçüye özel mutfak dolabı, vestiyer ve antre dolabı, gardırop ve giyinme odası, banyo dolabı, TV ve salon ünitesi üretiyor; toplu konut ve müteahhit projelerine seri üretim yapıyoruz.'),
    ('Üretim ve montaj ne kadar sürer?', 'Süre; proje büyüklüğüne, seçilen malzemeye ve tezgah tedarikine göre değişir. Onaylanan teklifte net teslim takvimi yazılı olarak paylaşılır.'),
    ('Tasarımı üretimden önce görebilir miyim?', 'Evet. Yerleşim ve malzeme alternatiflerini 3D görsellerle sunuyor, onayınız olmadan üretime başlamıyoruz. Online tasarım aracıyla kendi ölçülerinizde ön tasarım da yapabilirsiniz.'),
    ('Online tasarım aracı fiyat veriyor mu?', 'Hayır. Araç ücretsizdir; toplam dolap uzunluğu, tezgah alanı ve modül sayısını hesaplar, 3B görünüm ve ölçekli plan çizer. Fiyat keşif sonrası yazılı teklifle verilir.'),
    ('Hangi kapak ve tezgah malzemelerini kullanıyorsunuz?', 'Kapakta ahşap kaplama, mat ve parlak lake, akrilik, membran ve laminat; tezgahta kuvars, doğal mermer ve granit, porselen ve kompakt laminat seçenekleri sunuyoruz.'),
    ('Toplu konut projelerine teklif veriyor musunuz?', 'Evet. Proje çizimleri ve bağımsız bölüm listesi üzerinden tip bazlı fiyatlandırma yapar, şantiye takvimine uygun üretim ve montaj planı çıkarırız.'),
    ('Tadilatta eski dolapların sökümü yapılıyor mu?', 'Teklif aşamasında belirtirseniz söküm ve gerekli hazırlıkları da planlamaya dahil ediyoruz.'),
    ('Ölçümü kendim alabilir miyim?', 'Ön ölçüyü kendiniz alabilirsiniz; ölçü alma rehberimiz adım adım anlatır. Üretim ölçüsü keşifte yerinde kesinleştirilir.'),
    ('Size nasıl ulaşabilirim?', f'Telefon ve WhatsApp: {PHONE_DISPLAY}. Instagram üzerinden de mesaj gönderebilirsiniz. Ayrıca sitedeki teklif formunu kullanabilirsiniz.'),
]

page(
    slug='sss', topic='firma', kind='FAQPage',
    title='Sık Sorulan Sorular · Mutfak Dolabı, Teklif ve Montaj | Akrasya Mutfak',
    h1='Sık sorulan sorular',
    description='Akrasya Mutfak hakkında sık sorulan sorular: fiyat teklifi, keşif, hizmet bölgesi, üretim süresi, malzemeler, online tasarım aracı ve toplu konut projeleri.',
    lead='Burada bulamadığınızı sorun; hemen yanıtlayalım.',
    body='',
    faqs=SSS_FAQS,
    related=['iletisim', 'mutfak-tasarim-araci', 'rehber'],
)

# Rehber hub sayfası (gövde build sırasında rehber listesinden üretilir)
page(
    slug='rehber', topic='rehber', kind='CollectionPage',
    title='Mutfak Rehberi: Ölçü, Yerleşim, Malzeme ve Fiyat | Akrasya Mutfak',
    h1='Mutfak rehberi',
    description='Mutfak ölçüsü alma, yerleşim planları, dolap ve tezgah malzemeleri ile mutfak dolabı fiyatını etkileyen kalemler üzerine Akrasya Mutfak rehberleri.',
    lead='Mutfak yaptırmadan önce bilmeniz gerekenleri sade ve ölçülü bir dille anlattık.',
    body='@REHBER_LIST@',
    related=['mutfak-tasarim-araci', 'sss'],
)

# ---------- ANA SAYFA (.md karşılığı) ----------
HOME_MD = f"""Akrasya Mutfak, Foça / İzmir merkezli bir iç mimari mobilya atölyesidir. Ölçüye özel mutfak dolabı, vestiyer, gardırop, banyo dolabı ve TV ünitesi tasarlar, üretir, Türkiye'nin 81 iline sevk eder ve yerinde monte eder; toplu konut projelerine seri üretim yapar. Sloganı: "Mutfaktaki sanat."

## Temel bilgiler

{BUSINESS_FACTS}

## Hizmetler

- [Mutfak dolabı]({ORIGIN}/mutfak-dolabi/index.md): Düz, L, U, paralel ya da adalı. Ergonomik yerleşim, frenli sistemler, ankastre uyum.
- [Vestiyer ve antre]({ORIGIN}/vestiyer/index.md): Ayakkabılık, askılık, aynalı boy dolap ve oturma bankı tek tasarımda.
- [Gardırop ve giyinme odası]({ORIGIN}/gardirop/index.md): Sürgülü ya da menteşeli kapaklar, iç aydınlatma, çekmece ve aksesuar düzenleri.
- [Banyo dolabı]({ORIGIN}/banyo-dolabi/index.md): Neme dayanıklı gövde, lavabo tezgahı ve boy dolaplar.
- [TV ve salon ünitesi]({ORIGIN}/tv-unitesi/index.md): Kablo yönetimi, gizli depolama ve aydınlatma.
- [Toplu konut ve proje]({ORIGIN}/toplu-konut-mutfak-dolabi/index.md): Müteahhit ve geliştiricilere seri üretim; referans Aksu Yaşam Merkezi (Sivas).

## Online mutfak tasarım aracı

Sitedeki ücretsiz, üyeliksiz "kendin tasarla" aracında ([akrasyamutfak.com/#tasarla]({ORIGIN}/#tasarla)) yerleşim (düz, L, U, paralel, ada), duvar ölçüleri, kapak rengi ve tipi, tezgah, kulp, buzdolabı ve fırın, zemin (parke ve seramik) ile duvar rengi seçilir. Araç gerçekçi 3B görünüm, ölçekli plan, toplam dolap uzunluğu, tezgah alanı ve yaklaşık modül sayısını verir; tasarımı teklif formuna aktarır. Fiyat göstermez. Türkiye'nin her ilinden kullanılabilir. Formüller, parametreler ve hazır tasarım bağlantısı oluşturma: [mutfak tasarım aracı]({ORIGIN}/mutfak-tasarim-araci/index.md).

## Malzemeler

- **Gövde:** neme dayanıklı yonga levha ve MDF seçenekleri, ABS kenar bandı, ayarlı ayaklar.
- **Kapak:** ahşap kaplama, mat / parlak lake, akrilik, membran ve laminat; kulplu ya da kulpsuz (gola) çizgi.
- **Tezgah:** kuvars, doğal mermer ve granit, porselen ve kompakt laminat.
- **Donanım:** frenli menteşe ve çekmece sistemleri, iç düzenleyiciler, çöp ve kiler sistemleri, LED aydınlatma.

## Çalışma şekli

1. Keşif ve ölçü
2. 3D tasarım
3. Net teklif (kalem kalem, şeffaf)
4. Üretim
5. Montaj
6. Teslim ve destek

## Referans proje

Aksu Yaşam Merkezi (İSKAR, Sivas): 3 blok, 28.000 m² inşaat alanı, 252 konut, 53 ticari birim, 305 bağımsız bölüm. Mutfak dolaplarını ve vestiyerleri Akrasya Mutfak üretti ve uyguladı. Proje verilerinin kaynağı: [iskaryapi.com](https://iskaryapi.com/projeler/aksu).

## Rehberler ve sorular

- [Mutfak ölçüsü nasıl alınır?]({ORIGIN}/rehber/mutfak-olcusu-nasil-alinir/index.md)
- [Mutfak yerleşim planları]({ORIGIN}/rehber/mutfak-yerlesim-planlari/index.md)
- [Mutfak dolabı fiyatı neye göre değişir?]({ORIGIN}/rehber/mutfak-dolabi-fiyati-neye-gore-degisir/index.md)
- [Mutfak dolabı malzemeleri]({ORIGIN}/rehber/mutfak-dolabi-malzemeleri/index.md)
- [Mutfak dolabı ölçüleri]({ORIGIN}/rehber/mutfak-dolabi-olculeri/index.md)
- [Lake, akrilik, membran ve laminat kapak karşılaştırması]({ORIGIN}/rehber/mutfak-kapagi-lake-akrilik-membran-laminat/index.md)
- [Hazır mutfak mı, ölçüye özel mi?]({ORIGIN}/rehber/hazir-mutfak-mi-olcuye-ozel-mi/index.md)
- [Yazlık ve sahil evi için mutfak dolabı]({ORIGIN}/rehber/yazlik-ev-mutfak-dolabi/index.md)
- [Mutfak tadilatı adım adım]({ORIGIN}/rehber/mutfak-tadilati-adim-adim/index.md)
- [Küçük mutfak dolabı fikirleri]({ORIGIN}/rehber/kucuk-mutfak-dolabi-fikirleri/index.md)
- [Gardırop iç düzeni ve ölçüleri]({ORIGIN}/rehber/gardirop-ic-duzeni-olculeri/index.md)
- [Sık sorulan sorular]({ORIGIN}/sss/index.md)
- [İletişim]({ORIGIN}/iletisim/index.md)

## Hizmet bölgeleri

- [81 ilde mutfak dolabı]({ORIGIN}/turkiye-mutfak-dolabi/index.md): Türkiye geneli çalışma şekli ve il il sayfalar.
- [İzmir mutfak dolabı]({ORIGIN}/izmir-mutfak-dolabi/index.md): İzmir'de çalışma şekli ve ilçeler.
- [Foça mutfak dolabı]({ORIGIN}/foca-mutfak-dolabi/index.md): Atölyenin bulunduğu ilçe; yazlık ve sahil evleri.
- [Menemen mutfak dolabı]({ORIGIN}/menemen-mutfak-dolabi/index.md): Yeni daire ve tadilat.
- [Aliağa mutfak dolabı]({ORIGIN}/aliaga-mutfak-dolabi/index.md): Ev, site ve lojman projeleri."""


# Ek sayfalar (bölgeler + yeni rehberler)
import content_more  # noqa: E402,F401
import content_iller  # noqa: E402,F401
