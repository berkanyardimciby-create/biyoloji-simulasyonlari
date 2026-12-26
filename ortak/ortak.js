// Biyoloji Simülasyonları – ortak parçalar
// Simülasyon sayfalarına "← Tüm simülasyonlar" barını ekler.
// Kullanım (simülasyonun <head> bölümünde):
//   <link rel="stylesheet" href="../../ortak/stil.css">
//   <script src="../../ortak/ortak.js" defer></script>

(function () {
  var script = document.currentScript;
  var anaSayfa = new URL("../index.html", script ? script.src : location.href).href;
  var logo = new URL("okul-logo.jpg", script ? script.src : location.href).href;

  function barEkle() {
    if (document.querySelector(".ortak-ust-bar")) return;
    var bar = document.createElement("div");
    bar.className = "ortak-ust-bar";
    var kap = document.createElement("div");
    kap.className = "kap";
    var link = document.createElement("a");
    link.href = anaSayfa;
    link.textContent = "← Tüm simülasyonlar";
    // Sağ taraf: hazırlayan öğretmen, okul ve okul logosu (tüm simülasyonlarda tek tip)
    var imza = document.createElement("div");
    imza.className = "ortak-imza";
    var yazi = document.createElement("span");
    yazi.className = "ortak-imza-yazi";
    var ad = document.createElement("span");
    ad.className = "ortak-imza-ad";
    ad.textContent = "Mustafa Berkan Yardımcı";
    // Okul adı ve logosu okulun sitesine gider (yeni sekmede; simülasyon açık kalır)
    var okulSite = "https://yuzuncuyilanadolu.meb.k12.tr/";
    var okul = document.createElement("a");
    okul.className = "ortak-imza-okul";
    okul.href = okulSite; okul.target = "_blank"; okul.rel = "noopener";
    okul.title = "Okulumuzun web sitesi";
    okul.textContent = "Mezitli 100. Yıl Anadolu Lisesi";
    yazi.appendChild(ad);
    yazi.appendChild(okul);
    var img = document.createElement("img");
    img.src = logo;
    img.alt = "Mezitli 100. Yıl Anadolu Lisesi logosu";
    img.width = 40;
    img.height = 40;
    var logoLink = document.createElement("a");
    logoLink.className = "ortak-imza-logo";
    logoLink.href = okulSite; logoLink.target = "_blank"; logoLink.rel = "noopener";
    logoLink.title = "Okulumuzun web sitesi";
    logoLink.appendChild(img);
    imza.appendChild(yazi);
    imza.appendChild(logoLink);
    kap.appendChild(link);
    kap.appendChild(imza);
    bar.appendChild(kap);
    document.body.insertBefore(bar, document.body.firstChild);
    // Simülasyonların düzeni bara göre ayarlanabilsin diye yüksekliği bildir
    var kok = document.documentElement;
    kok.classList.add("ortak-bar");
    function yukseklikYaz() { kok.style.setProperty("--ortak-bar-h", bar.offsetHeight + "px"); }
    yukseklikYaz();
    window.addEventListener("resize", yukseklikYaz);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", barEkle);
  } else {
    barEkle();
  }

  // Ana sayfadaki "Klasik deneyler" listesinden gelindiyse (?seri=klasik) geri dönüş düğmesi.
  // Simülasyona normal yoldan gelen bu düğmeyi görmez.
  function seriDonusEkle() {
    var seri = new URLSearchParams(location.search).get("seri");
    if (seri !== "klasik" || document.querySelector(".seri-donus")) return;
    var hedef = anaSayfa + "#klasik";
    var ust = document.querySelector(".ortak-ust-bar .kap > a");
    if (ust) {
      var l = document.createElement("a");
      l.href = hedef; l.className = "seri-donus-bar"; l.textContent = "← Klasik deneylere dön";
      ust.insertAdjacentElement("afterend", l);
    }
    var d = document.createElement("a");
    d.href = hedef; d.className = "seri-donus"; d.textContent = "← Klasik deneyler";
    document.body.appendChild(d);
    // Sayfa adım bağlantısını kendisi okumuyorsa (#bolum=...) adımı aç
    var m = location.hash.match(/bolum=([\w-]+)/);
    if (m) setTimeout(function () {
      var bt = document.querySelector('.adimlar [data-adim="' + m[1] + '"]');
      if (bt && !bt.classList.contains("on")) bt.click();
      // Adımın içinde birden çok deney varsa (Koleoptil: #expNav) istenen deneyi seç
      var dn = location.hash.match(/deney=(\d+)/);
      if (dn) setTimeout(function () {
        var db = document.querySelector('#expNav button[data-i="' + dn[1] + '"]');
        if (db) db.click();
      }, 120);
    }, 150);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", seriDonusEkle);
  else seriDonusEkle();

  // Sekme simgesi (Anadolu parsı): sayfa kendi simgesini tanımlamadıysa ekle
  if (!document.querySelector('link[rel~="icon"]')) {
    var ik = document.createElement("link");
    ik.rel = "icon"; ik.type = "image/png";
    ik.href = new URL("favicon.png", script ? script.src : location.href).href;
    document.head.appendChild(ik);
  }

  // Ortak biyoloji sözlüğü: sağ alt köşedeki "📖 Sözlük" düğmesi (ortak/sozluk.js)
  if (!document.querySelector("script[data-ortak-sozluk]")) {
    var sz = document.createElement("script");
    sz.src = new URL("sozluk.js", script ? script.src : location.href).href;
    sz.setAttribute("data-ortak-sozluk", "");
    document.head.appendChild(sz);
  }

  // ---- Yanlış cevaptan konuya git, sonra teste dön (2026-12-17) ----
  // Sayfadaki test, yanlış cevapta şunu çağırır:
  //   if (!dogru && q.gor && window.tekrarGor) tekrarGor(soruKutusu, q.gor, soruNo, dugmeninEklenecegiYer);
  // q.gor = ['adım-adı', '#hedef-öğe', '#önce-tıklanacak']  (adım-adı: .adimlar düğmesinin data-adim değeri; diğerleri isteğe bağlı)
  // Düğme ilgili adımı açar, hedefin kartına kaydırıp vurgular; altta sabit "← Teste dön (N. soru)" çıkar.
  var donus = null, donBtn = null;
  function adimDugmesi(ad) { return document.querySelector('.adimlar [data-adim="' + ad + '"]'); }
  function aktifAdim() { var b = document.querySelector('.adimlar [data-adim].on'); return b ? b.getAttribute('data-adim') : null; }
  function adimAdi(ad) { var b = adimDugmesi(ad); return b ? b.textContent.replace(/^\s*\d+\s*/, '').trim() : ad; }
  function renkAl() {
    var b = document.querySelector('.adimlar [data-adim].on') || document.querySelector('.rozet');
    if (!b) return;
    var cs = getComputedStyle(b), r = cs.backgroundColor;
    if (!r || r === 'rgba(0, 0, 0, 0)' || r === 'transparent' || /255, 255, 255/.test(r)) r = cs.color;
    document.documentElement.style.setProperty('--tg-renk', r);
  }
  function kaydirVurgula(el, kayEl) {
    if (!el) return;
    document.querySelectorAll('.tg-vurgu').forEach(function (x) { x.classList.remove('tg-vurgu'); });
    setTimeout(function () {
      (kayEl || el).scrollIntoView({ behavior: 'smooth', block: 'center' });
      void el.offsetWidth; el.classList.add('tg-vurgu');
      el.addEventListener('animationend', function () { el.classList.remove('tg-vurgu'); }, { once: true });
    }, 150);
  }
  function adimAc(ad) {
    var b = adimDugmesi(ad);
    if (b) { if (b.disabled) b.disabled = false; b.click(); }
  }
  function donusGuncelle() {
    if (!donBtn) return;
    // soru ikinci kez cevaplandıysa dönülecek iş kalmaz: düğme bir daha çıkmaz
    if (donus && donus.el.getAttribute('data-tg-hak') === 'bitti') donus = null;
    var goster = donus && donus.el.isConnected && donus.el.offsetParent === null;
    donBtn.classList.toggle('acik', !!goster);
    if (goster) donBtn.textContent = '← Teste dön (' + donus.no + '. soru)';
  }
  window.tekrarGor = function (soruEl, gor, no, yer) {
    if (!soruEl || !gor) return;
    if (typeof gor === 'string') gor = [gor];
    renkAl();
    if (!donBtn) {
      donBtn = document.createElement('button'); donBtn.type = 'button'; donBtn.className = 'teste-don-ortak';
      donBtn.addEventListener('click', function () {
        if (!donus) return;
        var d = donus; if (d.ad) adimAc(d.ad);
        kaydirVurgula(d.el);
        setTimeout(donusGuncelle, 50);
      });
      document.body.appendChild(donBtn);
      document.addEventListener('click', function () { setTimeout(donusGuncelle, 60); }, true);
      setInterval(donusGuncelle, 600);
    }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tekrar-gor-ortak';
    b.textContent = '📖 Bu konuyu tekrar gör: ' + adimAdi(gor[0]);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      donus = { el: soruEl, no: no || '', ad: aktifAdim() };
      adimAc(gor[0]);
      // gor[2]: hedef görünmeden önce tıklanacak öğe (ör. deney sekmesi), isteğe bağlı
      // birden çok öğe sırayla tıklanacaksa dizi verilir: ['#a', '#b']
      if (gor[2]) [].concat(gor[2]).forEach(function (sec) { var sek = document.querySelector(sec); if (sek) sek.click(); });
      var hedef = gor[1] ? document.querySelector(gor[1]) : null;
      var kart = hedef ? (hedef.closest('.kart, .card') || hedef) : null;
      if (!kart) { var bol = document.getElementById('b-' + gor[0]); kart = bol ? (bol.querySelector('.kart') || bol) : null; }
      kaydirVurgula(kart, hedef);
      setTimeout(donusGuncelle, 300);
    });
    (yer || soruEl.querySelector('.geri-yer') || soruEl).appendChild(b);
    window.ikinciHak(soruEl, b);
    return b;
  };

  // ---- İkinci hak (2026-12-21, kullanıcı kararı) ----
  // Yanlış cevapta doğru şık ve açıklama gizlenir; öğrenci "Bu konuyu tekrar gör"e basınca
  // soru yeniden cevaplanabilir olur. İkinci cevaptan sonra doğru şık ve açıklama görünür.
  // Puan sayfada ilk cevapla sayıldığı için değişmez. Sayfaların test kodu değişmeden çalışır:
  // şıklar .secenek, doğru şık .dogru, açıklama .geri (hepsi sayfanın kendi koduyla eklenir).
  // Kendi tekrar-gör düğmesini yapan sayfa: window.ikinciHak(soruKutusu, dugme)
  window.ikinciHak = function (soruEl, dugme) {
    if (!soruEl || soruEl.getAttribute('data-tg-hak')) return;
    var secs = soruEl.querySelectorAll('.secenek');
    if (!secs.length || !soruEl.querySelector('.secenek.dogru')) return;
    soruEl.setAttribute('data-tg-hak', 'bekle');
    soruEl.classList.add('tg-gizle');
    var m = document.createElement('div'); m.className = 'tg-mesaj';
    m.innerHTML = '<b>Yanlış.</b> Doğru cevabı görmeden önce konuyu tekrar gözden geçir; döndüğünde bu soruya <b>ikinci kez</b> cevap verebilirsin.';
    var gy = soruEl.querySelector('.geri-yer') || soruEl;
    gy.insertBefore(m, gy.firstChild);
    function hazirla() {
      if (soruEl.getAttribute('data-tg-hak') !== 'bekle') return;
      soruEl.setAttribute('data-tg-hak', 'hazir');
      secs.forEach(function (x) { x.classList.remove('yanlis', 'sec'); x.disabled = false; });
      m.classList.add('hazir');
      m.innerHTML = '<b>İkinci hakkın:</b> soruyu yeniden cevapla. Puanın ilk cevabına göre sayılır.';
    }
    if (dugme) dugme.addEventListener('click', hazirla);
    soruEl.addEventListener('click', function (e) {
      if (soruEl.getAttribute('data-tg-hak') !== 'hazir') return;
      var b = e.target.closest ? e.target.closest('.secenek') : null;
      if (!b || !soruEl.contains(b)) return;
      e.stopPropagation(); e.preventDefault();   // sayfanın kendi şık dinleyicisi çalışmasın
      soruEl.setAttribute('data-tg-hak', 'bitti');
      var dg = b.classList.contains('dogru');
      secs.forEach(function (x) { x.disabled = true; });
      if (!dg) b.classList.add('yanlis');
      soruEl.classList.remove('tg-gizle');
      var g = soruEl.querySelector('.geri');
      if (g) {
        var bb = g.querySelector('b');
        if (bb) bb.textContent = dg ? 'İkinci denemede doğru.' : 'Yine yanlış.';
        if (dg) { g.classList.remove('kotu'); g.classList.add('iyi'); }
      }
      m.remove();
    }, true);
  };

  // ---- Simülasyon sonu kartı (2026-12-20) ----
  // Her sayfanın son adımı kontrol testidir (#b-test). Testin altına "bitti" kartı eklenir:
  // baştan tekrar izle (ilk adıma döner) ya da ana sayfadan yeni konu seç.
  function bitisEkle() {
    var test = document.getElementById("b-test");
    if (!test || test.querySelector(".bitis-ortak")) return;
    renkAl();
    var k = document.createElement("div");
    k.className = "bitis-ortak";
    k.innerHTML =
      '<p class="bitis-ortak-baslik">🎉 Simülasyonun sonuna geldin</p>' +
      '<p class="bitis-ortak-metin">Bu konudaki tüm adımları tamamladın. İstersen konuyu baştan tekrar izleyebilir ya da yeni bir konuya geçebilirsin.</p>' +
      '<div class="bitis-ortak-dugmeler">' +
      '<button type="button" class="bitis-ortak-tekrar">↺ Baştan tekrar izle</button>' +
      '<a class="bitis-ortak-yeni" href="' + anaSayfa + '">Yeni konu seç →</a>' +
      '</div>';
    k.querySelector(".bitis-ortak-tekrar").addEventListener("click", function () {
      var ilk = document.querySelector(".adimlar [data-adim]");
      if (ilk) { if (ilk.disabled) ilk.disabled = false; ilk.click(); }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    test.appendChild(k);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bitisEkle);
  else bitisEkle();

  // Ziyaret sayacı (GoatCounter): çerez ve kişisel veri yok; sitede görünmez.
  // Betik depoda (ortak/goatcounter.js), internetten çekilmez. Panel: https://berkanyardimci.goatcounter.com
  if (!document.querySelector("script[data-goatcounter]")) {
    var gc = document.createElement("script");
    gc.async = true;
    gc.src = new URL("goatcounter.js", script ? script.src : location.href).href;
    gc.setAttribute("data-goatcounter", "https://berkanyardimci.goatcounter.com/count");
    document.head.appendChild(gc);
  }
})();
