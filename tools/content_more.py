# -*- coding: utf-8 -*-
"""Ek içerik: hizmet bölgesi sayfaları ve yeni rehberler (site_content.py sonunda yüklenir).

Kurallar: fiyat, süre garantisi, kuruluş yılı, adres gibi doğrulanmamış bilgi yazılmaz.
Ölçüler "sık kullanılan genel değer" olarak verilir; kesin ölçü keşifte belirlenir.
"""
import site_content as C
from site_content import ORIGIN, WA, PHONE_DISPLAY, PHONE_E164, page

O = ORIGIN

# ====================================================================== BÖLGELER
page(
    slug='izmir-mutfak-dolabi', topic='bolge', kind='Service', service='İzmir ölçüye özel mutfak dolabı',
    area=[{'@type': 'City', 'name': 'İzmir'}, {'@type': 'City', 'name': 'Foça'}, {'@type': 'City', 'name': 'Menemen'}, {'@type': 'City', 'name': 'Aliağa'}],
    title='İzmir Mutfak Dolabı · Ölçüye Özel Üretim ve Montaj | Akrasya Mutfak',
    h1='İzmir ölçüye özel mutfak dolabı',
    description='İzmir\'de ölçüye özel mutfak dolabı, vestiyer ve gardırop: Foça atölyesinde üretim, yerinde ölçü, 3D tasarım ve montaj. Ücretsiz online tasarım aracı ve teklif.',
    lead='Akrasya Mutfak, İzmir\'in kuzeyindeki Foça\'da bulunan atölyesinde ölçüye özel mutfak dolabı üretir. Keşif, tasarım, üretim ve montajı tek elden yürütür; İzmir\'in tüm ilçelerine ve Türkiye\'nin diğer illerine hizmet verir.',
    image=('/assets/cfg/japandi-kum-krem.webp', 'Kum rengi kapaklı, açık meşe detaylı ve krem tezgahlı L mutfak (temsili görsel)'),
    body=f"""## İzmir'de nasıl çalışıyoruz?

1. **Ön görüşme:** [Teklif formu]({O}/#teklif), [WhatsApp]({WA}) ya da [{PHONE_DISPLAY}](tel:{PHONE_E164}) üzerinden ölçü ve fotoğraflarınızı alırız. İsterseniz önce [mutfak tasarım aracında]({O}/#tasarla) kendi ölçülerinizle ön tasarım yapabilirsiniz.
2. **Keşif ve kesin ölçü:** Mekânı yerinde ölçer; tesisat, kolon, pencere ve duvar gönyesini kontrol ederiz.
3. **3D tasarım ve yazılı teklif:** Yerleşim, kapak, tezgah ve donanım seçimleri netleşir; teklif kalem kalem verilir.
4. **Atölyede üretim:** Gövde ve kapaklar Foça atölyesinde ölçünüze göre üretilir.
5. **Montaj ve tezgah:** Dolaplar monte edilir; taş tezgahlarda tezgah ölçüsü montajdan sonra alınır.
6. **Teslim ve destek:** Ayar, kontrol ve teslim.

## Hizmet verdiğimiz bölgeler

| Bölge | Not |
|---|---|
| [Foça]({O}/foca-mutfak-dolabi/) | Atölyemizin bulunduğu ilçe; Eski Foça ve Yeni Foça dahil |
| [Menemen]({O}/menemen-mutfak-dolabi/) | Foça'nın komşu ilçesi; yeni konut projeleri ve tadilat |
| [Aliağa]({O}/aliaga-mutfak-dolabi/) | Foça'nın komşu ilçesi; konut, site ve lojman projeleri |
| İzmir'in diğer ilçeleri | Ölçü ve fotoğrafla ön değerlendirme, ardından keşif |
| Türkiye geneli | [81 ile bireysel mutfak]({O}/turkiye-mutfak-dolabi/) ve [toplu konut projeleri]({O}/toplu-konut-mutfak-dolabi/) |

## Neler üretiyoruz?

- [Mutfak dolabı]({O}/mutfak-dolabi/): düz, L, U, paralel ve adalı yerleşim.
- [Vestiyer ve antre dolabı]({O}/vestiyer/), [gardırop ve giyinme odası]({O}/gardirop/).
- [Banyo dolabı]({O}/banyo-dolabi/) ve [TV / salon ünitesi]({O}/tv-unitesi/).

## İzmir'de mutfak yaptırırken nelere dikkat edilmeli?

- **Nem:** Kıyı ilçelerinde ve zemin katlarda lavabo altı ve bulaşık makinesi çevresinde neme dayanıklı gövde ve tam kenar bandı tercih edilmelidir. Ayrıntı: [yazlık ve sahil evi mutfağı rehberi]({O}/rehber/yazlik-ev-mutfak-dolabi/).
- **Ölçü:** Duvarları üç yükseklikte ölçüp en küçük değeri kullanın. Ayrıntı: [mutfak ölçüsü nasıl alınır]({O}/rehber/mutfak-olcusu-nasil-alinir/).
- **Teklif karşılaştırma:** Aynı ölçü, aynı gövde malzemesi, aynı kapak ve aynı donanım markasıyla karşılaştırın. Ayrıntı: [mutfak dolabı fiyatı neye göre değişir]({O}/rehber/mutfak-dolabi-fiyati-neye-gore-degisir/).""",
    faqs=[
        ('İzmir\'in hangi ilçelerine mutfak dolabı yapıyorsunuz?', 'Atölyemiz Foça\'dadır. Foça, Menemen ve Aliağa başta olmak üzere İzmir\'in tüm ilçelerine hizmet veriyoruz; ölçü ve fotoğrafla ön değerlendirme yapıp keşfe geliyoruz. İzmir dışındaki illere de üretim, sevkiyat ve montaj yapıyoruz.'),
        ('İzmir\'de mutfak dolabı fiyatı ne kadar?', 'Sabit bir metre fiyatı vermiyoruz; fiyat ölçüye, gövde ve kapak malzemesine, tezgaha ve donanıma göre değişir. Keşif ve ölçü sonrası ücretsiz, kalem kalem yazılı teklif veriyoruz.'),
        ('Keşif ücretli mi?', 'Fiyat teklifi ücretsizdir. Keşif randevusu ve kapsamı için telefon veya WhatsApp üzerinden bilgi alabilirsiniz.'),
    ],
    related=['foca-mutfak-dolabi', 'menemen-mutfak-dolabi', 'aliaga-mutfak-dolabi', 'mutfak-dolabi', 'turkiye-mutfak-dolabi'],
)

page(
    slug='foca-mutfak-dolabi', topic='bolge', kind='Service', service='Foça ölçüye özel mutfak dolabı', parent='izmir-mutfak-dolabi',
    area=[{'@type': 'City', 'name': 'Foça'}],
    title='Foça Mutfak Dolabı · Yerel Atölyede Ölçüye Özel Üretim | Akrasya Mutfak',
    h1='Foça mutfak dolabı',
    description='Foça\'da ölçüye özel mutfak dolabı, vestiyer ve gardırop: yerel atölyede üretim, yerinde ölçü ve montaj. Yazlık ve sahil evleri için neme dayanıklı çözümler. Ücretsiz teklif.',
    lead='Atölyemiz Foça\'da. Eski Foça, Yeni Foça ve çevre köylerdeki ev ve yazlıklar için mutfak dolabını yerinde ölçüp atölyede üretiyor, kendimiz monte ediyoruz.',
    image=('/assets/cfg/modern-mavi-beyaz.webp', 'Lacivert kapaklı ve beyaz mermer tezgahlı modern mutfak (temsili görsel)'),
    body=f"""## Neden yerel atölye?

- **Tek muhatap:** Ölçü, tasarım, üretim ve montaj aynı ekipte; sorumluluk dağılmaz.
- **Yerinde kontrol:** Keşif, montaj ve sonraki ayarlar için aynı ilçedeyiz.
- **Ölçüye göre üretim:** Hazır modül yerine her parça mekânınıza göre üretilir; eski binalardaki gönyesiz köşe, kolon ve kirişlere göre çözüm geliştirilir.

## Foça'daki evler için öneriler

Foça bir kıyı ilçesi; birçok ev yazlık olarak kullanılıyor ve uzun süre kapalı kalabiliyor. Bu nedenle:

- **Neme dayanıklı gövde** ve tüm kenarlarda **ABS kenar bandı** tercih edin; özellikle lavabo altı ve bulaşık makinesi yanında.
- **Lavabo altına** su sızıntısına karşı koruyucu taban düşünün.
- **Donanımda** paslanmaya dayanıklı menteşe ve ray seçin.
- **Kapalı dönemlerde** dolap kapaklarını aralık bırakmak ve mutfağı havalandırmak küf ve koku riskini azaltır.

Ayrıntılı liste: [yazlık ve sahil evi için mutfak dolabı]({O}/rehber/yazlik-ev-mutfak-dolabi/).

## Foça'da hizmetlerimiz

- [Mutfak dolabı]({O}/mutfak-dolabi/): düz, L, U, paralel ve adalı.
- [Vestiyer]({O}/vestiyer/), [gardırop]({O}/gardirop/), [banyo dolabı]({O}/banyo-dolabi/) ve [TV ünitesi]({O}/tv-unitesi/).
- Tadilat: eski dolapların sökümü teklif aşamasında belirtilirse planlamaya dahil edilir. Adımlar: [mutfak tadilatı rehberi]({O}/rehber/mutfak-tadilati-adim-adim/).

## Hemen başlayın

Duvar ölçülerinizi [mutfak tasarım aracına]({O}/#tasarla) girip planı ve 3B görünümü görün, tasarımı tek tıkla teklif formuna aktarın.""",
    faqs=[
        ('Foça\'da atölyeniz var mı?', 'Evet. Akrasya Mutfak\'ın atölyesi Foça\'dadır; mutfak dolapları burada ölçüye göre üretilir ve ekibimiz tarafından monte edilir.'),
        ('Yazlık evim için hangi malzemeyi seçmeliyim?', 'Kapalı kalan ve nem alan yazlıklarda neme dayanıklı gövde, tüm kenarlarda ABS kenar bandı ve paslanmaya dayanıklı donanım öneriyoruz. Kapak olarak lake, laminat veya akrilik uygundur; ahşap kaplama daha düzenli bakım ister.'),
        ('Eski Foça ve Yeni Foça\'ya hizmet veriyor musunuz?', 'Evet. Foça merkez, Eski Foça, Yeni Foça ve çevresindeki ev ve yazlıklar için keşif, üretim ve montaj yapıyoruz.'),
    ],
    related=['izmir-mutfak-dolabi', 'rehber/yazlik-ev-mutfak-dolabi', 'mutfak-dolabi', 'mutfak-tasarim-araci'],
)

page(
    slug='menemen-mutfak-dolabi', topic='bolge', kind='Service', service='Menemen ölçüye özel mutfak dolabı', parent='izmir-mutfak-dolabi',
    area=[{'@type': 'City', 'name': 'Menemen'}],
    title='Menemen Mutfak Dolabı · Ölçüye Özel Üretim ve Montaj | Akrasya Mutfak',
    h1='Menemen mutfak dolabı',
    description='Menemen\'de yeni daire ve tadilat için ölçüye özel mutfak dolabı, vestiyer ve gardırop. Komşu ilçe Foça\'daki atölyede üretim, yerinde ölçü ve montaj. Ücretsiz teklif.',
    lead='Menemen, atölyemizin bulunduğu Foça\'nın komşu ilçesi. Yeni teslim edilen dairelerde mutfağı ve vestiyeri baştan kurmak ya da eski mutfağı yenilemek için ölçüye özel üretim yapıyoruz.',
    image=('/assets/cfg/shaker-antrasit-beyaz.webp', 'Antrasit çerçeve kapaklı ve beyaz tezgahlı klasik shaker mutfak (temsili görsel)'),
    body=f"""## Yeni dairede mutfak

Yeni teslim edilen dairelerde mutfak çoğu zaman boştur ya da standart bir dolapla gelir. Ölçüye özel üretimde:

- Tesisat noktaları (su, gider, doğalgaz, priz) **dolap planına göre** kontrol edilir; gerekiyorsa taşınması montajdan önce planlanır.
- Tavana kadar üst dolap ya da boy dolapla **depolama alanı** artırılır.
- Mutfakla birlikte **vestiyer, gardırop ve banyo dolabı** aynı malzeme ve renk diliyle üretilebilir.

## Tadilat

Eski dolapların sökümü, tesisat düzenlemesi, montaj ve tezgah sırası için [mutfak tadilatı adım adım]({O}/rehber/mutfak-tadilati-adim-adim/) rehberine bakın. Söküm teklif aşamasında belirtilirse planlamaya dahil edilir.

## Hazır mutfak mı, ölçüye özel mi?

Standart ölçülü ve düz bir duvar için hazır modül işinizi görebilir; köşe, kolon, eğik duvar ya da tavana kadar depolama gerekiyorsa ölçüye özel üretim alanı daha verimli kullanır. Karşılaştırma: [hazır mutfak mı, ölçüye özel mi?]({O}/rehber/hazir-mutfak-mi-olcuye-ozel-mi/)

## Başlamak için

Duvar ölçülerinizi [tasarım aracına]({O}/#tasarla) girin ya da kroki ve fotoğraflarınızı [WhatsApp]({WA}) üzerinden gönderin.""",
    faqs=[
        ('Menemen\'e keşif ve montaj için geliyor musunuz?', 'Evet. Menemen, atölyemizin bulunduğu Foça\'nın komşu ilçesidir; keşif, montaj ve sonraki ayarlar için yerinde hizmet veriyoruz.'),
        ('Yeni dairede mutfak ve vestiyeri birlikte yaptırabilir miyim?', 'Evet. Mutfak, vestiyer, gardırop ve banyo dolabını aynı malzeme ve renk diliyle tek projede üretip monte edebiliyoruz.'),
    ],
    related=['izmir-mutfak-dolabi', 'rehber/hazir-mutfak-mi-olcuye-ozel-mi', 'vestiyer', 'mutfak-dolabi'],
)

page(
    slug='aliaga-mutfak-dolabi', topic='bolge', kind='Service', service='Aliağa ölçüye özel mutfak dolabı', parent='izmir-mutfak-dolabi',
    area=[{'@type': 'City', 'name': 'Aliağa'}],
    title='Aliağa Mutfak Dolabı · Ölçüye Özel Üretim ve Montaj | Akrasya Mutfak',
    h1='Aliağa mutfak dolabı',
    description='Aliağa\'da ev, site ve lojman projeleri için ölçüye özel mutfak dolabı, vestiyer ve gardırop. Komşu ilçe Foça\'daki atölyede üretim ve montaj. Ücretsiz teklif.',
    lead='Aliağa, atölyemizin bulunduğu Foça\'nın komşu ilçesi. Tek dairelerden site ve lojman projelerine kadar mutfak dolabını ölçüye göre üretip monte ediyoruz.',
    image=('/assets/cfg/mono-beyaz-siyah.webp', 'Beyaz kulpsuz kapaklı ve siyah tezgahlı monolit mutfak (temsili görsel)'),
    body=f"""## Bireysel projeler

Daireniz için mutfak, vestiyer, gardırop ve banyo dolabını ölçüye göre tasarlar, Foça atölyesinde üretir ve monte ederiz. Önce [tasarım aracında]({O}/#tasarla) yerleşimi deneyebilirsiniz.

## Site, lojman ve çok daireli projeler

Aynı tipte çok sayıda daire için standart detay, numune onayı ve blok blok uygulama takvimiyle seri üretim yapıyoruz:

- Proje çizimleri ve bağımsız bölüm listesi üzerinden **tip mutfak ve vestiyer** tasarımı.
- **Numune** ve malzeme onayı.
- İnşaat takvimine uygun **parti parti üretim ve montaj**.

Referans ve süreç: [toplu konut ve müteahhit projeleri]({O}/toplu-konut-mutfak-dolabi/). Bu projede Sivas'taki Aksu Yaşam Merkezi'nin mutfak dolaplarını ve vestiyerlerini ürettik ve uyguladık.

## Malzeme seçimi

Yoğun kullanılan mutfaklarda çizilmeye dayanıklı kapak (laminat, akrilik ya da lake) ve kuvars veya kompakt tezgah sık tercih edilir. Karşılaştırma: [lake, akrilik, membran ve laminat kapak]({O}/rehber/mutfak-kapagi-lake-akrilik-membran-laminat/).""",
    faqs=[
        ('Aliağa\'da toplu konut veya lojman projelerine teklif veriyor musunuz?', 'Evet. Proje çizimleri ve bağımsız bölüm listesi üzerinden tip mutfak ve vestiyer için birim ve toplam teklif hazırlıyoruz; numune onayı ve uygulama takvimiyle çalışıyoruz.'),
        ('Tek daire için de çalışıyor musunuz?', 'Evet. Aliağa\'daki tek daireler için de keşif, ölçüye özel üretim ve montaj yapıyoruz.'),
    ],
    related=['izmir-mutfak-dolabi', 'toplu-konut-mutfak-dolabi', 'rehber/mutfak-kapagi-lake-akrilik-membran-laminat', 'mutfak-dolabi'],
)

# ====================================================================== REHBERLER
page(
    slug='rehber/mutfak-dolabi-olculeri', topic='rehber', kind='Article',
    title='Mutfak Dolabı Ölçüleri: Standart Alt, Üst ve Boy Dolap Ölçüleri | Akrasya Mutfak',
    h1='Mutfak dolabı ölçüleri: alt, üst ve boy dolap',
    description='Standart mutfak dolabı ölçüleri: tezgah yüksekliği, alt dolap derinliği, üst dolap yüksekliği ve derinliği, tezgah ile üst dolap arası mesafe, boy dolap ve ankastre nişleri.',
    lead='Aşağıdaki değerler sektörde sık kullanılan genel ölçülerdir. Ölçüye özel üretimde bu değerler kullanıcının boyuna, cihazlara ve mekâna göre ayarlanır; kesin ölçü keşifte belirlenir.',
    body=f"""## Özet tablo

| Ölçü | Sık kullanılan değer | Not |
|---|---|---|
| Tezgah yüksekliği (zeminden) | 88–92 cm | Kullanıcının boyuna göre ayarlanabilir |
| Alt dolap gövde derinliği | 56–58 cm | Tezgah taşması ile toplam 60–62 cm |
| Tezgah derinliği | 60–62 cm | Adada iki yönlü kullanımda daha derin |
| Baza (süpürgelik) yüksekliği | 10–15 cm | Ayarlı ayakların önünü kapatır |
| Üst dolap derinliği | 30–35 cm | |
| Üst dolap yüksekliği | 70–90 cm | Tavana kadar dolapta daha yüksek |
| Tezgah ile üst dolap arası | 55–65 cm | Davlumbaz mesafesi için üreticinin değerine bakılır |
| Boy dolap yüksekliği | 210–240 cm | Tavana kadar uzatılabilir |
| Modül genişlikleri | 30, 40, 45, 50, 60, 80, 90 cm | Ölçüye özel üretimde ara ölçüler yapılabilir |

## Ankastre cihaz nişleri

| Cihaz | Sık kullanılan niş genişliği | Not |
|---|---|---|
| Bulaşık makinesi | 60 cm (dar model 45 cm) | Lavaboya yakın konumlanır |
| Ankastre fırın | 60 cm | Boy dolapta göz hizasına yakın yerleşim kullanımı kolaylaştırır |
| Ankastre buzdolabı | Cihaz modeline göre | Niş ölçüsü mutlaka cihazın montaj kılavuzundan alınır |
| Ocak | 60–90 cm | Yanlarda en az bir çalışma yüzeyi bırakılır |

## Ergonomi ölçüleri

- **Çalışma alanı:** Lavabo ile ocak arasında 60–90 cm kesintisiz tezgah, hazırlık için rahat bir alan sağlar.
- **Geçişler:** Paralel mutfakta iki sıra arasında ve ada çevresinde en az 90 cm, tercihen 100–120 cm geçiş bırakılır.
- **Ada oturma alanı:** Bar tabureli kullanımda diz boşluğu için yaklaşık 25–30 cm tezgah taşması.
- **Köşeler:** L ve U mutfakta köşe modülü, çekmece ve kapakların birbirini kesmemesi için ayrıca planlanır.

## Ölçüleri kendi mutfağınızda deneyin

[Mutfak tasarım aracı]({O}/#tasarla) duvar ölçülerinize göre toplam dolap uzunluğunu, tezgah alanını ve yaklaşık 60 cm'lik modül sayısını hesaplar; geçiş mesafeleri dar kalırsa uyarı verir. Hesap kuralları [araç sayfasında]({O}/mutfak-tasarim-araci/) açıklanmıştır.""",
    faqs=[
        ('Standart mutfak tezgah yüksekliği kaç cm?', 'Sık kullanılan değer zeminden 88–92 cm arasıdır. Ölçüye özel üretimde baza ve gövde yüksekliği ayarlanarak kullanıcının boyuna göre değiştirilebilir.'),
        ('Tezgah ile üst dolap arası kaç cm olmalı?', 'Genellikle 55–65 cm bırakılır. Ocak üstünde davlumbaz varsa, cihaz üreticisinin belirttiği en az mesafeye uyulmalıdır.'),
        ('Üst dolap derinliği kaç cm?', 'Üst dolaplar genellikle 30–35 cm derinliğinde yapılır; tezgahta çalışırken başa çarpmaması için alt dolaptan sığdır.'),
        ('Mutfak dolabı modül genişlikleri nelerdir?', 'Sık kullanılan modül genişlikleri 30, 40, 45, 50, 60, 80 ve 90 cm\'dir. Ölçüye özel üretimde duvar boyuna göre ara ölçüler yapılabilir.'),
    ],
    related=['rehber/mutfak-yerlesim-planlari', 'rehber/mutfak-olcusu-nasil-alinir', 'mutfak-tasarim-araci'],
)

page(
    slug='rehber/mutfak-kapagi-lake-akrilik-membran-laminat', topic='rehber', kind='Article',
    title='Lake mi, Akrilik mi, Membran mı? Mutfak Kapağı Karşılaştırması | Akrasya Mutfak',
    h1='Mutfak kapağı karşılaştırması: lake, akrilik, membran, laminat ve ahşap kaplama',
    description='Lake, akrilik, membran, laminat ve ahşap kaplama mutfak kapaklarının farkları: görünüm, çizilme ve darbe dayanımı, ısı ve neme karşı davranış, temizlik ve onarım.',
    lead='Kapak, mutfağın hem görünüşünü hem de günlük kullanımdaki dayanıklılığını belirler. Aşağıdaki karşılaştırma genel eğilimleri gösterir; aynı malzemenin kalitesi üreticiye ve uygulamaya göre değişir.',
    body=f"""## Karşılaştırma tablosu

| Kapak | Görünüm | Güçlü yanı | Dikkat edilecek nokta |
|---|---|---|---|
| **Lake** | Mat veya parlak, istenen renkte boya | Renk seçeneği geniş; küçük hasarlar rötuşlanabilir | Darbe ve sert çiziklere karşı özen ister |
| **Akrilik** | Yüksek parlaklık, derin renk | Parlak görünüm, kolay temizlik | Parlak yüzeyde parmak izi ve ince çizik görünür |
| **Membran** | MDF üzerine vakumla kaplanan folyo; desen ve renk seçeneği | Kenarsız tek parça görünüm | Fırın ve bulaşık makinesi yanında ısı ve buhar koruması gerekir |
| **Laminat (HPL)** | Mat veya dokulu yüzey | Çizilme ve darbeye dayanıklı | Kenar bandı kalitesi önemlidir |
| **Ahşap kaplama** | Doğal ahşap damarı | Sıcak, doğal görünüm | Düzenli bakım ister; doğrudan su ve güneşe karşı özen |
| **Melamin (suntalam)** | Desenli kaplı levha | Ekonomik | Kenar ve neme karşı daha hassas |

## Hangi durumda hangisi?

- **Çocuklu, yoğun kullanılan mutfak:** laminat veya mat lake.
- **Parlak, modern görünüm:** akrilik veya parlak lake.
- **Belirli bir renk tonu:** lake (renk kartelasından seçim).
- **Sıcak ve doğal görünüm:** ahşap kaplama; nemli bölgelerde lake veya laminatla birlikte kullanılabilir.
- **Kulpsuz (gola) tasarım:** lake, akrilik ve laminat sık tercih edilir.

## Kapak dışında neye bakmalı?

Kapak ne olursa olsun mutfağın ömrünü gövde malzemesi, kenar bandı ve donanım belirler. Gövde ve tezgah seçenekleri için [mutfak dolabı malzemeleri]({O}/rehber/mutfak-dolabi-malzemeleri/), fiyata etkisi için [mutfak dolabı fiyatı neye göre değişir]({O}/rehber/mutfak-dolabi-fiyati-neye-gore-degisir/) rehberine bakın.

Renk ve kapak tipini [tasarım aracında]({O}/#tasarla) beş kapak rengi ve dört model üzerinde deneyebilirsiniz.""",
    faqs=[
        ('Lake mi akrilik mi daha iyi?', 'İkisi farklı ihtiyaçlara uyar. Lake geniş renk seçeneği sunar ve küçük hasarlar rötuşlanabilir; akrilik yüksek parlaklık ve kolay temizlik sağlar ama parlak yüzeyde parmak izi ve ince çizik daha çok görünür.'),
        ('Membran kapak fırın yanında kullanılır mı?', 'Kullanılabilir, ancak fırın ve bulaşık makinesi yanında ısı ve buhar nedeniyle folyonun kalkmaması için ısı koruma profili ve doğru uygulama gerekir.'),
        ('En dayanıklı mutfak kapağı hangisi?', 'Çizilme ve darbe dayanımında laminat (HPL) kapaklar öne çıkar. Ancak dayanıklılık kenar bandı, gövde ve donanım kalitesine de bağlıdır.'),
    ],
    related=['rehber/mutfak-dolabi-malzemeleri', 'rehber/mutfak-dolabi-fiyati-neye-gore-degisir', 'mutfak-dolabi'],
)

page(
    slug='rehber/hazir-mutfak-mi-olcuye-ozel-mi', topic='rehber', kind='Article',
    title='Hazır Mutfak mı, Ölçüye Özel Mutfak Dolabı mı? | Akrasya Mutfak',
    h1='Hazır mutfak mı, ölçüye özel mutfak dolabı mı?',
    description='Hazır (modüler) mutfak dolabı ile ölçüye özel üretim arasındaki farklar: ölçü uyumu, depolama, malzeme seçimi, montaj ve hangi durumda hangisinin mantıklı olduğu.',
    lead='Hazır mutfaklar standart modüllerden oluşur; ölçüye özel mutfak ise mekâna göre tasarlanıp üretilir. Doğru seçim; duvarınıza, bütçenize ve beklentinize bağlıdır.',
    body=f"""## Farklar

| Konu | Hazır (modüler) mutfak | Ölçüye özel mutfak |
|---|---|---|
| Ölçü | Standart modül genişlikleri; aradaki boşluklar dolgu parçasıyla kapatılır | Her parça duvar ölçüsüne göre üretilir |
| Köşe, kolon, eğik duvar | Çözüm sınırlı | Mekâna göre özel çözüm |
| Tavana kadar depolama | Genellikle sabit yükseklik | Tavana kadar uzatılabilir |
| Malzeme ve renk | Katalogdaki seçenekler | Gövde, kapak, tezgah ve donanım ayrı ayrı seçilir |
| Teslim | Stoktaysa hızlı | Ölçü, tasarım ve üretim süreci gerekir |
| Montaj | Çoğu zaman ayrı hizmet | Ölçü, üretim ve montaj tek elden |

## Hazır mutfak ne zaman mantıklı?

- Duvar düz, köşeler gönyesinde ve ölçüler standart modüllere uyuyorsa.
- Kısa süreli kullanım (kiralık ev gibi) ya da hızlı çözüm gerekiyorsa.

## Ölçüye özel mutfak ne zaman mantıklı?

- L, U veya adalı yerleşim, köşe ve kolon gibi engeller varsa.
- Her santimetreyi depolamaya çevirmek, tavana kadar dolap istiyorsanız.
- Mutfakla birlikte vestiyer, gardırop ve banyo dolabında aynı malzeme dilini istiyorsanız.
- Belirli bir renk, kapak tipi ya da kulpsuz tasarım istiyorsanız.

## Karar vermeden önce

Duvar ölçülerinizi [mutfak tasarım aracına]({O}/#tasarla) girerek toplam dolap uzunluğunu ve modül sayısını görün. Ölçüler için [mutfak dolabı ölçüleri]({O}/rehber/mutfak-dolabi-olculeri/), maliyet kalemleri için [fiyat rehberine]({O}/rehber/mutfak-dolabi-fiyati-neye-gore-degisir/) bakın.""",
    faqs=[
        ('Ölçüye özel mutfak hazır mutfaktan daha mı pahalı?', 'Her zaman değil. Fiyatı asıl belirleyen gövde, kapak, tezgah ve donanım seçimidir. Ölçüye özel üretimde dolgu parçası ve boşluk kalmadığı için alan daha verimli kullanılır; karşılaştırmayı aynı malzeme ve donanımla yapmak gerekir.'),
        ('Hazır mutfak dolabı ölçüye göre kesilebilir mi?', 'Sınırlı ölçüde. Modüller genellikle sabit genişliktedir; aradaki boşluklar dolgu parçasıyla kapatılır. Köşe, kolon ve eğik duvar gibi durumlarda ölçüye özel üretim daha uygun sonuç verir.'),
    ],
    related=['mutfak-dolabi', 'rehber/mutfak-dolabi-olculeri', 'rehber/mutfak-dolabi-fiyati-neye-gore-degisir'],
)

page(
    slug='rehber/yazlik-ev-mutfak-dolabi', topic='rehber', kind='Article',
    title='Yazlık ve Sahil Evi İçin Mutfak Dolabı: Neme Dayanıklı Seçim | Akrasya Mutfak',
    h1='Yazlık ve sahil evi için mutfak dolabı',
    description='Deniz kenarındaki ve uzun süre kapalı kalan yazlık evlerde mutfak dolabı nasıl seçilir? Neme dayanıklı gövde, kenar bandı, donanım, havalandırma ve bakım önerileri.',
    lead='Kıyıdaki evlerde nem ve tuzlu hava, yazlıklarda ise uzun süre kapalı kalma, mutfak dolabını şehirdeki bir evden farklı zorlar. Foça gibi kıyı ilçelerinde çalışırken uyguladığımız seçimleri derledik.',
    body=f"""## Malzeme seçimi

- **Gövde:** Neme dayanıklı yonga levha veya MDF. Lavabo altı ve bulaşık makinesi çevresi en riskli bölgedir.
- **Kenar bandı:** Görünmeyen kenarlar dahil tüm kenarlarda ABS kenar bandı; açık kenar nemi içeri alır.
- **Kapak:** Lake, laminat ve akrilik neme karşı iyi sonuç verir. Ahşap kaplama sıcak bir görünüm sağlar ama düzenli bakım ister.
- **Tezgah:** Kuvars, porselen ve kompakt laminat su emmez; doğal taş tezgahta yüzey koruma (empregnasyon) önerilir.
- **Donanım:** Paslanmaya dayanıklı menteşe, ray ve kulp; tuzlu havada kalitesiz metal parçalar zamanla paslanabilir.

## Tasarım önerileri

- **Lavabo altı koruma:** Su sızıntısına karşı koruyucu taban ya da tepsi.
- **Havalandırma:** Buzdolabı ve fırın nişlerinde hava sirkülasyonu için boşluk.
- **Baza:** Zemin silinirken ıslanmaya karşı ayarlı ayak ve neme dayanıklı baza.
- **Açık raf yerine kapaklı dolap:** Kapalı dönemlerde toz ve nemden korur.

## Kapalı dönem bakımı

1. Ayrılmadan önce dolapları boşaltıp kurulayın; gıda bırakmayın.
2. Kapakları hafif aralık bırakın ya da nem alıcı kullanın.
3. Ana su vanasını kapatın; lavabo altını kontrol edin.
4. Döndüğünüzde mutfağı havalandırın, menteşe ve rayları kontrol edin.

## Yerinde ölçü

Kıyı evlerinde duvarlar ve zeminler zamanla nemden etkilenmiş olabilir; ölçü ve keşifte bu da kontrol edilir. Foça'daki hizmetimiz için [Foça mutfak dolabı]({O}/foca-mutfak-dolabi/) sayfasına bakın.""",
    faqs=[
        ('Deniz kenarındaki eve hangi mutfak dolabı malzemesi uygun?', 'Neme dayanıklı yonga levha veya MDF gövde, tüm kenarlarda ABS kenar bandı, lake/laminat/akrilik kapak, su emmeyen tezgah (kuvars, porselen, kompakt) ve paslanmaya dayanıklı donanım önerilir.'),
        ('Yazlıkta mutfak dolabı neden şişer veya küflenir?', 'Genellikle açık kalan kenarlardan nem girmesi, lavabo altındaki küçük sızıntılar ve uzun süre kapalı kalan evde havalandırma olmamasından. Tam kenar bandı, lavabo altı koruma ve kapalı dönem bakımı riski azaltır.'),
    ],
    related=['foca-mutfak-dolabi', 'rehber/mutfak-dolabi-malzemeleri', 'rehber/mutfak-kapagi-lake-akrilik-membran-laminat'],
)

page(
    slug='rehber/mutfak-tadilati-adim-adim', topic='rehber', kind='Article',
    title='Mutfak Tadilatı Adım Adım: Söküm, Tesisat, Dolap ve Tezgah Sırası | Akrasya Mutfak',
    h1='Mutfak tadilatı adım adım',
    description='Mutfak tadilatı hangi sırayla yapılır? Keşif, söküm, tesisat, duvar ve zemin, dolap montajı, tezgah ölçüsü, tezgah montajı, ankastre ve son kontroller.',
    lead='Mutfak tadilatında işlerin sırası; maliyeti, süreyi ve sonucu doğrudan etkiler. Aşağıdaki sıra genel bir yol haritasıdır; her projede keşifte netleştirilir.',
    body=f"""## Doğru sıra

1. **Keşif ve tasarım:** Ölçü alınır, yerleşim ve malzemeler seçilir, tesisatın nereye geleceği belirlenir.
2. **Söküm:** Eski dolaplar, tezgah ve gerekiyorsa fayanslar sökülür.
3. **Tesisat:** Su, gider ve elektrik noktaları yeni plana göre taşınır. Doğalgaz tesisatı yalnızca yetkili firma tarafından yapılmalıdır.
4. **Duvar ve zemin:** Sıva, boya ve zemin kaplaması dolaplardan önce tamamlanır.
5. **Dolap montajı:** Alt dolaplar terazilenir, üst ve boy dolaplar monte edilir.
6. **Tezgah ölçüsü:** Taş ve kuvars tezgahlarda kesin ölçü, alt dolaplar monte edildikten sonra alınır.
7. **Tezgah montajı:** Lavabo ve ocak kesimleriyle birlikte.
8. **Ankastre ve armatür:** Ocak, fırın, davlumbaz, bulaşık makinesi ve batarya bağlanır.
9. **Tezgah arası kaplama ve silikon:** Fayans, cam ya da tezgahla aynı malzeme.
10. **Kontrol ve teslim:** Kapak ayarları, çekmeceler, su kaçağı ve elektrik kontrolü.

## Sık yapılan hatalar

- Tesisatı dolap planı netleşmeden taşımak.
- Tezgah ölçüsünü dolaplar monte edilmeden aldırmak.
- Ankastre cihazları dolap siparişinden sonra seçmek; niş ölçüleri cihaza göre belirlenir.
- Priz sayısını ve yüksekliğini tezgah üstü cihazlara göre planlamamak.

## Tadilatta Akrasya Mutfak ne yapar?

Keşif, 3D tasarım, ölçüye özel dolap üretimi ve montajını yürütür; eski dolapların sökümü teklif aşamasında belirtilirse planlamaya dahil edilir. Tesisat ve tezgah adımlarının sırasını sizinle birlikte planlarız. Başlamak için duvar ölçülerinizi [tasarım aracına]({O}/#tasarla) girebilir ya da [teklif formunu]({O}/#teklif) doldurabilirsiniz.""",
    faqs=[
        ('Mutfak tadilatında önce dolap mı tezgah mı yapılır?', 'Önce alt dolaplar monte edilir, taş veya kuvars tezgahın kesin ölçüsü bundan sonra alınır; tezgah üretilip monte edildikten sonra ankastre cihazlar ve armatür bağlanır.'),
        ('Mutfak tadilatında tesisat ne zaman taşınır?', 'Dolap planı netleştikten sonra, duvar ve zemin işlerinden önce. Doğalgaz tesisatı yalnızca yetkili firma tarafından yapılmalıdır.'),
    ],
    related=['rehber/mutfak-olcusu-nasil-alinir', 'mutfak-dolabi', 'rehber/mutfak-dolabi-olculeri'],
)

page(
    slug='rehber/kucuk-mutfak-dolabi-fikirleri', topic='rehber', kind='Article',
    title='Küçük Mutfak Dolabı Fikirleri: Dar Mutfakta Depolama | Akrasya Mutfak',
    h1='Küçük mutfak dolabı fikirleri',
    description='Küçük ve dar mutfaklarda daha fazla depolama ve ferahlık için dolap fikirleri: tavana kadar üst dolap, köşe sistemleri, dar ankastre cihazlar, açık renk ve kulpsuz kapak.',
    lead='Küçük mutfakta her santimetre önemlidir. Ölçüye özel üretim, standart modüllerin bıraktığı boşlukları depolamaya çevirmenin en etkili yoludur.',
    body=f"""## Depolamayı artıran fikirler

- **Tavana kadar üst dolap:** Üst sıra az kullanılan eşyalar için ek depolama sağlar; tavanla dolap arasında toz tutan boşluk kalmaz.
- **Çekmeceli alt dolap:** Kapaklı dolaba göre arkadaki eşyaya ulaşmak kolaydır.
- **Köşe sistemleri:** L ve U mutfakta kör köşe, döner ya da çekilir köşe mekanizmasıyla kullanılabilir hale gelir.
- **Dar kiler dolabı:** 15–30 cm'lik boşluklar çekilir kiler veya baharatlık olur.
- **Lavabo altı düzenleyici:** Gider borusunun etrafına uygun çekmece ve çöp sistemi.
- **Baza çekmecesi:** Baza boşluğu tepsi ve düz eşyalar için kullanılabilir.

## Ferahlık için

- **Açık renk kapak** ve **kulpsuz (gola) çizgi** görsel kalabalığı azaltır.
- **Tezgah altı LED** çalışma yüzeyini aydınlatır, mutfağı daha geniş gösterir.
- **Dar ankastre cihazlar:** 45 cm bulaşık makinesi ve iki gözlü ocak tezgaha yer açar.
- **Tek duvar + ada yerine paralel ya da L** dar mekânlarda geçişi rahatlatır.

## Planınızı deneyin

Küçük mutfaklarda yerleşim seçimi belirleyicidir; [mutfak yerleşim planları]({O}/rehber/mutfak-yerlesim-planlari/) rehberine bakın ve duvar ölçülerinizi [tasarım aracına]({O}/#tasarla) girerek düz, L ve paralel seçenekleri karşılaştırın. Araç, geçişler dar kalırsa uyarı verir.""",
    faqs=[
        ('Küçük mutfakta hangi yerleşim daha iyi?', 'Mekâna bağlıdır. Tek duvarlı (düz) yerleşim en az alanı kaplar; köşesi olan mutfakta L yerleşim daha fazla tezgah sağlar. İki sıra arasında en az 90 cm geçiş kalıyorsa paralel yerleşim de uygundur.'),
        ('Küçük mutfakta üst dolap tavana kadar olmalı mı?', 'Depolama ihtiyacı varsa evet. Tavana kadar üst dolap ek alan sağlar ve dolap üstünde toz tutan boşluk bırakmaz; en üst sıra az kullanılan eşyalar için ayrılır.'),
    ],
    related=['rehber/mutfak-yerlesim-planlari', 'rehber/mutfak-dolabi-olculeri', 'mutfak-tasarim-araci'],
)

page(
    slug='rehber/gardirop-ic-duzeni-olculeri', topic='rehber', kind='Article',
    title='Gardırop İç Düzeni ve Ölçüleri: Askı, Raf, Çekmece | Akrasya Mutfak',
    h1='Gardırop iç düzeni ve ölçüleri',
    description='Gardırop ve giyinme odası için sık kullanılan ölçüler: gardırop derinliği, uzun ve kısa askı yüksekliği, raf aralığı, çekmece, sürgülü kapak ve giyinme odası geçişi.',
    lead='İyi bir gardırop, ölçüsü kadar iç düzeniyle de kullanışlı olur. Aşağıdaki değerler sık kullanılan genel ölçülerdir; ölçüye özel üretimde kıyafet tipinize göre ayarlanır.',
    body=f"""## Temel ölçüler

| Ölçü | Sık kullanılan değer | Not |
|---|---|---|
| Gardırop gövde derinliği | 58–60 cm | Askılı kıyafet için en az yaklaşık 55 cm iç derinlik |
| Sürgülü kapaklı gardırop derinliği | 60–65 cm | Kapak rayı için ek derinlik |
| Uzun askı bölmesi (elbise, palto) | 150–170 cm | |
| Kısa askı bölmesi (gömlek, ceket) | 90–110 cm | Üst üste iki kısa askı yapılabilir |
| Raf aralığı | 30–40 cm | Katlanmış kıyafet için |
| Çekmece yüksekliği | 15–25 cm | İç çamaşırı ve aksesuar için daha alçak |
| Ayakkabı rafı aralığı | 15–20 cm | Eğimli raf da kullanılabilir |
| Giyinme odası geçiş | en az 90 cm | İki tarafta dolap varsa daha geniş |

## İç düzen önerileri

- **Kullanım sıklığına göre yerleşim:** Günlük kıyafetler göz ve el hizasında; mevsimlik eşyalar en üstte.
- **Çekmeceler bel hizasında:** Eğilmeden kullanılır.
- **Aksesuar:** Kemer, kravat ve takı düzenleyicileri, pantolon askısı.
- **İç aydınlatma:** Kapak açıldığında yanan LED, koyu kıyafetleri seçmeyi kolaylaştırır.

## Kapak seçimi

Menteşeli kapak geniş açılır ve iç düzen tamamen görünür. Sürgülü kapak kapak açılım alanı gerektirmez, dar yatak odalarında tercih edilir. Ayrıntılar: [gardırop ve giyinme odası]({O}/gardirop/).""",
    faqs=[
        ('Gardırop derinliği kaç cm olmalı?', 'Menteşeli kapaklı gardıroplarda gövde derinliği genellikle 58–60 cm, sürgülü kapaklılarda ray için 60–65 cm\'dir. Askılı kıyafet için iç derinliğin en az yaklaşık 55 cm olması gerekir.'),
        ('Gardıropta uzun askı yüksekliği kaç cm?', 'Elbise ve palto için uzun askı bölmesi genellikle 150–170 cm, gömlek ve ceket için kısa askı 90–110 cm yapılır.'),
    ],
    related=['gardirop', 'vestiyer', 'rehber'],
)
