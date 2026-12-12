# -*- coding: utf-8 -*-
"""81 il sayfası + Türkiye merkez sayfası (site_content.py sonunda yüklenir).

Her il sayfası aynı gerçeği söyler: atölye Foça / İzmir'dedir, o ilde şube yoktur;
üretim Foça'da yapılır, ile sevk edilir ve yerinde monte edilir. Fiyat, süre, mesafe,
nakliye bedeli gibi doğrulanmamış bilgiler YAZILMAZ.
"""
from site_content import ORIGIN, WA, PHONE_DISPLAY, PHONE_E164, page

O = ORIGIN
HUB = 'turkiye-mutfak-dolabi'

# ad | coğrafi bölge | iklim sınıfı | öne çıkan ilçeler | yakın iller
RAW = """
Adana|Akdeniz|akdeniz|Seyhan, Çukurova, Yüreğir, Sarıçam, Ceyhan|Mersin, Niğde, Kayseri, Kahramanmaraş, Osmaniye, Hatay
Adıyaman|Güneydoğu Anadolu|gdogu|Merkez, Kâhta, Besni, Gölbaşı|Malatya, Kahramanmaraş, Gaziantep, Şanlıurfa, Diyarbakır
Afyonkarahisar|Ege|ic|Merkez, Sandıklı, Dinar, Bolvadin, Emirdağ|Kütahya, Eskişehir, Konya, Isparta, Burdur, Denizli, Uşak
Ağrı|Doğu Anadolu|dogu|Merkez, Doğubayazıt, Patnos, Diyadin|Kars, Iğdır, Van, Bitlis, Muş, Erzurum
Aksaray|İç Anadolu|ic|Merkez, Ortaköy, Eskil, Güzelyurt|Ankara, Kırşehir, Nevşehir, Niğde, Konya
Amasya|Karadeniz|ic|Merkez, Merzifon, Suluova, Taşova|Samsun, Tokat, Yozgat, Çorum
Ankara|İç Anadolu|ic|Çankaya, Keçiören, Yenimahalle, Etimesgut, Mamak, Sincan|Bolu, Çankırı, Kırıkkale, Kırşehir, Aksaray, Konya, Eskişehir
Antalya|Akdeniz|akdeniz|Muratpaşa, Konyaaltı, Kepez, Alanya, Manavgat, Kaş|Muğla, Burdur, Isparta, Konya, Karaman, Mersin
Ardahan|Doğu Anadolu|dogu|Merkez, Göle, Çıldır, Posof|Artvin, Erzurum, Kars
Artvin|Karadeniz|karadeniz|Merkez, Hopa, Arhavi, Borçka|Rize, Erzurum, Ardahan
Aydın|Ege|akdeniz|Efeler, Kuşadası, Didim, Nazilli, Söke|İzmir, Manisa, Denizli, Muğla
Balıkesir|Marmara|marmara|Altıeylül, Karesi, Bandırma, Edremit, Ayvalık, Burhaniye|Çanakkale, Bursa, Kütahya, Manisa, İzmir
Bartın|Karadeniz|karadeniz|Merkez, Amasra, Ulus, Kurucaşile|Zonguldak, Karabük, Kastamonu
Batman|Güneydoğu Anadolu|gdogu|Merkez, Kozluk, Sason, Beşiri|Diyarbakır, Muş, Bitlis, Siirt, Mardin
Bayburt|Karadeniz|dogu|Merkez, Aydıntepe, Demirözü|Trabzon, Rize, Gümüşhane, Erzincan, Erzurum
Bilecik|Marmara|marmara|Merkez, Bozüyük, Söğüt, Osmaneli|Bursa, Kütahya, Eskişehir, Bolu, Sakarya
Bingöl|Doğu Anadolu|dogu|Merkez, Genç, Solhan, Karlıova|Erzincan, Erzurum, Muş, Diyarbakır, Elazığ, Tunceli
Bitlis|Doğu Anadolu|dogu|Merkez, Tatvan, Ahlat, Güroymak|Muş, Ağrı, Van, Siirt, Batman
Bolu|Karadeniz|ic|Merkez, Gerede, Mudurnu, Mengen|Düzce, Zonguldak, Karabük, Çankırı, Ankara, Eskişehir, Bilecik, Sakarya
Burdur|Akdeniz|ic|Merkez, Bucak, Gölhisar, Yeşilova|Antalya, Isparta, Afyonkarahisar, Denizli, Muğla
Bursa|Marmara|marmara|Nilüfer, Osmangazi, Yıldırım, Mudanya, İnegöl, Gemlik|Balıkesir, Kütahya, Bilecik, Sakarya, Kocaeli, Yalova
Çanakkale|Marmara|marmara|Merkez, Biga, Çan, Gelibolu, Ayvacık, Bozcaada|Balıkesir, Edirne, Tekirdağ
Çankırı|İç Anadolu|ic|Merkez, Çerkeş, Ilgaz, Şabanözü|Ankara, Bolu, Karabük, Kastamonu, Çorum, Kırıkkale
Çorum|Karadeniz|ic|Merkez, Sungurlu, Osmancık, İskilip|Sinop, Samsun, Amasya, Yozgat, Kırıkkale, Çankırı, Kastamonu
Denizli|Ege|ic|Pamukkale, Merkezefendi, Çivril, Acıpayam|Aydın, Manisa, Uşak, Afyonkarahisar, Burdur, Muğla
Diyarbakır|Güneydoğu Anadolu|gdogu|Bağlar, Kayapınar, Yenişehir, Sur, Ergani, Bismil|Elazığ, Bingöl, Muş, Batman, Mardin, Şanlıurfa, Adıyaman, Malatya
Düzce|Karadeniz|karadeniz|Merkez, Akçakoca, Kaynaşlı, Gölyaka|Sakarya, Bolu, Zonguldak
Edirne|Marmara|marmara|Merkez, Keşan, Uzunköprü, İpsala, Enez|Kırklareli, Tekirdağ, Çanakkale
Elazığ|Doğu Anadolu|dogu|Merkez, Kovancılar, Karakoçan, Sivrice|Malatya, Erzincan, Tunceli, Bingöl, Diyarbakır
Erzincan|Doğu Anadolu|dogu|Merkez, Tercan, Üzümlü, Kemaliye|Sivas, Giresun, Gümüşhane, Bayburt, Erzurum, Bingöl, Tunceli, Elazığ, Malatya
Erzurum|Doğu Anadolu|dogu|Yakutiye, Palandöken, Aziziye, Oltu, Pasinler|Rize, Artvin, Ardahan, Kars, Ağrı, Muş, Bingöl, Erzincan, Bayburt
Eskişehir|İç Anadolu|ic|Odunpazarı, Tepebaşı, Sivrihisar, Çifteler|Bilecik, Bolu, Ankara, Konya, Afyonkarahisar, Kütahya
Gaziantep|Güneydoğu Anadolu|gdogu|Şahinbey, Şehitkamil, Nizip, İslahiye|Kilis, Hatay, Osmaniye, Kahramanmaraş, Adıyaman, Şanlıurfa
Giresun|Karadeniz|karadeniz|Merkez, Bulancak, Espiye, Görele, Tirebolu|Trabzon, Gümüşhane, Erzincan, Sivas, Ordu
Gümüşhane|Karadeniz|dogu|Merkez, Kelkit, Şiran, Torul|Trabzon, Bayburt, Erzincan, Giresun
Hakkâri|Doğu Anadolu|dogu|Merkez, Yüksekova, Şemdinli, Çukurca|Şırnak, Van
Hatay|Akdeniz|akdeniz|Antakya, Defne, İskenderun, Dörtyol, Samandağ, Arsuz|Adana, Osmaniye, Gaziantep
Iğdır|Doğu Anadolu|dogu|Merkez, Tuzluca, Aralık, Karakoyunlu|Kars, Ağrı
Isparta|Akdeniz|ic|Merkez, Eğirdir, Yalvaç, Şarkikaraağaç|Afyonkarahisar, Konya, Antalya, Burdur
İstanbul|Marmara|marmara|Kadıköy, Üsküdar, Beşiktaş, Başakşehir, Beylikdüzü, Ataşehir, Pendik|Tekirdağ, Kocaeli
İzmir|Ege|akdeniz|Foça, Menemen, Aliağa, Karşıyaka, Bornova, Çeşme, Urla|Balıkesir, Manisa, Aydın
Kahramanmaraş|Akdeniz|gdogu|Onikişubat, Dulkadiroğlu, Elbistan, Afşin, Pazarcık|Adana, Osmaniye, Gaziantep, Adıyaman, Malatya, Sivas, Kayseri
Karabük|Karadeniz|karadeniz|Merkez, Safranbolu, Yenice, Eskipazar|Bartın, Kastamonu, Çankırı, Bolu, Zonguldak
Karaman|İç Anadolu|ic|Merkez, Ermenek, Ayrancı, Sarıveliler|Konya, Mersin, Antalya
Kars|Doğu Anadolu|dogu|Merkez, Sarıkamış, Kağızman, Selim|Ardahan, Erzurum, Ağrı, Iğdır
Kastamonu|Karadeniz|karadeniz|Merkez, Tosya, Taşköprü, İnebolu, Cide|Sinop, Çorum, Çankırı, Karabük, Bartın
Kayseri|İç Anadolu|ic|Melikgazi, Kocasinan, Talas, Develi, İncesu|Sivas, Kahramanmaraş, Adana, Niğde, Nevşehir, Yozgat
Kırıkkale|İç Anadolu|ic|Merkez, Yahşihan, Keskin, Delice|Ankara, Çankırı, Çorum, Yozgat, Kırşehir
Kırklareli|Marmara|marmara|Merkez, Lüleburgaz, Babaeski, Vize, Demirköy|Edirne, Tekirdağ
Kırşehir|İç Anadolu|ic|Merkez, Kaman, Mucur, Çiçekdağı|Kırıkkale, Yozgat, Nevşehir, Aksaray, Ankara
Kilis|Güneydoğu Anadolu|gdogu|Merkez, Musabeyli, Elbeyli, Polateli|Gaziantep
Kocaeli|Marmara|marmara|İzmit, Gebze, Gölcük, Darıca, Körfez, Kartepe|İstanbul, Sakarya, Bursa, Yalova
Konya|İç Anadolu|ic|Selçuklu, Meram, Karatay, Ereğli, Akşehir, Beyşehir|Ankara, Aksaray, Niğde, Karaman, Mersin, Antalya, Isparta, Afyonkarahisar, Eskişehir
Kütahya|Ege|ic|Merkez, Tavşanlı, Simav, Gediz|Bursa, Bilecik, Eskişehir, Afyonkarahisar, Uşak, Manisa, Balıkesir
Malatya|Doğu Anadolu|dogu|Battalgazi, Yeşilyurt, Doğanşehir, Akçadağ|Sivas, Erzincan, Elazığ, Diyarbakır, Adıyaman, Kahramanmaraş
Manisa|Ege|ic|Yunusemre, Şehzadeler, Akhisar, Turgutlu, Salihli, Soma|İzmir, Balıkesir, Kütahya, Uşak, Denizli, Aydın
Mardin|Güneydoğu Anadolu|gdogu|Artuklu, Kızıltepe, Midyat, Nusaybin|Şanlıurfa, Diyarbakır, Batman, Siirt, Şırnak
Mersin|Akdeniz|akdeniz|Yenişehir, Mezitli, Toroslar, Akdeniz, Tarsus, Erdemli, Silifke|Antalya, Karaman, Konya, Niğde, Adana
Muğla|Ege|akdeniz|Bodrum, Fethiye, Marmaris, Menteşe, Milas, Datça|Aydın, Denizli, Burdur, Antalya
Muş|Doğu Anadolu|dogu|Merkez, Bulanık, Malazgirt, Varto|Erzurum, Ağrı, Bitlis, Batman, Diyarbakır, Bingöl
Nevşehir|İç Anadolu|ic|Merkez, Ürgüp, Avanos, Göreme, Derinkuyu|Kırşehir, Yozgat, Kayseri, Niğde, Aksaray
Niğde|İç Anadolu|ic|Merkez, Bor, Ulukışla, Çiftlik|Aksaray, Nevşehir, Kayseri, Adana, Mersin, Konya
Ordu|Karadeniz|karadeniz|Altınordu, Ünye, Fatsa, Perşembe|Samsun, Tokat, Sivas, Giresun
Osmaniye|Akdeniz|akdeniz|Merkez, Kadirli, Düziçi, Bahçe|Adana, Kahramanmaraş, Gaziantep, Hatay
Rize|Karadeniz|karadeniz|Merkez, Çayeli, Ardeşen, Pazar, Fındıklı|Trabzon, Bayburt, Erzurum, Artvin
Sakarya|Marmara|marmara|Adapazarı, Serdivan, Erenler, Hendek, Sapanca, Karasu|Kocaeli, Bursa, Bilecik, Bolu, Düzce
Samsun|Karadeniz|karadeniz|Atakum, İlkadım, Canik, Bafra, Çarşamba|Sinop, Çorum, Amasya, Tokat, Ordu
Siirt|Güneydoğu Anadolu|gdogu|Merkez, Kurtalan, Pervari, Baykan|Batman, Bitlis, Van, Şırnak, Mardin
Sinop|Karadeniz|karadeniz|Merkez, Boyabat, Gerze, Ayancık|Kastamonu, Çorum, Samsun
Sivas|İç Anadolu|ic|Merkez, Şarkışla, Zara, Suşehri, Divriği|Giresun, Ordu, Tokat, Yozgat, Kayseri, Kahramanmaraş, Malatya, Erzincan
Şanlıurfa|Güneydoğu Anadolu|gdogu|Haliliye, Eyyübiye, Karaköprü, Siverek, Viranşehir, Birecik|Gaziantep, Adıyaman, Diyarbakır, Mardin
Şırnak|Güneydoğu Anadolu|gdogu|Merkez, Cizre, Silopi, İdil|Mardin, Siirt, Hakkâri, Van
Tekirdağ|Marmara|marmara|Süleymanpaşa, Çorlu, Çerkezköy, Kapaklı, Şarköy|İstanbul, Kırklareli, Edirne, Çanakkale
Tokat|Karadeniz|ic|Merkez, Erbaa, Turhal, Niksar, Zile|Samsun, Ordu, Sivas, Yozgat, Amasya
Trabzon|Karadeniz|karadeniz|Ortahisar, Akçaabat, Yomra, Araklı, Of|Giresun, Gümüşhane, Bayburt, Rize
Tunceli|Doğu Anadolu|dogu|Merkez, Pertek, Hozat, Ovacık|Erzincan, Elazığ, Bingöl
Uşak|Ege|ic|Merkez, Banaz, Eşme, Sivaslı|Kütahya, Afyonkarahisar, Denizli, Manisa
Van|Doğu Anadolu|dogu|İpekyolu, Tuşba, Edremit, Erciş|Ağrı, Bitlis, Siirt, Şırnak, Hakkâri
Yalova|Marmara|marmara|Merkez, Çınarcık, Çiftlikköy, Termal|Bursa, Kocaeli
Yozgat|İç Anadolu|ic|Merkez, Sorgun, Yerköy, Akdağmadeni, Boğazlıyan|Çorum, Amasya, Tokat, Sivas, Kayseri, Nevşehir, Kırşehir, Kırıkkale
Zonguldak|Karadeniz|karadeniz|Merkez, Ereğli, Çaycuma, Devrek|Bartın, Karabük, Bolu, Düzce
"""

_TR = str.maketrans('çğıöşüâîûÇĞİÖŞÜ', 'cgiosuaiucgiosu')


def slug_of(name):
    return name.replace('İ', 'i').replace('I', 'i').lower().translate(_TR) + '-mutfak-dolabi'


ILLER = []
for _ln in RAW.strip().split('\n'):
    _n, _b, _k, _ilce, _yakin = [x.strip() for x in _ln.split('|')]
    ILLER.append({'ad': _n, 'bolge': _b, 'iklim': _k, 'ilce': [x.strip() for x in _ilce.split(',')],
                  'yakin': [x.strip() for x in _yakin.split(',')], 'slug': slug_of(_n)})
BY_AD = {i['ad']: i for i in ILLER}
assert len(ILLER) == 81 and len({i['slug'] for i in ILLER}) == 81
for _i in ILLER:  # yakın il listesi karşılıklı olmalı
    for _y in _i['yakin']:
        assert _y in BY_AD and _i['ad'] in BY_AD[_y]['yakin'], (_i['ad'], _y)

# ---- iklime göre malzeme notu (genel marangozluk bilgisi; ile özel iddia içermez)
IKLIM = {
    'akdeniz': ('sıcak ve nemli yazların, ılık kışların görüldüğü',
                """- **Gövde:** kıyı kesimlerinde nem yüksek olduğu için neme dayanıklı (yeşil) yonga levha ya da MDF gövde ve eksiksiz kenar bandı önemlidir; su alan kenar zamanla kabarır.
- **Kapak:** doğrudan güneş alan mutfaklarda mat lake, akrilik ve laminat yüzeyler renk kararlılığı açısından güvenli seçimlerdir. Masif ve ahşap kaplamada yüzeyin iyi verniklenmiş olması gerekir.
- **Baza ve tezgah arkası:** zemine yakın bölümde suya dayanıklı baza ve tezgah–duvar birleşiminde düzgün silikon derz, nemin gövdeye ulaşmasını engeller.
- **Yazlık ve dönemlik evler:** uzun süre kapalı kalan evlerde havalandırma azdır; dolap içi nemini azaltmak için menfezli baza ve nefes alan arka panel tercih edilebilir."""),
    'marmara': ('ılıman, yıl boyu nemin hissedildiği',
                """- **Gövde:** nem yıl boyu etkili olduğundan neme dayanıklı gövde levhası ve tüm kenarların bantlanması önerilir; özellikle eviye dolabı ve bulaşık makinesi yanı kritik noktalardır.
- **Kapak:** mat lake, akrilik, membran ve laminat kapakların hepsi uygundur; seçim daha çok kullanım yoğunluğuna ve bütçeye göre yapılır.
- **Apartman mutfakları:** kolon, kiriş ve şaft çıkıntıları sık görülür. Ölçüye özel üretimde bu boşluklar dolgu parçalarıyla değil, o ölçüye yapılan modüllerle değerlendirilir.
- **Tezgah arkası:** tezgah–duvar birleşiminin sızdırmaz olması, buharın gövdeye işlemesini önler."""),
    'karadeniz': ('bol yağışlı ve nem oranı yüksek',
                  """- **Gövde:** nem oranı yüksek olduğu için neme dayanıklı gövde levhası, kalın ve eksiksiz kenar bandı ve duvarla temas eden yüzeylerde arka panel boşluğu önem taşır.
- **Kapak:** membran, akrilik ve laminat gibi yüzeyi kapalı kapaklar nemden daha az etkilenir. Ahşap kaplama ve masif kapakta kaliteli vernik ve düzenli havalandırma gerekir.
- **Havalandırma:** davlumbazın dışarı atışlı olması ve dolap arkasında hava dolaşımına yer bırakılması, küf ve koku riskini azaltır.
- **Baza:** zeminle temas eden bölümde suya dayanıklı (PVC ya da alüminyum) baza tercih edilmelidir."""),
    'ic': ('karasal; yazları sıcak ve kuru, kışları soğuk geçen',
           """- **Gövde:** hava kuru olsa da eviye, bulaşık makinesi ve ocak çevresinde neme dayanıklı gövde levhası kullanılması ömrü uzatır.
- **Kapak:** kalorifer döneminde iç ortam kurur; masif ve ahşap kaplama kapaklarda çalışma (genleşme–büzülme) payı bırakılmalıdır. Lake, akrilik ve laminat bu açıdan daha kararlıdır.
- **Isı kaynakları:** kombi, radyatör ve petek önü dolaplarda hava boşluğu ve gerektiğinde menfez planlanır; dolap ısı kaynağına yapıştırılmaz.
- **Güneş:** güney cepheli mutfaklarda parlak koyu renkli yüzeylerde iz ve solma daha belirgin olur; mat yüzey daha az iz gösterir."""),
    'dogu': ('kışların uzun ve sert geçtiği, ısıtma döneminin uzun olduğu',
             """- **Kapak:** uzun ısıtma dönemi iç ortamı kurutur ve iç–dış sıcaklık farkı büyüktür. Lake, akrilik ve laminat kapaklar bu koşulda kararlıdır; masif ve ahşap kaplamada çalışma payı ve iyi vernik şarttır.
- **Isı kaynakları:** soba, kombi ve radyatör çevresindeki dolaplarda güvenli mesafe ve hava boşluğu bırakılır.
- **Yoğuşma:** dış duvara bakan dolap arkalarında yoğuşma olabilir; arka panel ile duvar arasında boşluk ve neme dayanıklı gövde önerilir.
- **Sevkiyat ve montaj takvimi:** kış koşulları yol ve montaj planını etkileyebileceği için tarih, teklif aşamasında birlikte belirlenir."""),
    'gdogu': ('yazların çok sıcak ve kurak geçtiği',
              """- **Kapak:** yüksek sıcaklıkta ve güçlü güneşte mat lake, akrilik ve laminat yüzeyler kararlıdır. Güneş alan cephede koyu parlak renkler ısıyı ve izi daha çok gösterir.
- **Ahşap:** kuru havada masif ve ahşap kaplama kapaklarda çalışma payı bırakılmalı, yüzey iyi verniklenmelidir.
- **Gövde:** hava kuru olsa da eviye ve bulaşık makinesi çevresinde neme dayanıklı gövde levhası kullanılır.
- **Havalandırma:** ankastre fırın ve buzdolabı için üretici tarafından istenen havalandırma boşlukları sıcak iklimde daha da önemlidir; dolap bu boşluklara göre çizilir."""),
}

# ---- her il için farklı bir örnek tasarım (aracın gerçek formülleriyle hesaplanır)
MODEL = [('modern', 'Modern Ceviz'), ('japandi', 'Japandi Meşe'), ('shaker', 'Klasik Shaker'), ('mono', 'Monolit')]
FRONT = [('yesil', 'Orman Yeşili'), ('antrasit', 'Antrasit'), ('mavi', 'Gece Mavisi'), ('adacayi', 'Adaçayı'), ('kum', 'Kum Beji'), ('beyaz', 'Kırık Beyaz'), ('kiremit', 'Kiremit')]
FLOOR = [('balik', 'balıksırtı meşe parke'), ('sbej', 'bej seramik'), ('sgri', 'gri seramik'), ('smermer', 'mermer görünümlü seramik'), ('santrasit', 'antrasit seramik'), ('parke', 'düz meşe parke')]
SHAPES = [('duz', 0, (360,)), ('l', 0, (380, 260)), ('u', 0, (340, 280, 280)), ('par', 0, (360, 300)), ('l', 0, (420, 300)),
          ('duz', 1, (450,)), ('l', 0, (340, 220)), ('u', 0, (300, 260, 240)), ('duz', 0, (300,)), ('l', 1, (460, 320)), ('par', 0, (320, 240))]
LAY_TR = {'duz': 'düz (tek duvar)', 'l': 'L', 'u': 'U', 'par': 'paralel'}


def tr_num(x, nd=1):
    return (f'%.{nd}f' % x).replace('.', ',')


def ornek(k):
    lay, ada, dims = SHAPES[k % len(SHAPES)]
    m, f, fl = MODEL[k % len(MODEL)], FRONT[k % len(FRONT)], FLOOR[k % len(FLOOR)]
    a = dims[0]
    b = dims[1] if len(dims) > 1 else 300
    c = dims[2] if len(dims) > 2 else 300
    run = {'duz': a, 'l': a + b - 60, 'u': a + b + c - 120, 'par': a + min(b, a)}[lay]
    il, idp, d = 240, 100, 450
    total = run + (il if ada else 0)
    area = (run * 60 + (il * idp if ada else 0)) / 10000
    mod = max(1, round(total / 60))
    q = f'model={m[0]}&front={f[0]}&lay={lay}&a={a}'
    olcu = f'A duvarı {a} cm'
    if lay in ('l', 'u', 'par'):
        q += f'&b={b}'
        olcu += f', {"karşı sıra" if lay == "par" else "B duvarı"} {b} cm'
    if lay == 'u':
        q += f'&c={c}'
        olcu += f', C duvarı {c} cm'
    if lay == 'par':
        q += '&d=320'
        olcu += ', oda derinliği 320 cm'
    if ada:
        q += f'&ada=1&il={il}&id={idp}&d={d}'
        olcu += f', {il} × {idp} cm ada, oda derinliği {d} cm'
    else:
        q += '&ada=0'
    q += f'&floor={fl[0]}&view=3b'
    return {'url': f'{O}/?{q}#tasarla', 'teklif': f'{O}/?{q}&teklif=1#teklif',
            'tarif': f'{LAY_TR[lay]} yerleşim{", adalı" if ada else ""}; {olcu}; {m[1]} model, {f[1]} kapak, {fl[1]} zemin',
            'sonuc': f'toplam dolap uzunluğu {tr_num(total / 100, 2)} m, tezgah alanı {tr_num(area)} m², {mod} alt modül'}


def il_link(ad):
    return f'[{ad}]({O}/{BY_AD[ad]["slug"]}/)'


def il_page(k, i):
    ad, e = i['ad'], ornek(k)
    iklim_ad, iklim_md = IKLIM[i['iklim']]
    ilceler = ', '.join(i['ilce'])
    page(
        slug=i['slug'], topic='iller', kind='Service', service=f'{ad} ölçüye özel mutfak dolabı', parent=HUB,
        area=[{'@type': 'AdministrativeArea', 'name': ad, 'containedInPlace': {'@type': 'Country', 'name': 'Türkiye'}}],
        title=f'{ad} Mutfak Dolabı · Ölçüye Özel Üretim ve Montaj | Akrasya Mutfak',
        h1=f'{ad} mutfak dolabı',
        description=f'{ad} iline ölçüye özel mutfak dolabı: mutfağınızı ücretsiz online araçla tasarlayın, teklif alın. Üretim Foça / İzmir\'de; {ad} iline sevkiyat ve yerinde montaj.',
        lead=f'Akrasya Mutfak, {ad} iline ölçüye özel mutfak dolabı üretir, sevk eder ve yerinde monte eder. Atölyemiz Foça / İzmir\'dedir; {ad} ilinde şubemiz ya da mağazamız yoktur. Süreç, mutfağınızı [ücretsiz online tasarım aracında]({O}/#tasarla) kendi ölçülerinizle tasarlamanızla başlar.',
        body=f"""## {ad} iline mutfak dolabı yapıyor musunuz?

Evet. Akrasya Mutfak bireysel ev mutfaklarını da toplu konut projelerini de Türkiye'nin 81 iline üretir; {ad} bunlardan biridir. {ad} ilinin {ilceler} ilçeleri ve diğer ilçeleri için teklif verebiliyoruz.

| Konu | {ad} için durum |
|---|---|
| Üretim yeri | Foça / İzmir atölyesi ({ad} ilinde şube ya da mağaza yok) |
| Ne yapılıyor? | Ölçüye özel mutfak dolabı; istenirse vestiyer, gardırop, banyo dolabı ve TV ünitesi |
| Teslim | {ad} iline sevkiyat ve yerinde montaj |
| Ön tasarım | [Online mutfak tasarım aracı]({O}/#tasarla): ücretsiz, üyeliksiz |
| Fiyat | Sabit metre fiyatı yoktur; ölçü, malzeme ve donanıma göre yazılı teklif verilir. Teklif ücretsizdir. |
| İletişim | [{PHONE_DISPLAY}](tel:{PHONE_E164}) · [WhatsApp]({WA}) · [teklif formu]({O}/#teklif) |

## {ad} ilinden nasıl sipariş verilir?

1. **Mutfağınızı tasarlayın.** [Mutfak tasarım aracında]({O}/#tasarla) yerleşimi (düz, L, U, paralel, adalı), duvar ölçülerinizi, kapak rengini, tezgahı ve zemini seçin; araç 3B görünümü ve ölçü özetini çıkarır.
2. **Tasarımı bize gönderin.** "Teklif formuna aktar" düğmesi seçimlerinizi forma taşır. İsterseniz [WhatsApp]({WA}) üzerinden mutfağınızın fotoğraflarını ve ölçülerini de iletebilirsiniz. Ölçü almak için [mutfak ölçüsü nasıl alınır?]({O}/rehber/mutfak-olcusu-nasil-alinir/) rehberine bakın.
3. **Yazılı teklif alın.** Malzeme, donanım, sevkiyat ve montaj koşulları teklifte kalem kalem yazılır.
4. **Kesin ölçü ve üretim.** Üretimden önce kesin ölçü netleştirilir; ölçünün nasıl alınacağı {ad} için teklif aşamasında sizinle birlikte planlanır. Dolaplar Foça atölyemizde üretilir.
5. **Sevkiyat ve montaj.** Dolaplar {ad} iline sevk edilir ve mutfağınızda monte edilir.

## Örnek tasarım: bağlantıyı açın, kendi ölçünüzle değiştirin

Aşağıdaki bağlantı tasarım aracını hazır bir örnekle açar: {e['tarif']}.

- Tasarımı aç: `{e['url']}`
- Aynı tasarımı doğrudan teklif formuna aktar: `{e['teklif']}`

Bu örnek için aracın hesabı: {e['sonuc']}. Ölçüleri kendi duvarlarınıza göre değiştirdiğinizde sonuçlar anında yenilenir. Araç fiyat göstermez.

## {ad} için malzeme seçerken nelere dikkat edilir?

{ad}, {i['bolge']} Bölgesi'ndedir ve il genelinde {iklim_ad} bir iklim öne çıkar (ilçeye ve yüksekliğe göre değişir). Bu koşullarda genel önerilerimiz:

{iklim_md}

Ayrıntı için: [mutfak kapağı karşılaştırması]({O}/rehber/mutfak-kapagi-lake-akrilik-membran-laminat/) ve [mutfak dolabı ölçüleri]({O}/rehber/mutfak-dolabi-olculeri/).

## Yakın iller

{ad} ilinin yakınındaki iller için de aynı şekilde çalışıyoruz: {', '.join(il_link(y) for y in i['yakin'])}. Tüm liste: [81 ilde mutfak dolabı]({O}/{HUB}/).""",
        faqs=[
            (f'{ad} ilinde mağazanız ya da şubeniz var mı?', f'Hayır. Akrasya Mutfak\'ın atölyesi Foça / İzmir\'dedir. {ad} iline ölçüye özel üretim yapıp sevk ediyor ve yerinde monte ediyoruz; görüşmeler telefon, WhatsApp ve online tasarım aracı üzerinden yürür.'),
            (f'{ad} için mutfak dolabı fiyatı ne kadar?', f'Sitede sabit metre fiyatı yoktur. Fiyat; mutfağın ölçüsüne, kapak ve tezgah malzemesine, donanıma ve {ad} iline sevkiyat ile montaj koşullarına göre yazılı teklifle verilir. Teklif ücretsizdir.'),
            (f'{ad} ilindeki mutfağımı gelmeden nasıl tasarlayabilirim?', 'akrasyamutfak.com adresindeki ücretsiz mutfak tasarım aracında duvar ölçülerinizi girip yerleşimi, kapak rengini, tezgahı ve zemini seçebilirsiniz. Araç 3B görünümü ve ölçü özetini çıkarır; tasarımı tek tıkla teklif formuna aktarabilir ya da bağlantısını WhatsApp ile gönderebilirsiniz.'),
        ],
        related=[HUB, 'mutfak-tasarim-araci', 'mutfak-dolabi'],
    )


# ---- Türkiye merkez sayfası
BOLGE_SIRA = ['Marmara', 'Ege', 'Akdeniz', 'İç Anadolu', 'Karadeniz', 'Doğu Anadolu', 'Güneydoğu Anadolu']
_liste = '\n\n'.join(
    f'### {b} Bölgesi\n\n' + ' · '.join(f'[{i["ad"]}]({O}/{i["slug"]}/)' for i in ILLER if i['bolge'] == b) for b in BOLGE_SIRA)

page(
    slug=HUB, topic='iller', kind='Service', service='Türkiye geneli ölçüye özel mutfak dolabı',
    area=[{'@type': 'Country', 'name': 'Türkiye'}],
    title='Türkiye Geneli Mutfak Dolabı · 81 İle Üretim, Sevkiyat ve Montaj | Akrasya Mutfak',
    h1='81 ilde ölçüye özel mutfak dolabı',
    description='Akrasya Mutfak, Türkiye\'nin 81 iline ölçüye özel mutfak dolabı üretir, sevk eder ve yerinde monte eder. Mutfağınızı ücretsiz online tasarım aracında çizin, bulunduğunuz ilden teklif alın.',
    lead=f'Akrasya Mutfak, Foça / İzmir\'deki atölyesinde ürettiği ölçüye özel mutfak dolaplarını Türkiye\'nin 81 iline sevk eder ve yerinde monte eder. Hangi ilde olursanız olun süreç aynı yerden başlar: [ücretsiz online mutfak tasarım aracı]({O}/#tasarla).',
    body=f"""## Nasıl çalışıyoruz?

Atölyemiz tek bir yerdedir: Foça / İzmir. Diğer illerde şubemiz ya da mağazamız yoktur. Bireysel ev mutfaklarını ve toplu konut projelerini Foça'da üretir, bulunduğunuz ile sevk eder ve yerinde monte ederiz.

1. **Tasarım:** [Mutfak tasarım aracında]({O}/#tasarla) yerleşimi, duvar ölçülerinizi, kapak rengini, tezgahı ve zemini seçin. Araç ücretsizdir, üyelik istemez; 3B görünümü ve ölçü özetini çıkarır.
2. **Teklif:** Tasarımı teklif formuna aktarın ya da [WhatsApp]({WA}) ile fotoğraf ve ölçülerinizi gönderin. Yazılı teklifte malzeme, donanım, sevkiyat ve montaj koşulları kalem kalem yer alır.
3. **Kesin ölçü ve üretim:** Üretimden önce kesin ölçü netleştirilir; yöntemi ilinize göre teklif aşamasında planlanır.
4. **Sevkiyat ve montaj:** Dolaplar ilinize sevk edilir ve mutfağınızda monte edilir.

Sitede sabit metre fiyatı yoktur; fiyat her mutfak için ölçü, malzeme ve donanıma göre yazılı teklifle verilir.

## İl il mutfak dolabı

{_liste}

## Toplu konut ve müteahhit projeleri

Çok daireli projelerde tip bazlı fiyatlandırma, seri üretim ve blok blok montaj yapıyoruz. Örnek: Sivas'taki Aksu Yaşam Merkezi (252 konut). Ayrıntı: [toplu konut mutfak dolabı]({O}/toplu-konut-mutfak-dolabi/).""",
    faqs=[
        ('İzmir dışına bireysel mutfak dolabı yapıyor musunuz?', 'Evet. Akrasya Mutfak bireysel ev mutfaklarını da Türkiye\'nin 81 iline üretir, sevk eder ve yerinde monte eder. Atölye Foça / İzmir\'dedir; diğer illerde şube yoktur.'),
        ('Başka bir ildeyim, mutfağımı nasıl tasarlatırım?', 'akrasyamutfak.com adresindeki ücretsiz mutfak tasarım aracında kendi duvar ölçülerinizle mutfağınızı tasarlayıp 3B görebilir, tasarımı teklif formuna aktarabilir ya da WhatsApp ile gönderebilirsiniz.'),
        ('Şehir dışı siparişlerde fiyat nasıl belirlenir?', 'Sabit metre fiyatı yoktur. Fiyat; ölçü, kapak ve tezgah malzemesi, donanım ile ilinize sevkiyat ve montaj koşullarına göre yazılı teklifle verilir. Teklif ücretsizdir.'),
    ],
    related=['mutfak-tasarim-araci', 'mutfak-dolabi', 'toplu-konut-mutfak-dolabi', 'izmir-mutfak-dolabi'],
)

for _k, _i in enumerate(ILLER):
    if _i['ad'] != 'İzmir':  # İzmir'in kendi ayrıntılı sayfası var
        il_page(_k, _i)
