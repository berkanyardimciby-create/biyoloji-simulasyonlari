// SİMÜLASYON LİSTESİ
// Ana sayfa bu listeyi okur. Yeni simülasyon eklemek için listeye bir kayıt eklemen yeterli.
//
// Alanlar:
//   id       : klasör adıyla aynı (küçük harf, Türkçe karakter yok, tire ile)
//   baslik   : kartta görünen ad
//   aciklama : kartta görünen 1 cümlelik açıklama
//   sinif    : 9 | 10 | 11 | 12 | null (null = program dışı, "Meraklısına")
//   tema     : "yasam" | "organizasyon" | "enerji" | "ekoloji" | "tepki" | "homeostazi" | "ureme" | "gen" | "ek"
//   tur      : "Süreç" | "Deney" | "Klasik deney" | "Model" | "Karşılaştırma" | "Sınıflandırma" | "Tayin anahtarı"
//   durum    : "yayinda" | "hazir" | "hazirlaniyor" | "planlanan"
//              (yayinda/hazir olanlarda "Simülasyonu aç" butonu çıkar, diğerlerinde "Yakında")
// SIRA: Kayıtlar KİTAPTAKİ SIRAYLA dizilidir; ana sayfa bu sırayı aynen gösterir
// (planlanan/hazırlanıyor olanlar da kitaptaki yerinde, "Yakında" ile). Yeni kaydı
// kitapta konunun geçtiği yere ekle.

const SIMULASYONLAR = [
  // ---- 9. sınıf — 1. Tema: Yaşam ----
  { id: "bilimsel-yontem", baslik: "Biyoloji ve Bilimsel Yöntem", aciklama: "Biyolojinin dönüm noktaları (Akşemseddin'den mRNA aşılarına), bilimin doğası, bilimsel yöntem basamakları; güve ve söğüt örnekleriyle kontrollü deney, bilim etiği.", sinif: 9, tema: "yasam", tur: "Deney", durum: "yayinda" },
  { id: "canlilarin-ortak-ozellikleri", baslik: "Canlıların Ortak Özellikleri", aciklama: "Canlı mı, cansız mı? Hücresel yapı, organizasyon, beslenme, metabolizma, boşaltım, büyüme, üreme, tepki, homeostazi, varyasyon, adaptasyon ve virüsler.", sinif: 9, tema: "yasam", tur: "Model", durum: "yayinda" },
  { id: "inorganik-bilesikler", baslik: "İnorganik Bileşikler", aciklama: "Su ve mineraller: suyun polar yapısı, adezyon, kohezyon, yüzey gerilimi, çözücülük, ısı kapasitesi ve minerallerin görevleri.", sinif: 9, tema: "yasam", tur: "Model", durum: "yayinda" },
  { id: "organik-bilesikler", baslik: "Organik Bileşikler", aciklama: "Karbohidratlar, lipitler, proteinler, enzimler, hormonlar, nükleik asitler ve vitaminler: yapı birimleri, görevleri ve ayıraçları.", sinif: 9, tema: "yasam", tur: "Model", durum: "yayinda" },
  { id: "organik-molekul-tayini", baslik: "Besinlerde Organik Molekül Tayini", aciklama: "Sanal laboratuvar: elma, süt, yumurta, ceviz gibi 11 besine Lugol, Benedict, biüret ve Sudan III damlat; renk değişiminden karbohidrat, protein ve yağı belirle.", sinif: 9, tema: "yasam", tur: "Deney", durum: "yayinda" },
  { id: "enzim-aktivitesi", baslik: "Enzim Aktivitesi", aciklama: "Aktivasyon enerjisi ve metabolik yol; sıcaklık, pH, enzim-substrat miktarı, su ve yüzey alanının etkisi. Kitaptaki katalaz, nişasta, katekol oksidaz ve lipaz deneyleri.", sinif: 9, tema: "yasam", tur: "Deney", durum: "yayinda" },

  // ---- 9. sınıf — 2. Tema: Organizasyon ----
  { id: "hucre-organeller", baslik: "Hücre ve Organeller", aciklama: "Prokaryot ve ökaryot hücre; sanal mikroskopta hücreleri incele, hayvan ve bitki hücresinde organelleri ve görevlerini keşfet.", sinif: 9, tema: "organizasyon", tur: "Model", durum: "planlanan" },
  { id: "madde-gecisi", baslik: "Hücre Zarından Madde Geçişi", aciklama: "Difüzyon, osmoz ve aktif taşıma; hücreyi farklı ortamlara koy.", sinif: 9, tema: "organizasyon", tur: "Deney", durum: "planlanan" },
  { id: "uc-domain-siniflandirma", baslik: "Canlıların Sınıflandırılması", aciklama: "Sınıflandırma kategorileri, ikili adlandırma, üç üst âlem (domain) ve ökaryotların dört âlemi; kitaba göre sade.", sinif: 9, tema: "organizasyon", tur: "Sınıflandırma", durum: "planlanan" },
  { id: "biyocesitlilik", baslik: "Biyoçeşitlilik", aciklama: "Türkiye'nin biyoçeşitliliği ve endemik türler, biyoçeşitliliği etkileyen etmenler, canlıların biyolojik ve ekonomik önemi.", sinif: 9, tema: "organizasyon", tur: "Model", durum: "planlanan" },

  // ---- 10. sınıf — 1. Tema: Enerji ----
  { id: "atp", baslik: "ATP ve Enerji", aciklama: "ATP’yi adenin, riboz ve fosfatlardan kendin kur; fosfat bağını kopar, enerjinin yolunu izle. Ekzergonik-endergonik tepkimeler, ATP-ADP döngüsü ve fosforilasyon çeşitleri (12. sınıf eki).", sinif: 10, tema: "enerji", tur: "Model", durum: "yayinda" },
  { id: "fotosentez", baslik: "Fotosentez", aciklama: "Bitkiden kloroplasta yakınlaş; ışık tepkimelerini, Calvin döngüsünü ve sınırlayıcı etkenleri (ışık, CO₂, sıcaklık) keşfet.", sinif: 10, tema: "enerji", tur: "Deney", durum: "yayinda" },
  { id: "fotosentez-deneyleri", baslik: "Fotosentez Deneyleri", aciklama: "Helmont’tan Calvin’e: fotosentezde kullanılan ve üretilen maddeler nasıl keşfedildi? Deneyleri kendin yap, atomların yolunu izle.", sinif: 10, tema: "enerji", tur: "Klasik deney", durum: "yayinda" },
  { id: "kemosentez", baslik: "Kemosentez", aciklama: "Işığın ulaşmadığı okyanus tabanında besini kim üretir? Hidrotermal bacalar, inorganik maddelerin oksidasyonu, fotosentezle karşılaştırma ve metan üreten arkeler.", sinif: 10, tema: "enerji", tur: "Süreç", durum: "yayinda" },
  { id: "hayvanlarda-sindirim", baslik: "Hayvanlarda Sindirim Yapıları", aciklama: "İnsan, kuş, etçil ve otçul memelilerde sindirim yapılarını ve görevlerini karşılaştır: kursak, taşlık, işkembe, sekum.", sinif: 10, tema: "enerji", tur: "Karşılaştırma", durum: "yayinda" },
  { id: "insanda-sindirim-sistemi", baslik: "İnsanda Sindirim Sistemi", aciklama: "Ağızdan anüse sindirim kanalı ve yardımcı organlar: karaciğer, safra kesesi, pankreas; besinin yolculuğu.", sinif: 10, tema: "enerji", tur: "Süreç", durum: "yayinda" },
  { id: "emilim-ve-tasinma", baslik: "İnsanda Emilim ve Taşınma", aciklama: "Villus ve mikrovillus, yapı birimlerinin kana ve lenfe geçişi, şilomikron; kalın bağırsakta su ve mineral emilimi; besinlerden enerji elde etme yolları.", sinif: 10, tema: "enerji", tur: "Süreç", durum: "yayinda" },
  { id: "hucresel-solunum", baslik: "Hücresel Solunum ve Fermantasyon", aciklama: "Glikozun karbonlarını mitokondriye kadar izle, ETS’de oksijeni kes, besinlerin solunuma giriş basamaklarını bul; etil alkol ve laktik asit fermantasyonu, mayalı balon deneyi.", sinif: 10, tema: "enerji", tur: "Süreç", durum: "yayinda" },

  // ---- 10. sınıf — 2. Tema: Ekoloji ----
  { id: "ekosistem", baslik: "Ekosistem Ekolojisi", aciklama: "Besin ağı, ekolojik piramit ve istilacı bir türün etkisi.", sinif: 10, tema: "ekoloji", tur: "Model", durum: "planlanan" },
  { id: "madde-donguleri", baslik: "Madde Döngüleri", aciklama: "Su, karbon ve azot döngüsünde bir halkayı kaldır, sistemin nasıl bozulduğunu gör.", sinif: 10, tema: "ekoloji", tur: "Model", durum: "planlanan" },

  // ---- 11. sınıf — 1. Tema: Tepki ----
  { id: "canlilarda-tepki", baslik: "Farklı Canlıların Uyaranlara Tepkisi", aciklama: "Kirpi, güneşgülü, denizşakayığı, amip ve uyku çiçeği uyaranlara nasıl tepki verir? Tepkinin üç basamağı; sinir sistemi, turgor ve hormonların rolü.", sinif: 11, tema: "tepki", tur: "Karşılaştırma", durum: "yayinda" },
  { id: "bitkisel-hormonlar", baslik: "Bitkisel Hormonlar", aciklama: "Oksin, sitokinin, giberellin, absisik asit ve etilen: çilekteki akenler, makasla kesilen tomurcuk, kuraklıkta kapanan stomalar ve kese kâğıdında olgunlaşan muz.", sinif: 11, tema: "tepki", tur: "Deney", durum: "yayinda" },
  { id: "tropizma-nasti", baslik: "Bitkilerde Tropizma ve Nasti Hareketleri", aciklama: "Işığın yönünü değiştir, fideyi yan yatır, kökü suya ve gübreye yönelt, küstüm otuna dokun, laleyi ısıt: tropizma (yönelim) ve nasti (ırganım) hareketleri.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "koleoptil", baslik: "Koleoptil Yönelme Deneyi", aciklama: "Işığın yönünü değiştir, oksinin bitkiyi nasıl büktüğünü izle.", sinif: 11, tema: "tepki", tur: "Klasik deney", durum: "yayinda" },
  { id: "sinirsel-iletim", baslik: "Sinirsel İletim", aciklama: "Nöronun yapısı, eşik değer ve ya hep ya hiç yasası, aksiyon potansiyeli, miyelinle atlamalı iletim ve sinapsta nörotransmitterin yolculuğu.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "goz", baslik: "Göz ve Görme", aciklama: "Gözün katmanları, görüntünün oluşumu, uyum ve 10 göz kusurunun düzeltilmesi; renk görme ön taraması.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "kulak", baslik: "Kulak ve İşitme", aciklama: "Ses dalgasının kulakta sinir uyarısına dönüşmesi.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "burun", baslik: "Burun ve Koku Alma", aciklama: "Sarı bölge ve koku reseptörleri; koku moleküllerinin koku soğancığına, oradan talamusa uğramadan beyne yolculuğu; kokunun yönü ve duyu adaptasyonu.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "dil", baslik: "Dil ve Tat Alma", aciklama: "Papilla, tat tomurcuğu ve kemoreseptörler; tükürükte çözünen tat moleküllerinden talamus üzerinden tat alma merkezine giden yol; dilin her bölgesi her tadı algılar.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "deri", baslik: "Deri ve Dokunma", aciklama: "Üst deri ve alt derinin yapısı; dokunma, basınç, sıcaklık ve ağrıyı algılayan reseptörler; alt derideki lifler terleme, sıcak ve soğuk ortamda deri.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "hayvanlarda-sinir-sistemi", baslik: "Hayvanlarda Sinir Sistemi Farklılıkları", aciklama: "Süngerden memeliye: uyarının sinir ağında ve ip merdivende yayılışını izle; sinir şeridinin yeri, omurgalı beyinlerinin karşılaştırılması ve karşılaştırma tablosu.", sinif: 11, tema: "tepki", tur: "Karşılaştırma", durum: "yayinda" },
  { id: "insanda-sinir-sistemi", baslik: "İnsanda Sinir Sistemi", aciklama: "Duyu, ara ve motor nöron; tıklanabilir şemada merkezî ve çevresel sinir sistemi; beyin zarları ve BOS, gri ve ak madde, ön-orta-arka beyin, omurilik kesiti, somatik ve otonom sinir sistemi.", sinif: 11, tema: "tepki", tur: "Model", durum: "yayinda" },
  { id: "refleks", baslik: "Refleks Mekanizması", aciklama: "Refleks yayındaki yapılar; parmak ucundan kasa uyartının yolculuğu, elin acıdan önce çekilmesi; diz kapağı refleksinde kasılan ve gevşeyen kas.", sinif: 11, tema: "tepki", tur: "Süreç", durum: "yayinda" },
  { id: "destek-ve-hareket", baslik: "Destek ve Hareket Sistemi", aciklama: "Kemik ve kıkırdak doku, kemik çeşitleri, iskelet ve omurga, eklemler, üç kas çeşidi; kolu bükerken antagonist kasları izle, vücuttaki üç kaldıraç tipini dene.", sinif: 11, tema: "tepki", tur: "Model", durum: "yayinda" },
  { id: "kas-kasilmasi", baslik: "İskelet Kaslarının Kasılma ve Gevşeme Mekanizması", aciklama: "Eşik şiddeti ve ya hep ya hiç; kas sarsı grafiği ve fizyolojik tetanus; sarkomerin bantları; kaydırıcıyla aktin miyozin üzerinde kayar, Ca²⁺ ile kasılma başlar; kasın enerjisi ve laktatın yolculuğu.", sinif: 11, tema: "tepki", tur: "Model", durum: "yayinda" },
  { id: "bagisiklik-salgin", baslik: "Bağışıklık ve Salgın", aciklama: "Aktif ve pasif bağışıklık; aşılanma oranını değiştir, salgını izle.", sinif: 11, tema: "tepki", tur: "Model", durum: "planlanan" },

  // ---- 11. sınıf — 2. Tema: Homeostazi ----
  { id: "endokrin-sistem", baslik: "Endokrin Sistem ve Homeostazi", aciklama: "Hormon salgılayan bezler ve hormonların vücudun iç dengesini korumadaki görevleri.", sinif: 11, tema: "homeostazi", tur: "Model", durum: "planlanan" },
  { id: "dolasim-sistemi", baslik: "Dolaşım Sistemi ve Homeostazi", aciklama: "Kalp, damarlar, kan ve lenf; kılcal damarda madde alışverişi ve dolaşımın iç dengeyi korumadaki rolü.", sinif: 11, tema: "homeostazi", tur: "Süreç", durum: "planlanan" },
  { id: "solunum-sistemi", baslik: "Solunum Sistemi ve Homeostazi", aciklama: "Solunum yolları, alveollerde gaz alışverişi ve solunumun iç dengeyi korumadaki rolü.", sinif: 11, tema: "homeostazi", tur: "Süreç", durum: "planlanan" },
  { id: "bosaltim-sistemi", baslik: "Boşaltım Sistemi ve Homeostazi", aciklama: "Kan nefronda nasıl süzülür, hangi maddeler geri emilir, idrar nasıl oluşur? Böbreğin iç dengeyi korumadaki rolünü izle.", sinif: 11, tema: "homeostazi", tur: "Süreç", durum: "planlanan" },
  { id: "sistemlerin-esgudumu", baslik: "Homeostazide Sistemlerin Eş Güdümü", aciklama: "Sinir, endokrin, dolaşım, solunum ve boşaltım sistemleri iç dengeyi korumak için birlikte nasıl çalışır?", sinif: 11, tema: "homeostazi", tur: "Model", durum: "planlanan" },
  { id: "seker-metabolizmasi", baslik: "İnsanda Şeker Metabolizması", aciklama: "İnsülin-glukagon dengesi; tip 1 ve tip 2 diyabet senaryoları.", sinif: 11, tema: "homeostazi", tur: "Model", durum: "planlanan" },

  // ---- 12. sınıf — eski kitap: Genden Proteine, Bitki Biyolojisi ----
  { id: "nukleik-asitlerin-kesfi", baslik: "Nükleik Asitlerin Keşfi", aciklama: "Miescher'den Watson–Crick'e: DNA'nın kalıtım maddesi olduğu hangi deneylerle anlaşıldı?", sinif: 12, tema: "gen", tur: "Klasik deney", durum: "yayinda" },
  { id: "dna-replikasyonu", baslik: "DNA Replikasyonu", aciklama: "DNA kendini nasıl eşler? Helikaz, DNA polimeraz ve ligazı çatalda izle; üç modeli Meselson–Stahl deneyiyle sına, melezlik hesapla.", sinif: 12, tema: "gen", tur: "Model", durum: "yayinda" },
  { id: "protein-sentezi", baslik: "Protein Sentezi", aciklama: "Amino asit sırası DNA'da nasıl saklanır, nasıl okunur? Transkripsiyon, genetik kod ve translasyonu kesintisiz izle.", sinif: 12, tema: "gen", tur: "Süreç", durum: "yayinda" },
  { id: "biyoteknoloji", baslik: "Genetik Mühendisliği ve Biyoteknoloji", aciklama: "Bakteride gen klonlama, DNA parmak izi ve elektroforezle suç ve babalık vakası, kök hücre türleri, Dolly’nin klonlanması, model organizmalar, GDO, biyogüvenlik ve biyoetik.", sinif: 12, tema: "gen", tur: "Süreç", durum: "yayinda" },
  { id: "kemosentez-12", baslik: "Kemosentez (12. sınıf)", aciklama: "Nitrosomonas ve Nitrobacter topraktaki azotu nasıl dönüştürür? Nitrifikasyon ve denitrifikasyon, ETS ve Calvin döngüsü, kükürt bakterileri, metan üreten arkeler.", sinif: 12, tema: "enerji", tur: "Süreç", durum: "yayinda" },
  { id: "bitkilerde-eseyli-ureme", baslik: "Bitkilerde Eşeyli Üreme", aciklama: "Çiçeğin kısımları, tozlaşma, döllenme, tohum ve meyve oluşumu.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "planlanan" },

  // ---- 12. sınıf — TYMM planı (üreme ve kalıtım) ----
  { id: "mitoz", baslik: "Mitoz Bölünme", aciklama: "Evreleri sırayla izle; kromozom sayısının nasıl korunduğunu gör, kolşisinin etkisini dene.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "yayinda" },
  { id: "mayoz", baslik: "Mayoz Bölünme", aciklama: "Krossing over, kromozom sayısının yarıya inişi ve dört farklı hücre; ayrılmamanın sonucunu ve kromozom anomalilerini gör.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "yayinda" },
  { id: "mitoz-mayoz-karsilastirma", baslik: "Mitoz ve Mayoz Karşılaştırması", aciklama: "Aynı hücreyi yan yana mitoz ve mayozla böl; tetrat, krossing over, anafazda ne ayrıldığı ve sonuçtaki farkı gözünle gör.", sinif: 12, tema: "ureme", tur: "Karşılaştırma", durum: "yayinda" },
  { id: "gametogenez", baslik: "Spermatogenez ve Oogenez", aciklama: "Sperm ve yumurta oluşumunu yan yana izle; eşit olmayan sitoplazma bölünmesini, kutup hücrelerini ve oositin Profaz I'de yıllarca beklemesini yaş kaydırıcısıyla gör.", sinif: 12, tema: "ureme", tur: "Karşılaştırma", durum: "yayinda" },
  { id: "menstrual-dongu", baslik: "Menstrual Döngü", aciklama: "Hormon düzeylerini, yumurtalık ve rahimdeki değişimleri eşzamanlı izle; geri bildirimi, döllenme olursa ve hormon deneylerini gör.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "yayinda" },
  { id: "ureme-cesitleri", baslik: "Canlılarda Üreme Çeşitleri", aciklama: "Eşeyli ve eşeysiz üremeyi örneklerle karşılaştır.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "planlanan" },
  { id: "embriyonik-gelisim", baslik: "Embriyonik Gelişim", aciklama: "Döllenmeden doğuma: bölünme, blastula, gastrula ve organ oluşumunu haftalara göre izle.", sinif: 12, tema: "ureme", tur: "Süreç", durum: "planlanan" },
  { id: "caprazlama", baslik: "Çaprazlama Laboratuvarı", aciklama: "Mendel çaprazlamaları, kan grupları, eşeye bağlı kalıtım ve soyağacı.", sinif: 12, tema: "gen", tur: "Model", durum: "planlanan" },

  // ---- Program dışı (Meraklısına) ----
  { id: "dogal-secilim", baslik: "Doğal Seçilim", aciklama: "Ortamın rengini değiştir, kuşaklar boyunca fenotip oranlarını izle.", sinif: null, tema: "ek", tur: "Model", durum: "planlanan" },
  { id: "pasteur", baslik: "Pasteur'ün Kuğu Boyunlu Şişesi", aciklama: "Kendiliğinden oluş görüşünün deneyle çürütülmesi.", sinif: null, tema: "ek", tur: "Klasik deney", durum: "planlanan" },
  { id: "terleme-stoma", baslik: "Terleme ve Stoma", aciklama: "Işık, nem ve rüzgârın bitkideki su kaybına etkisi.", sinif: null, tema: "ek", tur: "Deney", durum: "planlanan" },
  { id: "siniflandirma", baslik: "Canlıların Sınıflandırılması (Ayrıntılı)", aciklama: "6 alemden familyalara kadar inen ayrıntılı ağaç, yüzlerce canlıyla arama ve gruba yerleştirme. Kitaptakinden ayrıntılı.", sinif: null, tema: "ek", tur: "Sınıflandırma", durum: "yayinda" },
  { id: "arthropoda-anahtari", baslik: "Arthropoda Tayin Anahtarı", aciklama: "Eklem bacaklıları sorularla adım adım tanımla. (Omurgasızların kendi içindeki sınıflandırması programda yok.)", sinif: null, tema: "ek", tur: "Tayin anahtarı", durum: "yayinda" }
];
