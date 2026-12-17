// BİYOLOJİ TERİMLERİ SÖZLÜĞÜ — tüm sayfaların ortak sözlüğü
// Sözlük düğmesine ilk basıldığında yüklenir (ortak/sozluk.js).
//
// Alanlar:
//   t : terim (alfabetik sıralama otomatik; sırayla yazmak gerekmez)
//   d : tanım. Başka bir terime bağlantı için [[Terim]] yaz (sözlükte o terime gider).
//   k : kitap kaynağı ("10. sınıf s. 17" gibi; sınıf mutlaka yazılır)
//   s : ilgili simülasyonlar: 'id#adım' (ör. 'fotosentez#isik'; adım = sayfadaki data-adim). İlk yazılan asıl sayfa.
//       ATP'de çeşit seçmek için 'atp#cesit&fs=foto'. Adımı olmayan: yalnız 'id'.
//
// Sayfalardan sözlüğe atıf: <a data-sozluk="Fosforilasyon">fosforilasyon</a>
// (parantezli adlarda parantezden önceki kısım yeter: data-sozluk="ATP").

var SOZLUK_VERI = [
  // ---- Enerji ve ATP (10. sınıf 1.1; 12. sınıf 2.1.1) ----
  { t: 'Enerji', d: 'İş yapabilme yeteneği ya da bir değişikliğe neden olma kapasitesi. Yok olmaz; bir biçimden başka bir biçime aktarılabilir ve dönüştürülebilir.', k: '10. sınıf s. 17', s: ['atp#enerji'] },
  { t: 'Metabolizma', d: 'Canlılarda gerçekleşen yapım ve yıkım tepkimelerinin tümü.', k: '12. sınıf s. 65', s: ['atp#enerji', 'enzim-aktivitesi#yol'] },
  { t: 'Kış uykusu (hibernasyon)', d: 'Uykuya benzer uzun süreli hareketsizlik hâli; vücut sıcaklığı azalır, kalp atımı ve nefes alışverişi yavaşlar, [[metabolizma]] hızı en düşük seviyeye iner.', k: '10. sınıf s. 14', s: ['atp#tahmin'] },
  { t: 'ATP (adenozin trifosfat)', d: 'Yaşamsal faaliyetlerde kullanılan enerji kaynağı. [[Nükleotit]] yapıdadır: [[adenin]], [[riboz]] ve üç fosfat grubundan oluşur. Hücrede depolanmaz; anlık üretilir ve tüketilir. Örneğin helikaz ve DNA ligazın çalışmasında, amino asitlerin aktifleşmesinde harcanır.', k: '10. sınıf s. 17; 12. sınıf s. 27–28, 38', s: ['atp#yapi', 'hucresel-solunum#oks', 'fotosentez#isik'] },
  { t: 'ADP (adenozin difosfat)', d: '[[AMP]]’ye bir fosfat bağlanmasıyla oluşur. [[ATP]]’nin hidrolizinde ATP’den bir fosfat koptuğunda geriye kalan moleküldür.', k: '10. sınıf s. 17–18', s: ['atp#hidroliz'] },
  { t: 'AMP (adenozin monofosfat)', d: '[[Adenozin]]e bir fosfat bağlanmasıyla oluşur. [[ADP]]’den bir fosfat daha koparsa AMP oluşur.', k: '10. sınıf s. 17; 12. sınıf s. 66', s: ['atp#yapi'] },
  { t: 'Adenozin', d: '[[Adenin]] bazına [[riboz]] şekeri bağlanmasıyla oluşan molekül (nükleozit).', k: '10. sınıf s. 17', s: ['atp#yapi'] },
  { t: 'Adenin', d: 'Çift halkalı ([[pürin]]) azotlu organik baz. Nükleik asitlerin ve [[ATP]]’nin yapısında bulunur.', k: '10. sınıf s. 17; 12. sınıf s. 19', s: ['atp#yapi', 'nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Riboz', d: 'Beş karbonlu şeker. [[RNA]]’nın ve [[ATP]]’nin yapısında bulunur.', k: '10. sınıf s. 17; 12. sınıf s. 23', s: ['atp#yapi', 'nukleik-asitlerin-kesfi#rna'] },
  { t: 'İnorganik fosfat (Pi)', d: '[[ATP]]’nin hidrolizinde ATP’den ayrılan fosfat grubu; [[fosforilasyon]]da ADP’ye yeniden eklenir.', k: '10. sınıf s. 18', s: ['atp#hidroliz'] },
  { t: 'Fosfat bağları', d: '[[ATP]]’de fosfatlar arasındaki bağlar. [[Hidroliz]] edildiklerinde kopar ve enerji açığa çıkar.', k: '10. sınıf s. 17–18', s: ['atp#yapi'] },
  { t: 'Fosforilasyon', d: '[[ADP]] molekülüne enerji ve inorganik fosfat eklenerek ATP sentezlenmesi. Sırasında su açığa çıkar: ADP + Pi + Enerji → ATP + H₂O.', k: '10. sınıf s. 18', s: ['atp#dongu', 'hucresel-solunum#oks', 'fotosentez#isik'] },
  { t: 'Defosforilasyon', d: '[[ATP]]’nin su ile hidroliz edilerek yapısından bir fosfatın koparılması ve enerji açığa çıkması: ATP + H₂O → ADP + Pi + Enerji.', k: '10. sınıf s. 18', s: ['atp#hidroliz'] },
  { t: 'Ekzergonik tepkime', d: 'Enerjinin açığa çıktığı (enerji veren) tepkime. Hücredeki çoğu yıkım tepkimesi ekzergoniktir (ör. solunum, fermantasyon).', k: '10. sınıf s. 18', s: ['atp#tepkime', 'hucresel-solunum#nefes'] },
  { t: 'Endergonik tepkime', d: 'Gerçekleşmesi için enerji gereken (enerji alan) tepkime. Yapım tepkimeleri endergoniktir (ör. protein sentezi, aktif taşıma, kas hareketi, sinirsel iletim).', k: '10. sınıf s. 18; 12. sınıf s. 67', s: ['atp#tepkime'] },
  { t: 'ATP döngüsü', d: '[[ATP]] molekülünün hücrede metabolik faaliyetlerde kullanılmak üzere yıkılıp yeniden sentezlenmesi.', k: '10. sınıf s. 18', s: ['atp#dongu'] },
  { t: 'Substrat düzeyinde fosforilasyon', d: 'Yapısında fosfat bulunan bir substrattan enzim yardımıyla ADP’ye fosfat aktarılarak ATP sentezlenmesi. Oksijenli solunum, oksijensiz solunum ve fermantasyon yapan canlıların hepsinde görülür.', k: '12. sınıf s. 68', s: ['atp#cesit&fs=sub', 'hucresel-solunum#oks'] },
  { t: 'Oksidatif fosforilasyon', d: 'Elektronların taşınması sırasında açığa çıkan enerjiyle ATP sentezlenmesi. Oksijenli solunumun [[ETS]] evresinde ve [[kemosentez]]de görülür.', k: '12. sınıf s. 68', s: ['atp#cesit&fs=oks', 'hucresel-solunum#ets'] },
  { t: 'Fotofosforilasyon', d: 'Işık enerjisiyle ATP sentezlenmesi. Klorofilli canlılarda fotosentezde gerçekleşir.', k: '10. sınıf s. 23; 12. sınıf s. 68', s: ['atp#cesit&fs=foto', 'fotosentez#isik'] },
  { t: 'Elektron taşıma sistemi (ETS)', d: 'Elektronları bir molekülden diğerine aktaran sistem; aktarım sırasında elektronlardaki enerjinin bir kısmıyla ATP sentezlenir, bir kısmı ısı olarak uzaklaşır.', k: '10. sınıf s. 22', s: ['hucresel-solunum#ets', 'fotosentez#isik', 'atp#cesit&fs=oks'] },
  { t: 'Kemosentez', d: 'Güneş ışığı yerine kimyasal maddeleri kullanarak organik madde üretimi. Kemosentezde [[oksidatif fosforilasyon]] gerçekleşir.', k: '10. sınıf s. 13; 12. sınıf s. 68', s: ['atp#cesit&fs=oks'] },

  // ---- Bağlar, yapım ve yıkım ----
  { t: 'Hidroliz', d: 'Bir molekülün su kullanılarak parçalanması. Polimerler hidrolizle monomerlerine ayrılır; sindirim bir hidroliz olayıdır. ATP’nin fosfat bağları da hidrolizle kopar.', k: '10. sınıf s. 18', s: ['organik-bilesikler#tanim', 'atp#hidroliz', 'insanda-sindirim-sistemi#yolculuk'] },
  { t: 'Dehidrasyon', d: 'Su çıkışıyla gerçekleşen birleşme. Monomerler dehidrasyonla bağlanarak polimerleri oluşturur; ADP’ye fosfat eklenerek ATP sentezlenirken de su açığa çıkar. Karşıtı [[hidroliz]]dir.', k: '10. sınıf s. 18', s: ['organik-bilesikler#tanim', 'atp#dongu'] },
  { t: 'Glikozit bağı', d: 'Karbohidratlarda monosakkaritleri birbirine bağlayan bağ. Nükleotitlerde azotlu organik baz ile beş karbonlu şeker arasındaki bağa da glikozit bağı denir (ATP’de adenin ile riboz arasında).', k: '10. sınıf s. 17; 12. sınıf s. 20', s: ['organik-bilesikler#karbo', 'atp#yapi', 'nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Ester bağı', d: 'Lipitlerde gliserol ile yağ asitleri arasında kurulan bağ. ATP’de riboz şekeri ile fosfat grubu arasındaki bağ da ester bağıdır.', k: '10. sınıf s. 17', s: ['organik-bilesikler#lipit', 'atp#yapi'] },
  { t: 'Fosfoester bağı', d: 'Nükleozit ile fosfat grubu arasındaki bağ.', k: '12. sınıf s. 20', s: ['nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Fosfodiester bağı', d: 'Nükleotitleri birbirine bağlayarak nükleik asit zincirini oluşturan bağ.', k: '12. sınıf s. 20', s: ['nukleik-asitlerin-kesfi#dna', 'dna-replikasyonu#enzim'] },
  { t: 'Peptit bağı', d: 'Amino asitler arasında kurulan bağ; her peptit bağında bir molekül su açığa çıkar. Protein sentezinde ribozomda kurulur.', k: '12. sınıf s. 25, 58', s: ['organik-bilesikler#protein', 'protein-sentezi#translasyon'] },
  { t: 'Zayıf hidrojen bağı', d: '[[DNA]]’nın iki zincirini bir arada tutan bağlar. A–T arasında iki, G–C arasında üç tane bulunur.', k: '12. sınıf s. 21', s: ['nukleik-asitlerin-kesfi#dna', 'dna-replikasyonu#enzim'] },

  // ---- Nükleik asitler ----
  { t: 'Nükleotit', d: 'Nükleik asitlerin yapı birimi. Azotlu organik baz, beş karbonlu şeker ve fosfat grubundan oluşur. [[ATP]] de nükleotit yapıdadır; RNA’daki adenin nükleotidinden farkı üç fosfat taşımasıdır.', k: '10. sınıf s. 17; 12. sınıf s. 20', s: ['nukleik-asitlerin-kesfi#nukleotit', 'organik-bilesikler#nukleik', 'atp#yapi'] },
  { t: 'Deoksiribonükleotit', d: '[[DNA]]’nın yapı birimi; deoksiriboz şekeri içerir.', k: '12. sınıf s. 20', s: ['nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Ribonükleotit', d: '[[RNA]]’nın yapı birimi; [[riboz]] şekeri içerir.', k: '12. sınıf s. 23', s: ['nukleik-asitlerin-kesfi#rna'] },
  { t: 'Pürin', d: 'Çift halkalı azotlu organik bazlar: [[adenin]] (A) ve guanin (G).', k: '12. sınıf s. 19', s: ['nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Pirimidin', d: 'Tek halkalı azotlu organik bazlar: sitozin (C), timin (T) ve urasil (U).', k: '12. sınıf s. 19', s: ['nukleik-asitlerin-kesfi#nukleotit'] },
  { t: 'Antiparalel', d: '[[DNA]]’nın iki zincirinin birbirine zıt yönde (5’→3’ ve 3’→5’) uzanması.', k: '12. sınıf s. 20', s: ['nukleik-asitlerin-kesfi#dna', 'dna-replikasyonu#catal'] },
  { t: 'DNA (deoksiribonükleik asit)', d: 'Çift zincirli sarmal yapıdadır; kalıtsal bilgiyi taşır ve yaşamsal faaliyetleri yönetir. Yapı birimi [[deoksiribonükleotit]]tir.', k: '12. sınıf s. 20–22', s: ['nukleik-asitlerin-kesfi#dna', 'dna-replikasyonu#orijin', 'protein-sentezi#transkripsiyon'] },
  { t: 'RNA (ribonükleik asit)', d: 'Tek zincirlidir, [[riboz]] şekeri ve urasil bazı içerir; kendini eşleyemez. Çeşitleri: [[mRNA]], [[tRNA]], [[rRNA]].', k: '12. sınıf s. 23', s: ['nukleik-asitlerin-kesfi#rna', 'protein-sentezi#transkripsiyon'] },
  { t: 'mRNA (mesajcı RNA)', d: 'Protein sentezi için gerekli genetik bilgiyi DNA’dan alıp ribozoma iletir; [[kodon]]ları taşır.', k: '12. sınıf s. 24', s: ['protein-sentezi#transkripsiyon', 'nukleik-asitlerin-kesfi#rna'] },
  { t: 'tRNA (taşıyıcı RNA)', d: 'Amino asitleri sitoplazmadan ribozoma taşır; bir ucunda [[antikodon]], diğer ucunda amino asit bağlanan bölüm bulunur.', k: '12. sınıf s. 24–25', s: ['protein-sentezi#translasyon', 'nukleik-asitlerin-kesfi#rna'] },
  { t: 'rRNA (ribozomal RNA)', d: '[[Ribozom]]un yapısına katılır; enzim gibi davranarak amino asitleri birbirine bağlar.', k: '12. sınıf s. 25', s: ['protein-sentezi#translasyon', 'nukleik-asitlerin-kesfi#rna'] },
  { t: 'Gen', d: 'Belirli bir özelliği ifade eden, proteinleri kodlayan ve bir karakterin oluşumunda görev yapan [[DNA]] parçası.', k: '12. sınıf s. 26', s: ['nukleik-asitlerin-kesfi#organizasyon', 'protein-sentezi#kod', 'biyoteknoloji#gen'] },
  { t: 'Kromozom', d: '[[DNA]]’nın histon proteinlerine sarılarak kısalıp kalınlaşmasıyla oluşan yapı.', k: '12. sınıf s. 26', s: ['nukleik-asitlerin-kesfi#organizasyon', 'mitoz#deney', 'mayoz#deney'] },
  { t: 'Mutasyon', d: 'Kalıtım materyalinin yapısının veya sayısının değişimi. Sebep olan etkenlere [[mutajen]] denir.', k: '12. sınıf s. 207, 212', s: ['protein-sentezi'] },
  { t: 'Mutajen', d: '[[Mutasyon]]a sebep olan etken. Kitapta sayılan sebepler: radyasyon, X ışınları, UV (ultraviyole = mor ötesi) ışınlar, kimyasal maddeler, virüsler.', k: '12. sınıf s. 208', s: ['protein-sentezi'] },

  // ---- DNA replikasyonu ----
  { t: 'Replikasyon (eşlenme)', d: '[[DNA]]’nın hücre bölüneceği zaman kendini eşlemesi. [[Yarı korunumlu eşlenme]] şeklindedir.', k: '12. sınıf s. 27', s: ['dna-replikasyonu#orijin', 'protein-sentezi#dogma'] },
  { t: 'Replikasyon orijini', d: '[[Replikasyon]]un başladığı nokta. Prokaryotlarda bir, ökaryotlarda çok sayıdadır.', k: '12. sınıf s. 27', s: ['dna-replikasyonu#orijin'] },
  { t: 'Replikasyon çatalı', d: '[[Helikaz]] etkisiyle DNA üzerinde zincirlerin ayrıldığı bölge.', k: '12. sınıf s. 28', s: ['dna-replikasyonu#catal'] },
  { t: 'Helikaz', d: 'DNA’nın iki ipliğini bir arada tutan hidrojen bağlarını yıkan enzim; [[ATP]] harcanır. Eşlenmede zincirleri helikaz açar; transkripsiyonda bu işi [[RNA polimeraz]]ın kendisi yapar.', k: '12. sınıf s. 27', s: ['dna-replikasyonu#enzim', 'protein-sentezi#transkripsiyon'] },
  { t: 'DNA polimeraz', d: 'Kalıp DNA zincirine uygun nükleotitleri ekleyerek yeni zincir sentezleyen enzim; hataların onarımında da görev yapar.', k: '12. sınıf s. 28', s: ['dna-replikasyonu#enzim'] },
  { t: 'DNA ligaz', d: '[[Okazaki parçaları]]nı fosfodiester bağlarıyla birleştiren enzim; [[ATP]] harcanır.', k: '12. sınıf s. 28', s: ['dna-replikasyonu#enzim', 'biyoteknoloji#gen'] },
  { t: 'Okazaki parçaları', d: 'Kesintili sentezlenen yeni DNA zincirindeki parçalar; [[DNA ligaz]] ile birleştirilir.', k: '12. sınıf s. 28', s: ['dna-replikasyonu#catal'] },
  { t: 'Yarı korunumlu eşlenme', d: 'DNA’nın her bir ipliğinin kalıp görevi yaparak yeni bir iplik oluşturması; her yeni DNA bir eski zincir taşır.', k: '12. sınıf s. 28', s: ['dna-replikasyonu#modeller'] },

  // ---- Protein sentezi ----
  { t: 'Transkripsiyon (yazılım)', d: '[[RNA polimeraz]]ın DNA’nın [[kalıp zincir]]ine göre mRNA sentezlemesi.', k: '12. sınıf s. 38', s: ['protein-sentezi#transkripsiyon'] },
  { t: 'RNA polimeraz', d: 'DNA’nın gen bölgesini açarak mRNA’yı sentezleyen ve sonra bölgeyi tekrar sarmal hâle getiren enzim. Eşlenmede zincirleri [[helikaz]] açar; transkripsiyonda bu işi RNA polimerazın kendisi yapar.', k: '12. sınıf s. 38', s: ['protein-sentezi#transkripsiyon'] },
  { t: 'Kalıp zincir', d: 'mRNA sentezinde DNA’nın şifre veren zinciri (TAC ile başlar).', k: '12. sınıf s. 38', s: ['protein-sentezi#transkripsiyon'] },
  { t: 'Kalıp olmayan zincir', d: 'mRNA sentezinde DNA’nın şifre vermeyen zinciri. Okunmaz; ama dizisi mRNA’ya benzer (T yerine U gelir).', k: '12. sınıf s. 38', s: ['protein-sentezi#transkripsiyon'] },
  { t: 'Ribozom', d: 'Protein sentezinin gerçekleştiği organel; küçük ve büyük alt birimlerden oluşur.', k: '12. sınıf s. 25, 38–39', s: ['protein-sentezi#translasyon'] },
  { t: 'Genetik şifre (genetik kod)', d: 'Amino asitleri temsil eden DNA ipliğindeki bilgiler; üçlü şifreler şeklindedir ve evrenseldir.', k: '12. sınıf s. 36–37', s: ['protein-sentezi#kod'] },
  { t: 'Kodon', d: 'Özel bir amino asidi şifreleyen ve üç nükleotitten oluşan birim ([[mRNA]]’daki üçlü).', k: '12. sınıf s. 35', s: ['protein-sentezi#kod'] },
  { t: 'Antikodon', d: '[[Kodon]]lara uygunluk gösteren [[tRNA]]’daki üçlü nükleotit dizisi.', k: '12. sınıf s. 38', s: ['protein-sentezi#translasyon'] },
  { t: 'Başlatma kodonu', d: 'AUG. Protein sentezini başlatır ve metiyonini şifreler.', k: '12. sınıf s. 35, 37', s: ['protein-sentezi#kod'] },
  { t: 'Durdurma (bitiş) kodonu', d: 'UAA, UAG, UGA. tRNA’da karşılıkları yoktur; protein sentezini sonlandırır.', k: '12. sınıf s. 35, 37', s: ['protein-sentezi#kod'] },
  { t: 'Translasyon (okuma)', d: '[[mRNA]]’nın ribozomda okunarak protein sentezlenmesi.', k: '12. sınıf s. 38', s: ['protein-sentezi#translasyon'] },
  { t: 'Polipeptit', d: 'Amino asitlerin [[peptit bağı]]yla bağlanmasıyla oluşan zincir.', k: '12. sınıf s. 38–39', s: ['protein-sentezi#translasyon', 'organik-bilesikler#protein'] },
  { t: 'Protein', d: 'Amino asitlerin peptit bağlarıyla bağlanmasıyla oluşan; yapı elemanı, hormon, enzim, taşıyıcı gibi görevler yapan polimer.', k: '12. sınıf s. 221', s: ['organik-bilesikler#protein', 'protein-sentezi#amino'] },
  { t: 'Polizom (poliribozom)', d: 'Bir mRNA üzerine birden fazla ribozomun tutunmasıyla oluşan yapı.', k: '12. sınıf s. 39', s: ['protein-sentezi#translasyon'] },
  { t: 'Santral dogma', d: 'DNA’daki genetik bilginin [[replikasyon]], [[transkripsiyon]] ve [[translasyon]]la aktarımı.', k: '12. sınıf s. 39', s: ['protein-sentezi#dogma'] },
  { t: 'Çekirdek poru', d: 'Ökaryot hücrede mRNA’nın çekirdekten sitoplazmaya geçtiği açıklık.', k: '12. sınıf s. 60', s: ['protein-sentezi#transkripsiyon'] },

  // ---- Bitkisel hormonlar (11. sınıf 1.2) ----
  { t: 'Bitkisel hormon', d: 'Bitki hücreleri arasındaki iletişimi sağlayan kimyasal madde. Aktif büyüme gösteren kök ve gövde uçlarında, tomurcuklarda, tohumlarda, meyvelerde ve genç yapraklarda üretilir; iletim demetleriyle ya da difüzyonla taşınır. Hücre bölünmesini, uzamasını ve farklılaşmasını etkiler: [[oksin]], [[sitokinin]], [[giberellin]], [[absisik asit]], [[etilen]].', k: '11. sınıf s. 24', s: ['bitkisel-hormonlar#nedir'] },
  { t: 'Oksin', d: 'Büyüme hormonu. Sürgün uçlarında, genç yapraklarda, gelişen meyve ve tohumlarda üretilir; hücre bölünmesini ve boyca uzamayı sağlar. Yan tomurcukları baskılar, ışığa yönelmede ışık almayan tarafta hücre uzamasını artırır, yan kök oluşumunu teşvik eder. Çeliklerin köklendirilmesinde kullanılır.', k: '11. sınıf s. 24', s: ['bitkisel-hormonlar#oksin', 'bitkisel-hormonlar#yonelme', 'koleoptil'] },
  { t: 'Aken', d: 'Çileğin üzerindeki nokta şeklindeki yapılar. [[Oksin]] üreterek meyvenin normal büyümesini sağlar; akenleri alınmış çilek normal gelişemez.', k: '11. sınıf s. 24', s: ['bitkisel-hormonlar#oksin'] },
  { t: 'Çelik', d: 'Bitkiden köklendirmek için alınan parça. Köklendirmede [[oksin]] hormonundan yararlanılır.', k: '11. sınıf s. 24', s: ['bitkisel-hormonlar#oksin'] },
  { t: 'Sitokinin', d: 'Hücre bölünmesini (sitokinez) teşvik eden hormon. Kök, embriyo, büyüyen yaprak ve meyvede üretilir. Yan tomurcuklardan dal oluşumunu uyarır, klorofil sentezini artırır, yaprak ve çiçeklerin yaşlanmasını geciktirir.', k: '11. sınıf s. 25', s: ['bitkisel-hormonlar#sitokinin'] },
  { t: 'Sitokinez', d: 'Sitoplazma bölünmesi. [[Sitokinin]] hormonu adını sitokinezi teşvik etmesinden alır.', k: '11. sınıf s. 25', s: ['bitkisel-hormonlar#sitokinin', 'mitoz#deney'] },
  { t: 'Giberellin', d: 'Bitki boyu uzamasında etkili hormon; eksikliğinde bitkiler cüce kalır. Tohumun uyku durumunu ([[dormansi]]) kaldırıp çimlenmeyi başlatır, tomurcuklanma ve çiçeklenmeyi teşvik eder; iri ve çekirdeksiz meyve oluşumunda kullanılır.', k: '11. sınıf s. 25', s: ['bitkisel-hormonlar#giberellin'] },
  { t: 'Dormansi', d: 'Tohumun uyku durumu. [[Giberellin]] dormansiyi ortadan kaldırır, [[absisik asit]] tohumun uykuda kalmasını sağlar.', k: '11. sınıf s. 25–26', s: ['bitkisel-hormonlar#giberellin'] },
  { t: 'Absisik asit (ABA)', d: 'Stres altındaki bitkilerin bolca sentezlediği hormon. Kuraklıkta [[stoma]]ların kapanmasına etki ederek su kaybını önler; genellikle büyümeyi engeller, tomurcukları ve tohumu uykuda tutar.', k: '11. sınıf s. 26', s: ['bitkisel-hormonlar#aba'] },
  { t: 'Stoma', d: 'Yaprak yüzeyindeki gözenek; iki bekçi hücresi arasında bulunur. Kuraklıkta [[absisik asit]] etkisiyle kapanır.', k: '11. sınıf s. 26', s: ['bitkisel-hormonlar#aba'] },
  { t: 'Etilen', d: 'Gaz hâlindeki bitkisel hormon; tüm organlarda, en yoğun yaşlı dokularda ve olgunlaşan meyvelerde üretilir. Meyvelerin olgunlaşmasını ve tatlanmasını sağlar, difüzyonla yayılarak yakındaki meyveleri de olgunlaştırır, yaprak dökülmesini tetikler; stres koşullarında salgısı artar.', k: '11. sınıf s. 26', s: ['bitkisel-hormonlar#etilen'] },
  { t: 'Bitki gelişim düzenleyicileri (BGD)', d: 'Tarımda kullanılan, doğal ya da sentetik bitkisel hormonlar. Verimi ve kaliteyi artırmak, meyvelerin olgunlaşmasını sağlamak ya da bozulmasını engellemek için kullanılır; aşırı dozda kullanımı insan sağlığını ve ekosistemi olumsuz etkiler.', k: '11. sınıf s. 26', s: ['bitkisel-hormonlar#tarim'] },

  // ---- Tropizma ve nasti (11. sınıf 1.3) ----
  { t: 'Tropizma (yönelim)', d: 'Bitkilerde uyaranın yönüne bağlı gerçekleşen hareket; çevresel uyaranların etkisiyle salgılanan hormonlarla kontrol edilir. Uyarana doğru ise pozitif (+), tersi yönde ise negatif (−) tropizma: [[fototropizma]], [[geotropizma]], [[hidrotropizma]], [[kemotropizma]], [[haptotropizma]].', k: '11. sınıf s. 32', s: ['tropizma-nasti#ayrim'] },
  { t: 'Nasti (ırganım, irkilme)', d: 'Bitkilerde uyaranın yönüne bağlı olmaksızın gerçekleşen hareket; hücrelerde ani turgor değişimi ve hızlı hücre büyüme asimetrisiyle olur. Pozitif ya da negatif yönde gerçekleşmez. Işık, sarsıntı, dokunma ve sıcaklığa bağlıdır: [[fotonasti]], [[sismonasti]], [[termonasti]].', k: '11. sınıf s. 32', s: ['tropizma-nasti#ayrim', 'tropizma-nasti#nasti'] },
  { t: 'Fototropizma', d: 'Işığın etkisiyle görülen yönelim. Gövde ve yaprakların ışığa yönelmesi pozitif, köklerin ışıktan kaçması negatif fototropizmadır.', k: '11. sınıf s. 32', s: ['tropizma-nasti#foto', 'koleoptil'] },
  { t: 'Geotropizma', d: 'Yer çekimi etkisiyle görülen yönelme. Kökün toprağın derinliklerine yönelmesi pozitif, gövde ve sürgünlerin yukarı büyümesi negatif geotropizmadır.', k: '11. sınıf s. 32', s: ['tropizma-nasti#geo'] },
  { t: 'Hidrotropizma', d: 'Suyun etkisiyle görülen yönelim; kökün suya yönelerek ilerlemesi. Köklerin suya yönelimi yer çekimine yöneliminden daha güçlüdür.', k: '11. sınıf s. 32', s: ['tropizma-nasti#sukimya'] },
  { t: 'Kemotropizma', d: 'Kimyasal maddelerin etkisiyle görülen yönelim. Kökün gübre gibi yararlı bileşiklere yönelmesi pozitif; kireç, aşırı tuz ve zararlı bileşiklerden uzaklaşması negatif kemotropizmadır.', k: '11. sınıf s. 32', s: ['tropizma-nasti#sukimya'] },
  { t: 'Haptotropizma', d: 'Dokunma etkisiyle görülen yönelme. Asma, sarmaşık gibi sarılıcı bitkilerin ipliksi uzantılarıyla bulundukları yere sarılması.', k: '11. sınıf s. 32', s: ['tropizma-nasti#hapto'] },
  { t: 'Fotonasti', d: 'Işığın uyarısıyla oluşan [[nasti]] hareketi. Akşamsefası çiçeklerinin az ışıkta açılıp çok ışıkta kapanması.', k: '11. sınıf s. 32', s: ['tropizma-nasti#nasti'] },
  { t: 'Sismonasti', d: 'Sarsıntı veya dokunma gibi uyarılarla gerçekleşen [[nasti]] hareketi. Küstüm otu yapraklarının ve Venüs sinekkapan yapraklarının kapanması.', k: '11. sınıf s. 33', s: ['tropizma-nasti#nasti'] },
  { t: 'Termonasti', d: 'Sıcaklığın etkisiyle oluşan [[nasti]] hareketi. Lale taç yaprakları 5-10 °C’ta kapalıyken 15-20 °C’ta açılır.', k: '11. sınıf s. 33', s: ['tropizma-nasti#nasti'] }
];

// Adım adları (sözlükteki sayfa düğmelerinde görünür). Yeni 'id#adım' eklenince buraya da yaz.
var SOZLUK_ADIM_ADI = {
  'atp#cesit&fs=foto': 'Fosforilasyon çeşitleri (Fotofosforilasyon)',
  'atp#cesit&fs=oks': 'Fosforilasyon çeşitleri (Oksidatif)',
  'atp#cesit&fs=sub': 'Fosforilasyon çeşitleri (Substrat düzeyinde)',
  'atp#dongu': 'ATP-ADP döngüsü',
  'atp#enerji': 'Enerjinin önemi',
  'atp#hidroliz': 'Fosfat bağı kopunca',
  'atp#tahmin': 'Tahmin',
  'atp#tepkime': 'Ekzergonik ve endergonik',
  'atp#yapi': 'ATP’nin yapısı',
  'biyoteknoloji#gen': 'Gen klonlama',
  'bitkisel-hormonlar#aba': 'Absisik asit',
  'bitkisel-hormonlar#etilen': 'Etilen',
  'bitkisel-hormonlar#giberellin': 'Giberellin',
  'bitkisel-hormonlar#nedir': 'Bitkisel hormonlar',
  'bitkisel-hormonlar#oksin': 'Oksin',
  'bitkisel-hormonlar#sitokinin': 'Sitokinin',
  'bitkisel-hormonlar#tarim': 'Tarımda hormonlar',
  'bitkisel-hormonlar#yonelme': 'Işığa yönelme',
  'tropizma-nasti#ayrim': 'Tropizma mı, nasti mi?',
  'tropizma-nasti#foto': 'Fototropizma',
  'tropizma-nasti#geo': 'Geotropizma',
  'tropizma-nasti#hapto': 'Haptotropizma',
  'tropizma-nasti#nasti': 'Nasti hareketleri',
  'tropizma-nasti#sukimya': 'Su ve kimyasallar',
  'dna-replikasyonu#catal': 'Replikasyon çatalı',
  'dna-replikasyonu#enzim': 'Görevli enzimler',
  'dna-replikasyonu#modeller': 'Üç eşlenme modeli',
  'dna-replikasyonu#orijin': 'Orijin ve çatal',
  'enzim-aktivitesi#yol': 'Metabolik yol',
  'fotosentez#isik': 'Işık tepkimeleri',
  'hucresel-solunum#ets': 'ETS ve oksijen',
  'hucresel-solunum#nefes': 'Hücresel solunum nedir?',
  'hucresel-solunum#oks': 'Oksijenli solunum',
  'insanda-sindirim-sistemi#yolculuk': 'Besinin yolculuğu',
  'mayoz#deney': 'Gözlem ve deney',
  'mitoz#deney': 'Gözlem ve deney',
  'nukleik-asitlerin-kesfi#dna': 'DNA’nın yapısı',
  'nukleik-asitlerin-kesfi#nukleotit': 'Nükleotidin yapısı',
  'nukleik-asitlerin-kesfi#organizasyon': 'Genetik materyalin organizasyonu',
  'nukleik-asitlerin-kesfi#rna': 'RNA ve çeşitleri',
  'organik-bilesikler#karbo': 'Karbohidratlar',
  'organik-bilesikler#lipit': 'Lipitler',
  'organik-bilesikler#nukleik': 'Nükleik asitler',
  'organik-bilesikler#protein': 'Proteinler',
  'organik-bilesikler#tanim': 'Organik bileşikler',
  'protein-sentezi#amino': 'Amino asitler ve protein',
  'protein-sentezi#dogma': 'Santral dogma',
  'protein-sentezi#kod': 'Genetik kod',
  'protein-sentezi#transkripsiyon': 'Transkripsiyon (yazılım)',
  'protein-sentezi#translasyon': 'Translasyon (okuma)'
};
