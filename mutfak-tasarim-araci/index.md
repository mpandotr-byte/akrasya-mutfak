# Online mutfak tasarım ve ölçü hesaplama aracı

Canonical: [Online mutfak tasarım ve ölçü hesaplama aracı](https://akrasyamutfak.com/mutfak-tasarim-araci/)

Locale: tr-TR

Purpose: Ücretsiz online mutfak tasarım aracı: modeli, kapak rengini, tezgahı ve duvar ölçülerinizi girin; 3B görünüm, ölçekli plan, dolap uzunluğu, tezgah alanı ve modül sayısını hesaplayın.

Content updated: 2026-12-11

Source revision: site-2026-12-11

Maintenance owner: Akrasya Mutfak (web sitesi bakımı)

[Topic map](https://akrasyamutfak.com/llm/topics/arac.md) · [Complete scoped map](https://akrasyamutfak.com/sitemap.md)

Modelinizi seçin, kapak rengini ve tezgahı belirleyin, duvar ölçülerinizi girin. Araç ölçekli planı ve 3B görünümü sizin ölçünüzde kurar, ölçü özetini hesaplar ve tasarımınızı tek tıkla teklif formuna aktarır. Ücretsizdir, üyelik gerektirmez.

[Aracı açın → akrasyamutfak.com/#tasarla](https://akrasyamutfak.com/#tasarla)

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
| `model` | modern · japandi · shaker · mono | Model: Modern Ceviz, Japandi Meşe, Klasik Shaker, Monolit |
| `front` | yesil · antrasit · mavi · kum · beyaz | Kapak rengi: Orman Yeşili, Antrasit, Gece Mavisi, Kum Beji, Kırık Beyaz |
| `top` | beyaz · siyah · krem | Tezgah: Beyaz Mermer, Siyah Mermer, Krem Traverten |
| `lay` | duz · l · u · par | Yerleşim: Düz, L, U, Paralel |
| `ada` | 1 · 0 | Ada eklensin mi |
| `a` | 120–900 | A duvarı (ana duvar), cm |
| `b` | 120–900 | B duvarı (L/U) ya da karşı sıra (paralel), cm |
| `c` | 120–900 | C duvarı (yalnızca U), cm |
| `d` | 200–1200 | Oda derinliği (paralel ya da adalı), cm |
| `h` | 220–400 | Tavan yüksekliği, cm |
| `il` | 120–400 | Ada uzunluğu, cm |
| `id` | 60–140 | Ada derinliği, cm |
| `handle` | yok · cubuk · dugme | Kulp: kulpsuz, çubuk, düğme |
| `upper` | var · tavan · yok | Üst dolap: standart, tavana kadar, yok |
| `floor` | mese · koyu · beton | Zemin (yalnızca 3B görünüm) |
| `view` | 3b · foto | Açılışta gösterilecek görünüm |
| `teklif` | 1 | Tasarımı teklif formuna aktar ve forma git |

Örnek bağlantılar:

- L mutfak, 380 × 260 cm, Japandi meşe, 3B görünüm: `https://akrasyamutfak.com/?model=japandi&front=kum&top=krem&lay=l&a=380&b=260&ada=0&view=3b#tasarla`
- Adalı düz mutfak, 450 cm duvar, ada 240 × 100 cm, oda derinliği 450 cm, doğrudan teklif formuna: `https://akrasyamutfak.com/?lay=duz&a=450&ada=1&il=240&id=100&d=450&teklif=1#teklif`

Geçersiz ya da aralık dışı değerler yok sayılır ve aracın varsayılan değeri kullanılır. Makine tarafından okunabilir parametre tanımı: [mutfak-tasarim-araci.json](https://akrasyamutfak.com/araclar/mutfak-tasarim-araci.json).

## Tarayıcı içi yapay zekâ ajanları için

Tarayıcısı WebMCP (`navigator.modelContext`) destekleyen ajanlar için sayfa `mutfak_tasarla` adlı bir araç kaydeder. Araç yukarıdaki parametreleri alır, tasarımı sayfada uygular ve ölçü özetini, uyarıları ve paylaşılabilir bağlantıyı döndürür. Kişisel veri istemez ve hiçbir şey göndermez; teklif yalnızca kullanıcı formu kendisi gönderdiğinde iletilir.

## Sınırlar

- Görseller temsilidir; 3B görünüm ölçünüze göre kurulur ama dolap iç düzenini ve tesisatı göstermez.
- Kesin ölçü, keşifte yerinde alınır. Fiyat, seçtiğiniz malzeme ve donanıma göre yazılı teklifle verilir.

## Sık sorulan sorular

### Mutfak tasarım aracı ücretli mi?

Hayır. Araç ücretsizdir, üyelik istemez ve tarayıcıda çalışır.

### Araç fiyat hesaplıyor mu?

Hayır. Araç toplam dolap uzunluğu, tezgah alanı ve modül sayısı gibi ölçüleri hesaplar. Fiyat, keşif ve ölçü sonrası seçilen malzeme ve donanıma göre yazılı teklifle verilir.

### Tasarımımı başkasıyla paylaşabilir miyim?

Evet. Araçtaki "Bağlantıyı kopyala" düğmesi tüm seçimlerinizi içeren bir bağlantı oluşturur; teklif formuna aktardığınızda bu bağlantı mesajınıza da eklenir.

## Fiyat teklifi ve keşif

Fiyat teklifi ücretsizdir. [Teklif formunu](https://akrasyamutfak.com/#teklif) doldurabilir, [mutfak tasarım aracında](https://akrasyamutfak.com/#tasarla) kendi ölçülerinizle tasarım yapıp teklif formuna aktarabilir ya da [WhatsApp](https://wa.me/905534591495) ve [0553 459 14 95](tel:+905534591495) üzerinden yazabilirsiniz. Kesin ölçü, keşifte yerinde alınır.

## İlgili sayfalar

- [Mutfak ölçüsü nasıl alınır?](https://akrasyamutfak.com/rehber/mutfak-olcusu-nasil-alinir/index.md)
- [Mutfak yerleşim planları: düz, L, U, paralel ve adalı](https://akrasyamutfak.com/rehber/mutfak-yerlesim-planlari/index.md)
- [Ölçüye özel mutfak dolabı](https://akrasyamutfak.com/mutfak-dolabi/index.md)
