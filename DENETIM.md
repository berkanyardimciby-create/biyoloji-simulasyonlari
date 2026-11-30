# Denetim Raporu — İlk yüklemeden önce

**Tarih:** 30.11.2026
**Kapsam:** yayınlanacak dosyalar: `index.html`, `simulasyonlar.js`, `ortak/`, `simulasyonlar/*/`. `eski/` klasörü `.gitignore` ile yayın dışında bırakıldığı için denetlenmedi.
**Yöntem:** dosyalar değiştirilmeden tarandı.
- Dış adresler: `src`, `href`, `fetch`, `url()` ve kod içindeki `http` adresleri.
- Gömülü base64 veriler.
- Medya dosyaları.
- Ders kitabıyla örtüşme: simülasyon metinleri, 11. ve 12. sınıf MEB biyoloji kitaplarının metniyle karşılaştırıldı. Eşik: 8 kelime ve üzeri birebir aynı dizi.
- Kişisel veri: e-posta, telefon ve 11 haneli sayı aramaları.

## Özet

| Konu | Sonuç |
|---|---|
| Kişisel veri (öğrenci adı, telefon, e-posta, TC) | Bulunmadı |
| Telif riski taşıyan görsel | Kalmadı. Kulakta stok görsel yerine özgün SVG kullanıldı; gözde kaynağı doğrulanamayan kaslar görseli çıkarıldı. |
| Dış kütüphane | 1 adet, Tailwind CSS 3.4.17 (MIT). Depoda yerel dosya olarak duruyor. |
| İnternet olmadan çalışmayan kısımlar | Arthropoda fotoğrafları ve sınıflandırma görselleri. Simülasyonlar internetsiz de açılıyor. |
| Ders kitabıyla örtüşme | Yalnızca protein sentezinde birkaç kısa tanım (en uzunu 25 kelime) |

## Ayrıntılı tablo

| Simülasyon | Bulgu | Risk | Önerilen işlem |
|---|---|---|---|
| (ana sayfa) | Google Fonts'tan yazı tipi yükleniyor (`fonts.googleapis.com`). | Düşük | Yazı tipi yüklenemezse sistem yazı tipine düşüyor. İstenirse yazı tipi dosyaları (OFL lisanslı) depoya konabilir. |
| (ana sayfa) | GitHub ve Creative Commons bağlantıları | Yok | — |
| (ana sayfa) | Geri bildirim Google Form'a gidiyor (`forms.gle`). Formda e-posta toplanmıyor, e-posta sorusu isteğe bağlı. | Yok | — |
| arthropoda-anahtari | 54 Wikimedia Commons fotoğrafı internetten yükleniyor (`thumb.wikimedia.org`). Her fotoğrafta fotoğrafçı ve lisans (CC BY / CC BY-SA / kamu malı) ekranda gösteriliyor. | Düşük | Hiçbiri. İstenirse lisans adlarına lisans sayfası bağlantısı eklenebilir. |
| arthropoda-anahtari | 6 adet 11 haneli sayı | Yok | Bunlar Flickr kaynaklı dosya adlarındaki fotoğraf numaraları, kişisel veri değil. |
| arthropoda-anahtari | 1 adet doi.org bağlantısı | Yok | Bilimsel kaynak atfı. |
| fotosentez | Dış kaynak, gömülü görsel ve kütüphane yok; her şey kodla çiziliyor. | Yok | — |
| fotosentez | Aynı simülasyon `fotosentez-simulatoru` deposunda ayrıca yayında. | Kontrol et | İki kopya ayrı ayrı güncel tutulmalı ya da ana sayfadan o adrese bağlantı verilmeli. |
| goz | Gömülü makro göz videosu (1,7 MB, mp4). Yapay zekâ ile üretildi, sayfada "yapay zeka destekli" notu var. | Düşük | Not korunmalı. Kaynak bilgisi KAYNAKLAR.md'de. |
| goz | Kaynağı doğrulanamayan ekstraoküler kaslar görseli | Yok (çıkarıldı) | "Gözün Dış Yapısı" sekmesi yayın sürümünde yok. |
| goz | Google Fonts | Düşük | Ana sayfadakiyle aynı. |
| koleoptil | Dış kaynak yok. 11. sınıf kitabıyla 1 kısa ortak ifade (8 kelime). Alt satırda kitap sayfasına atıf var ("ders kitabı s. 35–37"). | Yok | — |
| kulak | Görsel özgün, SVG ile kodla çizildi (`kulak-anatomi.svg`). Dış kaynak yok. | Yok | — |
| protein-sentezi | Dış kaynak yok. 12. sınıf kitabıyla 11 kısa ortak dizi var (toplam 124 kelime, en uzunu 25 kelime: mutasyon tanımı). Metinde kitap sayfa atıfları var. | Düşük | En uzun 2–3 tanım kendi cümlelerimizle yeniden yazılabilir. Zorunlu değil, kısa tanım alıntısı ve atıf var. |
| siniflandirma | Tailwind CSS 3.4.17, MIT, yerel dosya (`tailwind-3.4.17.js`) | Yok | KAYNAKLAR.md ve LICENSE'ta belirtildi. |
| siniflandirma | Canlı görselleri Wikipedia API'den anlık yükleniyor; yazar ve lisans ekranda gösterilmiyor. | Düşük | Görselin altına "Görsel: Wikimedia Commons" ve görsel sayfası bağlantısı eklenmesi önerilir. |
| siniflandirma | Google Fonts; "Google'da Ara" bağlantısı | Düşük | — |
| siniflandirma | Başlıkta öğretmen adı (proje sahibi) | Yok | Kullanıcının kendi tercihi. |

## Ders kitabı karşılaştırması hakkında
- 11. ve 12. sınıf kitaplarının metni elimizde olduğu için koleoptil, göz, kulak (11) ve protein sentezi (12) karşılaştırıldı.
- 9. ve 10. sınıf kitapları elimizde olmadığından arthropoda, sınıflandırma (9) ve fotosentez (10) bu yöntemle karşılaştırılamadı. Bu üçünde metin özgün görünüyor, ancak doğrulama yapılmadı.

## Yayın öncesi depo kökü
- `eski/` ve `desktop.ini` dosyaları `.gitignore`'da, yayınlanmayacak.
- `SİMÜLASYON ANA DOSYASI.code-workspace` (VS Code ayarı) ve `BASLANGIC.md` (kurulum notları) yayına gerek duymayan yerel dosyalar. `.gitignore`'a eklenmeleri önerilir.
- `CLAUDE.md` depoda kalabilir. İçinde kişisel veri yok, yalnızca çalışma kuralları var.
