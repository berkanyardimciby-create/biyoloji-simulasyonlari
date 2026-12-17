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
    var okul = document.createElement("span");
    okul.className = "ortak-imza-okul";
    okul.textContent = "Mezitli 100. Yıl Anadolu Lisesi";
    yazi.appendChild(ad);
    yazi.appendChild(okul);
    var img = document.createElement("img");
    img.src = logo;
    img.alt = "Mezitli 100. Yıl Anadolu Lisesi logosu";
    img.width = 40;
    img.height = 40;
    imza.appendChild(yazi);
    imza.appendChild(img);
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
