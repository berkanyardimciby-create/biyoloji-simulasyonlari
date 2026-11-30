# Biyoloji Simülasyonları

Lise biyoloji dersi (9-12. sınıf) için etkileşimli simülasyon koleksiyonu.
Türkiye Yüzyılı Maarif Modeli (TYMM) Biyoloji Dersi Öğretim Programı'na göre düzenlenir.
GitHub Pages üzerinden yayınlanır. Hedef: 30-40 simülasyon, tek bir ana sayfadan erişim.

## ÖNEMLİ: Ana sayfa hazır

`index.html`, `ortak/stil.css`, `ortak/ortak.js` ve `simulasyonlar.js` onaylanmış tasarımdır.
- Ana sayfanın tasarımını, renklerini ve düzenini **değiştirme**. Kullanıcı açıkça isterse değiştir.
- Yeni simülasyon eklemek ya da durum değiştirmek için yalnızca `simulasyonlar.js` düzenlenir. `index.html` elle düzenlenmez.
- Ana sayfa listeyi sınıflara göre 4 sütunda (9 → 12) gösterir, program dışı konular en altta ayrı satırdadır.

## Klasör yapısı

```
/
├── index.html              # Ana sayfa (hazır, tasarımı değiştirme)
├── simulasyonlar.js        # Simülasyon listesi — ana sayfa bunu okur
├── ortak/
│   ├── stil.css            # Ortak renkler, yazı tipleri, butonlar, üst bar
│   └── ortak.js            # Simülasyon sayfalarına "← Tüm simülasyonlar" barını ekler
├── simulasyonlar/
│   ├── fotosentez/
│   │   ├── index.html
│   │   ├── ogretmen-notu.md       # (isteğe bağlı)
│   │   └── calisma-kagidi.html    # (isteğe bağlı, yazdırılabilir)
│   └── ...
├── sablon/index.html       # Yeni simülasyon için başlangıç şablonu
├── eski/                   # Taşınmayı bekleyen eski simülasyonlar (yayınlanmaz, .gitignore'da)
├── KAYNAKLAR.md            # Dış görsel/kütüphane kaynakları ve lisansları
├── LICENSE
└── CLAUDE.md
```

Klasör adı = `simulasyonlar.js`'teki `id`. Küçük harf, Türkçe karakter yok, kelimeler tireyle (`arthropoda-anahtari`).
Ana sayfadaki "Simülasyonu aç" butonu `simulasyonlar/<id>/` adresine gider; bu yüzden her simülasyonun girişi `index.html` olmalı.

## simulasyonlar.js

Alanlar dosyanın başında açıklanmıştır. Özet:
- `sinif`: 9 | 10 | 11 | 12 | null (program dışı → "Meraklısına")
- `tema`: TYMM temaları — 9: `yasam`, `organizasyon` · 10: `enerji`, `ekoloji` · 11: `tepki`, `homeostazi` · 12: `ureme`, `gen` · program dışı: `ek`
- `durum`: `hazir` (yapıldı, site henüz yayında değil) | `yayinda` | `hazirlaniyor` | `planlanan`
  - `hazir` ve `yayinda` olanlarda "Simülasyonu aç" butonu çıkar.
  - Site yayına alındığında tüm `hazir` kayıtları `yayinda` yapılır.
- Bir simülasyon taşınıp çalıştığı doğrulanınca durumu `hazir` (ya da yayındaysa `yayinda`) yapılır.

## Simülasyon kuralları

- Arayüz dili Türkçe; biyoloji terimleri TYMM ve MEB ders kitaplarındaki karşılıklarıyla.
- Saf HTML/CSS/JavaScript. Derleme adımı yok, sunucu tarafı kod yok — GitHub Pages'te doğrudan çalışmalı.
- Harici kütüphane gerekiyorsa CDN yerine dosyayı depoya koy (okul ağlarında CDN engellenebiliyor).
- Görseller tercihen SVG/Canvas ile kodla çizilir. Dışarıdan görsel eklenirse (bkz. Kaynaklar) kaynağı kaydedilmeden eklenmez.
- Akıllı tahta (büyük ekran, dokunmatik) ve telefonda çalışmalı: duyarlı düzen, en az 44px dokunma alanı, sadece hover'a bağlı etkileşim yok.
- Her simülasyonun `<head>` bölümünde:
  ```html
  <link rel="stylesheet" href="../../ortak/stil.css">
  <script src="../../ortak/ortak.js" defer></script>
  ```
  `ortak.js` sayfanın üstüne "← Tüm simülasyonlar" barını kendisi ekler.
- Göreli yollar kullan (`../../ortak/...`), mutlak yol (`/ortak/...`) kullanma — Pages alt dizinde çalışıyor.
- Renkler için `ortak/stil.css`'teki değişkenleri kullan (`--vurgu`, `--s10` vb.).

## Önerilen pedagojik akış

Mümkün olan her simülasyonda:
1. Kısa giriş (1-2 cümle, ne araştırıyoruz?)
2. Tahmin: öğrenci başlamadan "sence ne olacak?" sorusunu yanıtlar
3. Deney / etkileşim (değiştirilebilen değişkenler + canlı gözlem/grafik)
4. Sonuç ve tahminle karşılaştırma
5. 3-5 soruluk kısa kontrol testi (anında geri bildirimli)

## Eski simülasyonları taşırken

- İçeriğe ve çalışan mantığa dokunma; sadece `simulasyonlar/<id>/index.html` olarak yerleştir, ortak stil/bar satırlarını ekle, yolları düzelt.
- Bir simülasyon birden fazla konuyu kapsıyorsa (ör. göz ve kulak tek dosyada) kullanıcıya sor; `simulasyonlar.js`'te kayıtları birleştirmek gerekebilir.
- Taşıdıktan sonra tarayıcıda açıp çalıştığını kontrol et, sonra `simulasyonlar.js`'te durumunu güncelle.

## Kaynaklar ve lisans

- Dışarıdan bir görsel, ses, veri ya da kütüphane eklendiğinde aynı anda `KAYNAKLAR.md`'ye yaz: hangi simülasyon, dosya, kaynak adresi, yazar, lisans.
- Wikimedia Commons görsellerinin çoğu CC BY / CC BY-SA'dır: yazar ve lisans belirtilmesi zorunludur.
- Kaynağı belirsiz görsel ekleme; kodla çizilmiş bir alternatif öner.
- Depo lisansı: kullanıcının seçtiği lisans (öneri: CC BY-NC-SA 4.0) `LICENSE` dosyasında ve ana sayfanın alt kısmında yazar.

## Denetim (ilk yüklemeden önce ve büyük eklemelerden sonra)

Dosyaları değiştirmeden `DENETIM.md` raporu üret; her simülasyon için:
1. Dışarıdan yüklenen her şey (http ile başlayan adresler, CDN'ler)
2. Dosya ya da base64 olarak gömülü raster görseller
3. Kullanılan kütüphaneler ve lisansları
4. Ders kitabından ya da başka kaynaktan alınmış gibi görünen uzun metinler
5. Kişisel bilgi (öğrenci adı, telefon, e-posta, sınıf listesi)
Tablo: simülasyon | bulgu | risk (yok/düşük/kontrol et) | önerilen işlem.

## Yayınlama

- Depo: herkese açık, `main` dalı, kök dizinden GitHub Pages.
- Adres: `https://<kullanici-adi>.github.io/<depo-adi>/`
- `eski/` klasörü yayınlanmaz (`.gitignore`'a ekle).
- Depo kurulunca `index.html` içindeki `GERI_BILDIRIM_ADRESI` değişkenine deponun Issues adresini yaz.
- Commit/push yalnızca kullanıcı isteyince. Her anlamlı değişiklikten sonra kullanıcıya push isteyip istemediğini sor.
