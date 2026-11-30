// Biyoloji Simülasyonları – ortak parçalar
// Simülasyon sayfalarına "← Tüm simülasyonlar" barını ekler.
// Kullanım (simülasyonun <head> bölümünde):
//   <link rel="stylesheet" href="../../ortak/stil.css">
//   <script src="../../ortak/ortak.js" defer></script>

(function () {
  var script = document.currentScript;
  var anaSayfa = new URL("../index.html", script ? script.src : location.href).href;

  function barEkle() {
    if (document.querySelector(".ortak-ust-bar")) return;
    var bar = document.createElement("div");
    bar.className = "ortak-ust-bar";
    var kap = document.createElement("div");
    kap.className = "kap";
    var link = document.createElement("a");
    link.href = anaSayfa;
    link.textContent = "← Tüm simülasyonlar";
    var ad = document.createElement("span");
    ad.textContent = "Biyoloji Simülasyonları";
    kap.appendChild(link);
    kap.appendChild(ad);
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
})();
