// Biyoloji Simülasyonları – ortak BİYOLOJİ SÖZLÜĞÜ
// Her sayfanın sağ alt köşesine "📖 Sözlük" düğmesi ekler; sağdan açılan alfabetik sözlük.
// Simülasyon sayfalarına ortak.js ekler; ana sayfa doğrudan yükler.
// Veri: ortak/sozluk-veri.js (ilk açılışta yüklenir). Sayfa adları: simulasyonlar.js.
//
// Sayfadan atıf:  <a data-sozluk="Fosforilasyon">fosforilasyon</a>  → sözlük o terimde açılır.
// Düz açıcı:      <a href="#" data-sozluk-ac>Sözlük</a>  (ana sayfa menüsü)
// Adres ile:      sayfa.html#sozluk  ya da  #sozluk=Fosforilasyon

(function () {
  if (window.__ortakSozluk) return;
  window.__ortakSozluk = true;

  var script = document.currentScript;
  var kaynak = script ? script.src : location.href;
  var veriAdresi = new URL("sozluk-veri.js", kaynak).href;
  var listeAdresi = new URL("../simulasyonlar.js", kaynak).href;
  var simKoku = new URL("../simulasyonlar/", kaynak).href;
  var buSayfa = (location.pathname.match(/\/simulasyonlar\/([^\/]+)\//) || [])[1] || null;

  // Görünüm: eski, deri kaplı, kalın bir kitap. Büyük ekranda köşede açık kitap; telefonda yuvarlak küçük simge.
  var DERI = "#6B3A1E", DERI_K = "#3E200E", PARSOMEN = "#FDF8EC", ALTIN = "#F3D58A", MUREKKEP = "#4A2612";
  var SERIF = 'Georgia,"Times New Roman",serif';
  var CSS = [
    "#osz-btn{position:fixed;right:14px;bottom:10px;z-index:900;display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 6px 6px;border:0;background:transparent;cursor:pointer;filter:drop-shadow(0 6px 10px rgba(0,0,0,.28));transition:transform .2s}",
    "#osz-btn svg{width:118px;height:auto;display:block}",
    "#osz-btn .osz-btn-yazi{margin-top:-4px;padding:2px 14px 3px;border-radius:8px;background:linear-gradient(#7A4322," + DERI + ");border:2px solid " + DERI_K + ";color:" + ALTIN + ";font:italic 700 17px " + SERIF + ";letter-spacing:.5px;text-shadow:0 1px 0 #000}",
    "#osz-btn:hover,#osz-btn:focus-visible{transform:translateY(-3px) rotate(-2deg)}",
    "@media (max-width:700px){#osz-btn{width:58px;height:58px;padding:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8A4E2A," + DERI + " 70%);border:2px solid " + DERI_K + ";justify-content:center;right:12px;bottom:12px}#osz-btn svg{width:44px}#osz-btn .osz-btn-yazi{display:none}}",
    "@media print{#osz-btn,#osz{display:none!important}}",
    "#osz{position:fixed;top:0;right:0;height:100vh;height:100dvh;width:min(540px,94vw);background:" + PARSOMEN + ";box-shadow:-6px 0 30px rgba(0,0,0,.3);border-left:6px solid " + DERI + ";transform:translateX(105%);visibility:hidden;transition:transform .25s,visibility .25s;z-index:1000;display:flex;flex-direction:column;font-family:var(--yazi-govde,system-ui,sans-serif);color:var(--metin,#16211C);line-height:1.5}",
    "#osz.acik{transform:none;visibility:visible}",
    "#osz .osz-bas{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;background:linear-gradient(#7A4322," + DERI + ");border-bottom:3px double " + ALTIN + ";color:" + ALTIN + "}",
    "#osz .osz-bas h2{margin:0;font:italic 700 23px " + SERIF + ";flex:1;color:" + ALTIN + ";letter-spacing:.3px;text-shadow:0 1px 0 #000}",
    "#osz .osz-kapat{min-width:44px;min-height:44px;border:0;background:transparent;color:" + ALTIN + ";font-size:22px;cursor:pointer;border-radius:8px}",
    "#osz .osz-ara{margin:10px 12px 6px;font:inherit;font-size:17px;padding:8px 12px;border-radius:12px;border:2px solid #D9C08A;background:#fff}",
    "#osz .osz-suz{display:flex;gap:8px;padding:0 12px 6px;flex-wrap:wrap}",
    "#osz .osz-suz button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #D9C08A;background:#fff;font:inherit;font-size:15px;font-weight:600;color:" + MUREKKEP + ";cursor:pointer}",
    "#osz .osz-suz button[aria-pressed=true]{background:" + DERI + ";border-color:" + DERI + ";color:" + ALTIN + "}",
    "#osz .osz-harfler{display:flex;flex-wrap:wrap;gap:4px;padding:4px 12px 8px;border-bottom:1px solid #E6D6AE}",
    "#osz .osz-harfler button{flex:0 0 auto;min-width:44px;min-height:44px;padding:0;border:1px solid #D9C08A;border-radius:8px;background:#F6EBCB;font:700 18px " + SERIF + ";color:" + MUREKKEP + ";cursor:pointer}",
    "#osz .osz-harfler button:disabled{opacity:.35;cursor:default;background:transparent}",
    "#osz .osz-liste{overflow:auto;padding:0 16px 24px;flex:1;scroll-behavior:smooth}",
    "#osz .osz-harf{position:sticky;top:0;background:" + PARSOMEN + ";margin:0;padding:10px 0 4px;font:700 26px " + SERIF + ";color:#7A4322;border-bottom:2px solid #E6D6AE;z-index:1}",
    "#osz .osz-terim{padding:10px 8px;border-bottom:1px solid #EADFC2;border-radius:8px;transition:background .6s}",
    "#osz .osz-terim.parla{background:#FFF0B8}",
    "#osz .osz-terim.bu{box-shadow:inset 4px 0 0 #A0673A}",
    "#osz .osz-terim h3{display:inline;margin:0;font:700 19px " + SERIF + ";color:" + MUREKKEP + "}",
    "#osz .osz-kay{font-size:13px;color:#7D6A4F;margin-left:6px}",
    "#osz .osz-terim p{margin:4px 0 6px;font-size:16px;color:var(--metin-2,#3A4540)}",
    "#osz .osz-git{color:#8A4B1E;text-decoration:underline dotted;text-underline-offset:3px;cursor:pointer}",
    "#osz .osz-syf{display:flex;flex-wrap:wrap;gap:6px}",
    "#osz .osz-syf a,#osz .osz-syf span{display:inline-flex;align-items:center;min-height:36px;padding:4px 12px;border-radius:16px;line-height:1.3;font-size:14px;font-weight:600;text-decoration:none;border:1px solid transparent}",
    "#osz .osz-syf span{border-style:dashed;border-color:currentColor;opacity:.85}",
    "#osz .osz-bos{color:#7D6A4F;padding:20px 4px}",
    "#osz .osz-not{font-size:13px;color:#7D6A4F;padding:12px 4px 0}",
    "[data-sozluk]{cursor:help;text-decoration:underline dotted;text-underline-offset:3px;color:inherit}",
    "[data-sozluk]::after{content:' 📖';font-size:.8em}"
  ].join("\n");

  // Açık, kalın, deri kaplı eski kitap (kodla çizildi)
  var KITAP_SVG = '<svg viewBox="0 0 140 100" aria-hidden="true">' +
    '<defs><linearGradient id="osz-sol" x1="0" x2="1"><stop offset="0" stop-color="#FBF1D6"/><stop offset=".8" stop-color="#F1E2B8"/><stop offset="1" stop-color="#D9BF86"/></linearGradient>' +
    '<linearGradient id="osz-sag" x1="1" x2="0"><stop offset="0" stop-color="#FBF1D6"/><stop offset=".8" stop-color="#F1E2B8"/><stop offset="1" stop-color="#D9BF86"/></linearGradient></defs>' +
    // deri kapak
    '<path d="M3,24 Q36,14 70,26 Q104,14 137,24 L137,84 Q104,74 70,88 Q36,74 3,84 Z" fill="#6B3A1E" stroke="#3E200E" stroke-width="2"/>' +
    '<path d="M7,27 Q36,18 70,30 Q104,18 133,27" fill="none" stroke="#C9A24A" stroke-width="1.2" opacity=".8"/>' +
    // sayfa bloğu (kalınlık)
    '<path d="M8,20 Q38,10 70,22 L70,82 Q38,70 8,78 Z" fill="#E3CC95"/><path d="M132,20 Q102,10 70,22 L70,82 Q102,70 132,78 Z" fill="#E3CC95"/>' +
    '<path d="M8,73 Q38,65 70,77 M8,75.5 Q38,67.5 70,79.5 M132,73 Q102,65 70,77 M132,75.5 Q102,67.5 70,79.5" fill="none" stroke="#B8975A" stroke-width="1"/>' +
    // üst sayfalar
    '<path d="M10,14 Q40,4 70,18 L70,74 Q40,62 10,70 Z" fill="url(#osz-sol)" stroke="#B8975A" stroke-width="1"/>' +
    '<path d="M130,14 Q100,4 70,18 L70,74 Q100,62 130,70 Z" fill="url(#osz-sag)" stroke="#B8975A" stroke-width="1"/>' +
    // yazı satırları ve süslü baş harf
    '<text x="17" y="35" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#8B1E1E">A</text>' +
    '<path d="M31,25 Q46,21 62,27 M31,31 Q46,27 62,33 M17,40 Q40,33 62,40 M17,46 Q40,39 62,46 M17,52 Q40,45 62,52 M17,58 Q40,51 62,58" fill="none" stroke="#9C7F4E" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>' +
    '<path d="M78,27 Q96,21 123,23 M78,33 Q96,27 123,29 M78,39 Q96,33 123,35 M78,45 Q96,39 123,41 M78,51 Q96,45 123,47 M78,57 Q96,51 112,53" fill="none" stroke="#9C7F4E" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>' +
    // sırt gölgesi ve kırmızı ayraç
    '<path d="M70,18 L70,74" stroke="#9C7A42" stroke-width="2"/>' +
    '<path d="M74,20 L74,96 L77.5,91 L81,96 L81,21 Z" fill="#A61E22" stroke="#6E1114" stroke-width="1"/>' +
    '</svg>';

  var ALFABE = "A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z".split(" ");
  var RENK = {
    9: ["var(--s9-acik,#E3F0FB)", "var(--s9-yazi,#123F66)"],
    10: ["var(--s10-acik,#E6F4E6)", "var(--s10-yazi,#1B5326)"],
    11: ["var(--s11-acik,#F3E8FB)", "var(--s11-yazi,#4E2368)"],
    12: ["var(--s12-acik,#FDE8F0)", "var(--s12-yazi,#7A1A43)"],
    x: ["var(--sek-acik,#ECEEF0)", "var(--sek-yazi,#3D4650)"]
  };

  var btn, panel, ara, liste, harfler, suzTum, suzBu;
  var veri = null, sayfalar = {}, yukleniyor = null, sadeceBu = false;

  function kucuk(s) { return String(s).toLocaleLowerCase("tr"); }
  // "ATP (adenozin trifosfat)" → ["atp", "adenozin trifosfat"]
  function anahtarlar(t) {
    var m = String(t).match(/^(.*?)\s*\((.*)\)\s*$/);
    return m ? [kucuk(m[1]), kucuk(m[2])] : [kucuk(t)];
  }
  function bul(ad) {
    var a = kucuk(ad).trim();
    for (var i = 0; i < veri.length; i++) if (veri[i]._k.indexOf(a) >= 0) return veri[i];
    for (i = 0; i < veri.length; i++) if (kucuk(veri[i].t) === a) return veri[i];
    return null;
  }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function harfi(t) { return t.charAt(0).toLocaleUpperCase("tr"); }

  function betikYukle(adres) {
    return new Promise(function (tamam, hata) {
      var s = document.createElement("script");
      s.src = adres; s.onload = tamam; s.onerror = hata;
      document.head.appendChild(s);
    });
  }

  function yukle() {
    if (veri) return Promise.resolve();
    if (yukleniyor) return yukleniyor;
    var isler = [];
    if (typeof SOZLUK_VERI === "undefined") isler.push(betikYukle(veriAdresi));
    if (typeof SIMULASYONLAR === "undefined") isler.push(betikYukle(listeAdresi).catch(function () {}));
    yukleniyor = Promise.all(isler).then(function () {
      /* global SOZLUK_VERI, SIMULASYONLAR */
      if (typeof SIMULASYONLAR !== "undefined") SIMULASYONLAR.forEach(function (s) { sayfalar[s.id] = s; });
      veri = SOZLUK_VERI.slice().sort(function (a, b) { return a.t.localeCompare(b.t, "tr", { sensitivity: "base" }); });
      veri.forEach(function (x, i) { x._k = anahtarlar(x.t); x._id = "osz-" + i;
        // "fotosentez#isik" → { id: "fotosentez", adim: "isik" }
        x._r = (x.s || []).map(function (r) { var i = r.indexOf("#"); return i < 0 ? { id: r, adim: "" } : { id: r.slice(0, i), adim: r.slice(i + 1) }; });
        x._s = x._r.map(function (r) { return r.id; }); });
      var n = veri.filter(function (x) { return buSayfa && x._s.indexOf(buSayfa) >= 0; }).length;
      suzTum.textContent = "Tüm sözlük (" + veri.length + ")";
      if (n) { suzBu.textContent = "Bu sayfanın terimleri (" + n + ")"; suzBu.hidden = false; }
    }).catch(function () {
      liste.innerHTML = '<p class="osz-bos">Sözlük yüklenemedi.</p>';
    });
    return yukleniyor;
  }

  function tanimHtml(d) {
    // [[Terim]] → sözlükte o terime giden bağlantı
    return kacis(d).replace(/\[\[(.+?)\]\]/g, function (_, ad) {
      return '<a href="#" role="button" class="osz-git" data-ad="' + ad + '">' + ad + "</a>";
    });
  }

  function adimAdi(adim) {
    var b = document.querySelector('.adimlar [data-adim="' + adim.split("&")[0] + '"]');
    return b ? b.textContent.replace(/^\s*\d+\s*/, "").trim() : "";
  }
  // Aynı sayfadaki bir adıma git (sayfa yenilenmeden)
  function buradaGit(q) {
    var b = q.split("&")[0];
    if (typeof window.adimaGit === "function") window.adimaGit(b);
    else if (typeof window.bolumAc === "function") window.bolumAc(b);
    else { location.hash = "bolum=" + q; location.reload(); return; }
    var fs = q.match(/fs=(sub|oks|foto)/);
    if (fs && typeof window.fsSec === "function") window.fsSec({ sub: 0, oks: 1, foto: 2 }[fs[1]]);
    kapat();
  }
  function adAl(id, adim) { return (typeof SOZLUK_ADIM_ADI !== "undefined" && SOZLUK_ADIM_ADI[id + "#" + adim]) || ""; }
  function sayfaHtml(ref) {
    var id = ref.id, adim = ref.adim;
    var s = sayfalar[id];
    var ad = s ? s.baslik : id;
    var r = RENK[s && s.sinif] || RENK.x;
    var stil = ' style="background:' + r[0] + ";color:" + r[1] + '"';
    var sinif = s && s.sinif ? " · " + s.sinif + ". sınıf" : "";
    if (id === buSayfa) {
      var aa = adim && (adAl(id, adim) || adimAdi(adim));
      return aa ? '<a href="#" data-burada="' + kacis(adim) + '"' + stil + ">📍 Bu sayfada: " + kacis(aa) + "</a>" : "<span" + stil + ">📍 Bu sayfa</span>";
    }
    if (s && s.durum !== "yayinda" && s.durum !== "hazir") return "";
    var an = adim ? adAl(id, adim) : "";
    return '<a href="' + simKoku + id + "/" + (adim ? "#bolum=" + kacis(adim) : "") + '"' + stil + ">→ " + kacis(ad) + (an ? " › " + kacis(an) : sinif) + "</a>";
  }

  function ciz() {
    if (!veri) return;
    var q = kucuk(ara.value.trim());
    var l = veri.filter(function (x) {
      if (sadeceBu && x._s.indexOf(buSayfa) < 0) return false;
      return !q || kucuk(x.t).indexOf(q) >= 0 || kucuk(x.d).indexOf(q) >= 0;
    });
    var h = "", son = "", harfList = [];
    l.forEach(function (x) {
      var hf = harfi(x.t);
      if (hf !== son) { son = hf; harfList.push(hf); h += '<h3 class="osz-harf" id="osz-h-' + hf + '">' + hf + "</h3>"; }
      h += '<div class="osz-terim' + (buSayfa && x._s.indexOf(buSayfa) >= 0 ? " bu" : "") + '" id="' + x._id + '">' +
        "<h3>" + kacis(x.t) + "</h3>" + (x.k ? '<span class="osz-kay">(' + kacis(x.k) + ")</span>" : "") +
        "<p>" + tanimHtml(x.d) + "</p>" +
        '<div class="osz-syf">' + x._r.map(sayfaHtml).join("") + "</div></div>";
    });
    if (!l.length) h = '<p class="osz-bos">Sonuç yok. Aradığın terim henüz sözlükte değilse öğretmenine bildir.</p>';
    else h += '<p class="osz-not">Sayfa numaraları Türkiye Yüzyılı Maarif Modeli biyoloji ders kitaplarına aittir.</p>';
    liste.innerHTML = h;
    // Türk alfabesinin tümü; terimi olmayan harf soluk ve basılamaz (terim eklenince kendiliğinden açılır)
    harfler.innerHTML = ALFABE.map(function (hf) {
      var var_ = harfList.indexOf(hf) >= 0;
      return '<button type="button" data-harf="' + hf + '"' + (var_ ? "" : " disabled") + ' aria-label="' + hf + " harfi" + (var_ ? "" : " (terim yok)") + '">' + hf + "</button>";
    }).join("");
  }

  function ac(terimAdi) {
    panel.classList.add("acik");
    btn.setAttribute("aria-expanded", "true");
    return yukle().then(function () {
      if (terimAdi) {
        var x = bul(terimAdi);
        if (x) {
          ara.value = ""; sadeceBu = false; suzDurum(); ciz();
          git(x);
          return;
        }
        ara.value = terimAdi;
      }
      ciz();
      if (!terimAdi && window.matchMedia("(pointer:fine)").matches) ara.focus({ preventScroll: true });
    });
  }
  function kapat() { panel.classList.remove("acik"); btn.setAttribute("aria-expanded", "false"); }
  function acikMi() { return panel.classList.contains("acik"); }

  function git(x) {
    var el = document.getElementById(x._id);
    if (!el) { ara.value = ""; sadeceBu = false; suzDurum(); ciz(); el = document.getElementById(x._id); }
    if (!el) return;
    liste.style.scrollBehavior = "auto";
    liste.scrollTop = el.offsetTop - liste.offsetTop - 48;
    liste.style.scrollBehavior = "";
    el.classList.add("parla");
    setTimeout(function () { el.classList.remove("parla"); }, 1600);
  }

  function suzDurum() {
    suzTum.setAttribute("aria-pressed", String(!sadeceBu));
    suzBu.setAttribute("aria-pressed", String(sadeceBu));
  }

  function kur() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    btn = document.createElement("button");
    btn.id = "osz-btn"; btn.type = "button";
    btn.setAttribute("aria-controls", "osz"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = KITAP_SVG + '<span class="osz-btn-yazi">Sözlük</span>';
    btn.setAttribute("aria-label", "Biyoloji sözlüğünü aç");
    btn.title = "Biyoloji Sözlüğü";

    panel = document.createElement("aside");
    panel.id = "osz";
    panel.setAttribute("aria-label", "Biyoloji sözlüğü");
    panel.innerHTML =
      '<div class="osz-bas"><h2>📖 Biyoloji Sözlüğü</h2><button type="button" class="osz-kapat" aria-label="Sözlüğü kapat">✕</button></div>' +
      '<input class="osz-ara" type="search" placeholder="Terim ara… (ör. fosforilasyon)" aria-label="Sözlükte ara">' +
      '<div class="osz-suz"><button type="button" data-suz="tum" aria-pressed="true">Tüm sözlük</button><button type="button" data-suz="bu" aria-pressed="false" hidden>Bu sayfanın terimleri</button></div>' +
      '<nav class="osz-harfler" aria-label="Harfler"></nav>' +
      '<div class="osz-liste" tabindex="-1"><p class="osz-bos">Yükleniyor…</p></div>';
    document.body.appendChild(btn);
    document.body.appendChild(panel);

    ara = panel.querySelector(".osz-ara");
    liste = panel.querySelector(".osz-liste");
    harfler = panel.querySelector(".osz-harfler");
    suzTum = panel.querySelector('[data-suz="tum"]');
    suzBu = panel.querySelector('[data-suz="bu"]');

    btn.addEventListener("click", function () { if (acikMi()) kapat(); else ac(); });
    panel.querySelector(".osz-kapat").addEventListener("click", kapat);
    ara.addEventListener("input", ciz);
    suzTum.addEventListener("click", function () { sadeceBu = false; suzDurum(); ciz(); });
    suzBu.addEventListener("click", function () { sadeceBu = true; suzDurum(); ciz(); });
    harfler.addEventListener("click", function (e) {
      var b = e.target.closest("[data-harf]"); if (!b) return;
      var h = document.getElementById("osz-h-" + b.getAttribute("data-harf"));
      if (h) liste.scrollTop = h.offsetTop - liste.offsetTop;
    });
    liste.addEventListener("click", function (e) {
      var bg = e.target.closest("[data-burada]");
      if (bg) { e.preventDefault(); buradaGit(bg.getAttribute("data-burada")); return; }
      var b = e.target.closest(".osz-git"); if (!b) return;
      e.preventDefault();
      var x = bul(b.getAttribute("data-ad"));
      if (x) git(x);
    });

    // Sayfadaki atıflar: <a data-sozluk="Terim">
    document.addEventListener("click", function (e) {
      // Menü bağlantısı gibi düz açıcılar: <a href="#" data-sozluk-ac>
      var ac0 = e.target.closest && e.target.closest("[data-sozluk-ac]");
      if (ac0) { e.preventDefault(); if (acikMi()) kapat(); else ac(); return; }
      var a = e.target.closest && e.target.closest("[data-sozluk]");
      if (a && !panel.contains(a)) { e.preventDefault(); ac(a.getAttribute("data-sozluk") || a.textContent); return; }
      if (acikMi() && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) kapat();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && acikMi()) kapat(); });

    // Sayfa betikleri için: ortakSozluk.ac("Kodon")
    window.ortakSozluk = { ac: ac, kapat: kapat };

    var m = location.hash.match(/(?:^#|&)sozluk(?:=([^&]*))?/);
    if (m) ac(m[1] ? decodeURIComponent(m[1]) : null);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur);
  else kur();
})();
