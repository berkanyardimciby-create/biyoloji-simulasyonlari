// duzen.js — Ortak sayfa düzeni: adım çubuğu, tahmin, sonuç, kontrol testi.
// Sahne motoruna (ui.js, scene-*.js) dokunmaz; yalnız navigateTo() ve state.currentScene kullanır.
(function () {
    const $ = s => document.querySelector(s);
    const $$ = s => [...document.querySelectorAll(s)];

    // Sahne adımları: her adım bir sahneyle açılır; adım içinde konum çubuğuyla serbestçe gezilir
    const SAHNE_ADIM = {
        kloroplast: { sahne: 'plant', baslik: 'Fotosentezin temel mantığı',
            yazi: 'Bitki kökten su, stomadan CO₂ alır; ışık enerjisiyle yaprakta besin yapar ve O₂ verir. Yaprağa dokunarak içine, bir hücreye dokunarak kloroplasta yakınlaş.' },
        isik: { sahne: 'light', baslik: 'Işığın kullanıldığı tepkimeler',
            yazi: 'Granumda ışık enerjisiyle su parçalanır: O₂ çıkar, ATP ve NADPH oluşur. Işık rengini değiştirip ne olduğunu izle. <a class="atp-atif" href="../atp/#bolum=cesit&fs=foto">⚡ Işık enerjisiyle ATP üretimi: fotofosforilasyon →</a>' },
        calvin: { sahne: 'calvin', baslik: 'Calvin döngüsü ve ürünler',
            yazi: 'Stromada CO₂, ATP ve NADPH harcanarak PGAL’ye bağlanır. Konum çubuğundaki “Ürünler”le PGAL’den neler yapıldığını gör.' }
    };
    const SAHNEDEN_ADIM = { plant: 'kloroplast', leaf: 'kloroplast', chloroplast: 'kloroplast',
        light: 'isik', membrane: 'isik', calvin: 'calvin', products: 'calvin' };
    const SIRA = ['tahmin', 'kloroplast', 'isik', 'calvin', 'sonuc', 'test'];
    let adim = 'tahmin';
    let bekleyenSahne = null; // kontrol testindeki "tekrar gör" düğmesi belirli bir sahneyi açtırmak için

    function dugmeleriIsaretle(ad) {
        $$('.adimlar button').forEach(b => b.classList.toggle('on', b.dataset.adim === ad));
    }
    function girisYaz(ad) {
        const a = SAHNE_ADIM[ad]; if (!a) return;
        $('#sim-giris').innerHTML = '<b>' + a.baslik + '</b><span class="ince">' + a.yazi + '</span>';
    }

    function adimaGit(ad, sahne) {
        adim = ad;
        dugmeleriIsaretle(ad);
        const simde = !!SAHNE_ADIM[ad];
        $$('.bolum').forEach(s => s.classList.toggle('on', simde ? s.id === 'b-sim' : s.id === 'b-' + ad));
        if (simde) {
            girisYaz(ad);
            const hedef = sahne || bekleyenSahne || SAHNE_ADIM[ad].sahne;
            // bölüm görünür olduktan sonra geçiş başlasın (yakınlaşma ekran ölçüsünü kullanıyor)
            requestAnimationFrame(() => navigateTo(hedef));
        }
        bekleyenSahne = null;
        if (ad === 'sonuc') sonucYaz();
        const nav = $('.adimlar');
        window.scrollTo({ top: simde ? nav.getBoundingClientRect().top + window.scrollY - 8 : 0, behavior: 'smooth' });
    }
    window.adimaGit = adimaGit;

    $$('.adimlar button').forEach(b => b.onclick = () => adimaGit(b.dataset.adim));
    $$('[data-git]').forEach(b => b.onclick = () => adimaGit(b.dataset.git));
    $('#sim-geri').onclick = () => adimaGit(SIRA[SIRA.indexOf(adim) - 1]);
    $('#sim-ileri').onclick = () => adimaGit(SIRA[SIRA.indexOf(adim) + 1]);
    // Başka sayfadan doğrudan adıma gelmek için: ../fotosentez/#bolum=isik
    window.addEventListener('load', () => {
        const hb = location.hash.match(/bolum=(\w+)/);
        if (hb && SIRA.includes(hb[1])) adimaGit(hb[1]);
    });

    // Konum çubuğuyla başka sahneye geçilirse adım çubuğu da ona uysun
    setInterval(() => {
        if (!SAHNE_ADIM[adim]) return;
        const a = SAHNEDEN_ADIM[state.currentScene];
        if (a && a !== adim) { adim = a; dugmeleriIsaretle(a); girisYaz(a); }
    }, 300);

    /* ---------- 1. Tahmin ---------- */
// Şıkların sırası her oturumda karıştırılır (doğru cevap hep aynı harfte kalmasın).
// Sekme açık kaldıkça sıra aynıdır; böylece kaydedilen tahminler doğru şıkkı gösterir.
// Yalnızca sayılardan oluşan ya da "Yalnız a", "A) ..." gibi sırası anlamlı şıklar karıştırılmaz.
function sikKaristir(liste) {
  var tohum = 0, i, j, t;
  try { tohum = +sessionStorage.getItem('sik-tohum') || 0; if (!tohum) { tohum = Math.floor(Math.random() * 2147483000) + 1; sessionStorage.setItem('sik-tohum', String(tohum)); } } catch (e) { tohum = Math.floor(Math.random() * 2147483000) + 1; }
  var h = tohum % 2147483646 + 1, ilk = String(liste.length) + String(liste[0] && liste[0].s);
  for (i = 0; i < ilk.length; i++) h = (h * 31 + ilk.charCodeAt(i)) % 2147483646 + 1;
  var r = function () { h = (h * 16807) % 2147483647; return h / 2147483647; };
  var karistir = function (a) { for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var torba = [];
  liste.forEach(function (q) {
    if (!q || !q.c || typeof q.d !== 'number' || q.c.length < 2) return;
    if (q.c.every(function (x) { return /^\s*[-\d.,%\s]+\s*$/.test(String(x)); })) return;
    if (q.c.some(function (x) { return /^\s*[A-E]\)|\bYalnız [a-e]\b|\b[a-e] ve [a-e]\b/.test(String(x)); })) return;
    // her dört soruda doğru cevap A, B, C ve D'ye birer kez düşer
    if (!torba.length) torba = karistir([0, 1, 2, 3]);
    var hedef = torba.shift(), n = q.c.length;
    if (hedef >= n) hedef = Math.floor(r() * n);
    var diger = karistir(q.c.map(function (x, k) { return k; }).filter(function (k) { return k !== q.d; }));
    diger.splice(hedef, 0, q.d);
    var eski = q.c;
    q.c = diger.map(function (k) { return eski[k]; });
    q.d = hedef;
  });
  return liste;
}
    const TAHMIN = [
        { s: 'Fotosentezde açığa çıkan oksijen (O₂) hangi maddeden gelir?',
          c: ['Karbondioksitten (CO₂)', 'Sudan (H₂O)', 'Glikozdan', 'Topraktaki minerallerden'], d: 1,
          a: 'Işığın kullanıldığı tepkimelerde su parçalanır (suyun fotolizi); O₂ buradan çıkar. CO₂’nin karbonu ve oksijeni Calvin döngüsünde organik maddeye bağlanır.',
          git: ['isik'] },
        { s: 'Bitkiye yalnızca yeşil ışık verilirse fotosentez hızı ne olur?',
          c: ['En hızlı olur, çünkü yaprak yeşildir', 'Beyaz ışıktakiyle aynı kalır', 'Belirgin biçimde yavaşlar', 'Tamamen durur'], d: 2,
          a: 'Klorofil yeşil ışığın çoğunu yansıtır (yaprak bu yüzden yeşil görünür), azını soğurur. Fotosentez durmaz ama belirgin biçimde yavaşlar. Alttaki “Işık rengi”nden Yeşil’i seçip hız göstergesini izle.',
          git: ['kloroplast'] },
        { s: 'Işık şiddeti sürekli artırılırsa fotosentez hızı ne olur?',
          c: ['Sınırsız artmaya devam eder', 'Bir noktaya kadar artar, sonra artmaz', 'Hemen azalmaya başlar', 'Hiç değişmez'], d: 1,
          a: 'Işık arttıkça hız bir noktaya kadar artar; sonra CO₂ ya da sıcaklık gibi başka bir etken sınırlamaya başlar ve hız sabitlenir. Üstteki “Sınırlayan” etiketi o anda hangi etkenin sınırladığını gösterir; “📈 Sınırlayıcı etkenler” düğmesi grafikleri açar.',
          git: ['kloroplast'] },
        { s: 'Gece ışık kesilince Calvin döngüsü ne olur?',
          c: ['Hiç etkilenmez, aynı hızla sürer', 'Işık tepkimelerinden gelen ATP ve NADPH tükenince durur', 'Daha hızlı çalışır', 'Ters yönde çalışıp CO₂ üretir'], d: 1,
          a: 'Calvin döngüsü ışığı doğrudan kullanmaz ama ATP ve NADPH’ye muhtaçtır. Bunları ışık tepkimeleri üretir; ışık kesilince kısa sürede tükenir ve döngü durur. Saati geceye alıp Calvin döngüsünü izle.',
          git: ['calvin'] }
    ]; sikKaristir(TAHMIN);
    const tahmin = TAHMIN.map(() => null);
    TAHMIN.forEach((q, i) => {
        const d = document.createElement('div'); d.className = 'soru';
        d.innerHTML = '<p class="s">' + (i + 1) + '. ' + q.s + '</p><div class="secenekler"></div>';
        const sk = d.querySelector('.secenekler');
        q.c.forEach((c, j) => {
            const b = document.createElement('button'); b.className = 'secenek'; b.textContent = c;
            b.onclick = () => {
                tahmin[i] = j;
                sk.querySelectorAll('button').forEach((x, k) => x.classList.toggle('sec', k === j));
                $('#tahmin-kaydet').disabled = tahmin.includes(null);
            };
            sk.appendChild(b);
        });
        $('#tahminler').appendChild(d);
    });
    $('#tahmin-kaydet').onclick = () => adimaGit('kloroplast');

    /* ---------- 5. Sonuç ---------- */
    function sonucYaz() {
        const kap = $('#karsilastir'); kap.innerHTML = '';
        TAHMIN.forEach((q, i) => {
            const t = tahmin[i], d = document.createElement('div'); d.className = 'kars';
            const durum = t == null ? '<p class="d">Tahmin yapılmadı.</p>'
                : t === q.d ? '<p class="d iyi">✓ Tahminin doğruydu: ' + q.c[t] + '</p>'
                : '<p class="d kotu">✗ Tahminin: ' + q.c[t] + '</p>';
            d.innerHTML = '<p style="margin:0 0 6px;font-weight:600">' + (i + 1) + '. ' + q.s + '</p>' + durum
                + '<p style="margin:6px 0">Doğrusu: <b>' + q.c[q.d] + '</b>. ' + q.a + '</p>';
            const b = document.createElement('button'); b.className = 'btn btn-ikincil'; b.textContent = 'Simülasyonda göster';
            b.onclick = () => adimaGit(q.git[0]);
            d.appendChild(b); kap.appendChild(d);
        });
    }

    /* ---------- 6. Kontrol testi ---------- */
    const TEST = [
        { gor: ['isik', '#b-sim .app'], s: 'Fotosentezde açığa çıkan O₂ hangi olayın sonucudur?',
          c: ['CO₂’nin parçalanması', 'Suyun fotolizi', 'Glikozun yıkılması', 'ATP’nin parçalanması'], d: 1,
          a: 'Işığın kullanıldığı tepkimelerde su, ışık enerjisiyle parçalanır (fotoliz): 2H₂O → 4H⁺ + 4e⁻ + O₂. O₂ stomalardan atmosfere verilir.' },
        { gor: ['calvin', '#b-sim .app'], s: 'Calvin döngüsü kloroplastın hangi bölümünde gerçekleşir?',
          c: ['Granumda', 'Dış zarda', 'Stromada', 'Tilakoit iç boşluğunda'], d: 2,
          a: 'Işığın kullanıldığı tepkimeler granumda (tilakoit zarında), ışığın kullanılmadığı tepkimeler (Calvin döngüsü) stromada gerçekleşir.' },
        { gor: ['calvin', '#b-sim .app'], s: 'Işığın kullanıldığı tepkimelerden Calvin döngüsüne hangi moleküller geçer?',
          c: ['O₂ ve H₂O', 'CO₂ ve glikoz', 'ADP ve NADP⁺', 'ATP ve NADPH'], d: 3,
          a: 'ATP enerji, NADPH hidrojen (elektron) taşır; ikisi de Calvin döngüsünde CO₂’nin PGAL’ye bağlanmasında harcanır. Döngüden ADP ve NADP⁺ geri döner.' },
        { gor: ['isik', '#b-sim .app'], s: 'Bir bitki yeşil ışıkta, kırmızı ışıktakinden daha yavaş fotosentez yapar. Bunun nedeni nedir?',
          c: ['Klorofil yeşil ışığı az soğurur, çoğunu yansıtır', 'Yeşil ışık stomaları kapatır', 'Yeşil ışık yaprağı ısıtıp enzimleri bozar', 'Yeşil ışıkta su fotolize uğramaz'], d: 0,
          a: 'Klorofil en çok kırmızı ve mavi-mor ışığı soğurur. Yeşil ışığın çoğu yansır; yaprak bu yüzden yeşil görünür ve yeşil ışıkta daha az enerji kullanılabilir.' },
        { gor: ['kloroplast', '#b-sim .app', null, 'graphs'], s: 'Işığın bol olduğu bir öğle saatinde bitkinin çevresindeki CO₂ azdır. Fotosentez hızını artırmak için ne yapılmalıdır?',
          c: ['Işık şiddeti daha da artırılmalı', 'CO₂ miktarı artırılmalı', 'Bitki karanlığa alınmalı', 'Yeşil ışık verilmeli'], d: 1,
          a: 'Hızı en az bulunan etken sınırlar. Işık zaten bol olduğuna göre sınırlayan etken CO₂’dir; ışığı artırmak hızı değiştirmez, CO₂’yi artırmak hızı yükseltir.' },
        { gor: ['calvin', '#b-sim .app', null, 'products'], s: 'Calvin döngüsünde oluşan PGAL’den aşağıdakilerden hangisi yapılmaz?',
          c: ['Glikoz ve nişasta', 'Selüloz', 'Yağ', 'Su ve oksijen'], d: 3,
          a: 'PGAL’den glikoz, nişasta, sükroz, selüloz, yağ ve kökten gelen azotla amino asit (protein) yapılır. O₂ ise ışık tepkimelerinde sudan oluşur.' }
    ]; sikKaristir(TEST);
    const testCevap = TEST.map(() => null);
    TEST.forEach((q, i) => {
        const d = document.createElement('div'); d.className = 'soru';
        d.innerHTML = '<p class="s">' + (i + 1) + '. ' + q.s + '</p><div class="secenekler"></div><div class="geri-yer"></div>';
        const sk = d.querySelector('.secenekler');
        q.c.forEach((c, j) => {
            const b = document.createElement('button'); b.className = 'secenek'; b.textContent = c;
            b.onclick = () => {
                if (testCevap[i] != null) return;
                testCevap[i] = j;
                sk.querySelectorAll('button').forEach((x, k) => { x.disabled = true; if (k === q.d) x.classList.add('dogru'); });
                const ok = j === q.d; if (!ok) b.classList.add('yanlis');
                d.querySelector('.geri-yer').innerHTML = '<div class="geri ' + (ok ? 'iyi' : 'kotu') + '"><b>' + (ok ? 'Doğru.' : 'Yanlış.') + '</b> ' + q.a + '</div>';
                if (!ok && q.gor && window.tekrarGor) {
                    const tg = tekrarGor(d, q.gor, i + 1);
                    // gor[3]: adım açılırken gidilecek sahne (konum çubuğundaki sahne), isteğe bağlı
                    if (tg && q.gor[3]) tg.addEventListener('click', () => { bekleyenSahne = q.gor[3]; }, true);
                }
                const n = testCevap.filter(x => x != null).length, dg = testCevap.filter((x, k) => x === TEST[k].d).length;
                $('#test-puan').textContent = n === TEST.length ? 'Sonuç: ' + dg + ' / ' + TEST.length + ' doğru' : '';
            };
            sk.appendChild(b);
        });
        $('#test').appendChild(d);
    });
})();
