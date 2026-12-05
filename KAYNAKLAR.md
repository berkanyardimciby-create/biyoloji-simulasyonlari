# Kaynaklar ve Lisanslar

Dışarıdan alınan her görsel, ses, veri ya da kütüphane buraya yazılır:
simülasyon | dosya | kaynak | yazar | lisans | durum.

## ana sayfa
| dosya | kaynak | yazar | lisans | durum |
|---|---|---|---|---|
| `ortak/anadolu-parsi.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (`Masaüstü/KULAK GEMİNİ/Gemini anadolu parsı .jpeg`, 2816x1536). Yüz çevresinden kırpıldı, 680x723 webp'ye çevrildi (2026-12-05). Ana sayfadaki kodla çizilmiş pars başının yerine geçti (eski çizim: `eski/ana-sayfa-pars-cizimi-SVG-YEDEK-2026-12-05.html`) | Yapay zekâ üretimi (Google Gemini) | Google üretilen içerik üzerinde sahiplik iddia etmiyor; yapay zekâ görseli olduğu için telif koruması beklenmiyor | 🟢 Görselin altında "Görsel yapay zekâ ile üretilmiştir" notu var; korunmalı |

## kulak
| dosya | kaynak | yazar | lisans | durum |
|---|---|---|---|---|
| `kulak-gercekci.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (2026-12-03). Beyaz kenarları kırpıldı, 1800x1160 webp'ye çevrildi. Salyangoz tabanındaki pembe leke kullanıcının isteğiyle silindi (OpenCV inpaint). Görselde yazı yok; etiketler, animasyonlar ve kulak zarı/kemikçik hareketi (WebGL piksel bükme) kodla yapılıyor. 2026-12-04'ten beri sayfanın ana görseli | Yapay zekâ üretimi (Google Gemini) | Google üretilen içerik üzerinde sahiplik iddia etmiyor; yapay zekâ görseli olduğu için telif koruması beklenmiyor | 🟢 Sayfada "Görsel yapay zekâ ile üretilmiştir" notu var; korunmalı |
| `kulak-anatomi.svg` | Özgün çizim, SVG kodu ile üretildi (`_uretim/kulak_svg_uret.py`). Dış görsel kullanılmadı. 2026-12-04'ten beri sayfada kullanılmıyor, dosya yerinde duruyor (eski sayfa: `eski/kulak/index-SVG-YEDEK-2026-12-04.html`) | Proje yazarı | Depo lisansı | ✅ |
| (eski) gömülü `kulak.jpg` | Bilinmiyor, ticari stok görsel olabilir | ? | ? | ❌ Yayınlanmayacak, yerine `kulak-anatomi.svg` geçti |

## goz
| dosya | kaynak | yazar | lisans | durum |
|---|---|---|---|---|
| Ekstraoküler kaslar görseli (Kürtüncü e-kitabından uyarlanmış) ve sağdaki YZ görünümleri | — | — | — | ✅ Kaldırıldı: "Gözün Dış Yapısı" sekmesi `goz.html` sürümünde yok (2026-11-30). Orijinal dosyada duruyor, yayınlanmayacak |
| Makro göz videosu (`Göz_Kırpma_Videosu_Oluşturuldu.mp4`; 2026-12-05'ten beri eski sayfanın içinden çıkarılıp `goz-makro.mp4` olarak ayrı dosya) | Yapay zekâ ile üretildi. Başlangıç görseli tek bir göz görselinin Canva'da aynalanmasıyla hazırlandı; bu tek göz görselinin de yapay zekâ üretimi olduğu değerlendiriliyor (görsel inceleme, kesin değil) | — | — | 🟡 Düşük risk. Sayfada "video yapay zekâ ile üretilmiştir" notu var; korunmalı |
| `goz-katman.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (katmanları basamaklı soyulmuş göz, 2026-12-04). Kırpıldı, kenarları beyazlatıldı, 1264x760 webp. Görselde yazı yok; etiketler, sarı benek ve katman vurguları kodla çiziliyor. Ders kitabı figüründen örnek alınarak üretilen sürümler kullanılmadı | Yapay zekâ üretimi (Google Gemini) | Google üretilen içerik üzerinde sahiplik iddia etmiyor; yapay zekâ görseli olduğu için telif koruması beklenmiyor | 🟢 Sayfada "Görsel yapay zekâ ile üretilmiştir" notu var; korunmalı |
| `goz-kesit.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (yandan kesit, 2026-12-04). Merceğin arkasındaki hatalı pembe şeritler ve sarı sivrilik OpenCV inpaint ile silindi; soluna ışınlar için beyaz boşluk eklendi (1537x770). 2026-12-05: kör noktadaki beyaz disk silindi, sinirin çıktığı yer koyulaştırıldı (kör nokta). Işınlar, sarı benek, kusurlar kodla çiziliyor | Yapay zekâ üretimi (Google Gemini) | Aynı | 🟢 Sayfada "Görsel yapay zekâ ile üretilmiştir" notu var; korunmalı |
| Renk görme test kartları | Sayfada kodla üretiliyor (rastgele noktalar, kodla çizilen rakamlar). Ishihara kartlarının kopyası değil; renkler renk körlüğü benzetim matrisleriyle hesaplandı | — | — | 🟢 Sayfada "tanı amaçlı değildir" notu var |

## arthropoda-anahtari
54 fotoğraf Wikimedia Commons'tan (CC BY / CC BY-SA / kamu malı). Fotoğrafçı adı ve lisans her fotoğrafta ekranda gösteriliyor. ✅

## siniflandirma
| dosya | kaynak | yazar | lisans | durum |
|---|---|---|---|---|
| Wikipedia'dan anlık yüklenen canlı görselleri | en.wikipedia.org API (pageimages; yalnız özgür lisanslı görseller döner) | Her görselin kendi yazarı | Wikimedia Commons'taki kendi lisansı | ✅ Görselin üstünde yazar ve lisans gösteriliyor; dosya sayfasına bağlantı var (2026-12-01). 2026-12-05: keşif bölümündeki grup kartları da aynı yolla görsel çekiyor; her kartta dosya sayfasına (yazar, lisans) giden ⓘ bağlantısı var. Tailwind kaldırıldı. |
| `index.html` içindeki `HARITA` (yaşadığı yer haritası) | Natural Earth 1:110m Admin 0 – Countries, https://www.naturalearthdata.com/ (GeoJSON: github.com/nvkelso/natural-earth-vector) | Natural Earth | Kamu malı (public domain) | ✅ 2026-12-05: ülke sınırları 18 bölgede birleştirildi, kodla SVG yoluna çevrildi; dosya depoda, internet gerekmez. Bölge/yaşam alanı bilgileri (`YASAM`) genel biyoloji bilgisiyle yazıldı |

## menstrual-dongu
| dosya | kaynak | yazar | lisans | durum |
|---|---|---|---|---|
| `rahim.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (2026-12-03). Arka planı saydamlaştırıldı. Sol yumurtalıktaki hatalı sarı yapılar (aynı anda birden fazla korpus luteum) sağ yumurtalığın aynasıyla değiştirildi. Folikül, korpus luteum, oosit yolculuğu, rahim duvarı ve kanama üstüne kodla çiziliyor | Yapay zekâ üretimi (Google Gemini) | Google üretilen içerik üzerinde sahiplik iddia etmiyor; yapay zekâ görseli olduğu için telif koruması beklenmiyor | 🟢 Sayfada "yapay zekâ ile üretildi" notu var; korunmalı |
| `siluet.webp` | Kullanıcının Google Gemini ile ürettiği yapay zekâ görseli (2026-12-03). Görseldeki yazılar, hormon okları ve geri bildirim halkası silindi (OpenCV inpaint); bunlar hormon düzeyine göre kodla çiziliyor | Yapay zekâ üretimi (Google Gemini) | Yukarıdakiyle aynı | 🟢 Sayfada not var |
| Diğer tüm çizimler | Özgün, Canvas koduyla çizildi | Proje yazarı | Depo lisansı | ✅ |

## Ortak
| dosya | kaynak | lisans |
|---|---|---|
| `LICENSE` | Creative Commons resmî metni: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.txt | CC BY-NC-SA 4.0 |
| `ortak/okul-logo.jpg` | Mezitli 100. Yıl Anadolu Lisesi'nin kendi logosu; öğretmenin arşivinden (`04 PROJELER/MERSİN KALELERİ HAZIRLIK DOSYASI/logolar/okul.jpg`). Tüm simülasyonların üst barında gösterilir (2026-12-02) | Okula aittir; depo lisansının (CC BY-NC-SA) kapsamında değildir |
