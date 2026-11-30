// ui.js — Konum çubuğu ve alt şerit (Saat · Duraklat / Hızlandır / Sıfırla)

function initializeUI() {
    document.getElementById('btn-pause').addEventListener('click', togglePause);
    document.getElementById('btn-speed').addEventListener('click', toggleSpeed);
    document.getElementById('btn-reset').addEventListener('click', resetSimulation);
    document.getElementById('btn-rain').addEventListener('click', makeItRain);
    document.getElementById('btn-cow').addEventListener('click', toggleCow);
    document.querySelectorAll('.climate-option').forEach(button => {
        button.addEventListener('click', () => {
            state.climate = button.dataset.climate;
            state.temperature = temperatureAt(state.sunHour) - CLOUD_COOLING * state.cloudCover;
            updateControls();
        });
    });
    document.querySelectorAll('.light-option').forEach(button => {
        button.addEventListener('click', () => {
            state.lightColor = button.dataset.light;
            updateControls();
        });
    });
    document.getElementById('btn-atom-view').addEventListener('click', () => {
        state.atomView = !state.atomView;
        updateControls();
    });
    // Hakkında penceresi: dışına (arka plana) dokununca da kapanır
    const about = document.getElementById('about-dialog');
    document.getElementById('btn-about').addEventListener('click', () => about.showModal());
    about.querySelector('.about-close').addEventListener('click', () => about.close());
    about.addEventListener('click', event => { if (event.target === about) about.close(); });
    document.querySelector('.rate-alert-close').addEventListener('click', () => {
        document.getElementById('rate-alert').setAttribute('hidden', '');
    });
    document.getElementById('sun-hour').addEventListener('input', event => {
        setSunHour(Number(event.target.value));
    });

    document.querySelectorAll('.crumb').forEach(button => {
        button.addEventListener('click', () => {
            if (!button.disabled) navigateTo(button.dataset.scene);
        });
    });

    // Boşluk tuşu: duraklat / sürdür. Odak bir düğmedeyse düğmenin kendi işi yapılır.
    document.addEventListener('keydown', event => {
        if (event.key !== ' ') return;
        if (event.target.closest('button, input, select, textarea, [role="button"]')) return;
        event.preventDefault();
        togglePause();
    });

    updateControls();
}

const SCENE_SVGS = {
    plant: 'scene', leaf: 'scene-leaf', chloroplast: 'scene-chloroplast',
    light: 'scene-light', calvin: 'scene-calvin', products: 'scene-products', membrane: 'scene-membrane',
    graphs: 'scene-graphs'
};
const SCENE_DEPTH = { plant: 0, leaf: 1, chloroplast: 2, light: 3, calvin: 3, products: 4, membrane: 4, graphs: 0 };
let sceneTransitioning = false;

// Sahne koordinatındaki bir noktanın ekrandaki yeri
function sceneToScreen(svg, point) {
    const p = svg.createSVGPoint();
    p.x = point.x;
    p.y = point.y;
    return p.matrixTransform(svg.getScreenCTM());
}

// Kesintisiz yakınlaşma ("kamera dalışı"): dış sahne dokunulan noktaya doğru büyürken,
// iç sahne tam o noktanın içinde küçük olarak belirir ve AYNI oranda büyür; dokunulan
// nokta da iç sahnedeki hedefin yerine doğru kayar. İki sahne her an birbirine göre aynı
// ölçekte durduğu için geçiş tek bir kamera hareketi gibi görünür. Yolun sonuna doğru dış
// sahne bulanıklaşıp kaybolur, iç sahne bulanıktan netleşir (odaklanma).
// Geri dönüş aynı hareketin tersidir: dalınan noktaya geri çıkılır.

// ---------- Konum çubuğuyla gezinme ----------
// Sahneler bir ağaçtır: bitki › yaprak › kloroplast › (ışık tepkimeleri | Calvin › ürünler).
// Düğmeyle geçiş gerçek yolu izler: gerekirse ortak üst sahneye kadar geri çıkılır, sonra
// her seviyede o sahneye dokununca yapılan dalışla inilir (ör. Calvin → Işık tepkimeleri:
// kloroplasta çık, granuma dal). Böylece hiçbir zaman ekranın ortasına dalınmaz.
const SCENE_PARENT = { leaf: 'plant', chloroplast: 'leaf', light: 'chloroplast', calvin: 'chloroplast', products: 'calvin' };
// Üst sahne görünürken o alt sahneye dalış seçenekleri (dokunuştakiyle aynı nokta)
const SCENE_DIVES = {
    leaf: () => leafDiveOptions(),
    chloroplast: () => mesophyllDiveOptions(),
    light: () => chloroplastDiveOptions('light'),
    calvin: () => chloroplastDiveOptions('calvin'),
    products: () => productsDiveOptions()
};
// Tek adımlık dalışta sahnedeki kendi canlandırmasıyla (ör. hücre vurgusu + odak halkası)
const CRUMB_DIVES = {
    'plant>leaf': () => diveIntoLeaf(),
    'leaf>chloroplast': () => diveIntoMesophyll(),
    'chloroplast>light': () => diveFromChloroplast('light'),
    'chloroplast>calvin': () => diveFromChloroplast('calvin'),
    'calvin>products': () => diveIntoProducts()
};
const CHAIN_TOTAL = 2800;      // çok adımlı yolculuğun toplam süresi (ms)
const CHAIN_STEP_MIN = 1000;   // bir adımın en kısa süresi
let navigating = false;

function scenePath(scene) {     // kökten sahneye: ['plant', 'leaf', …, scene]
    const path = [scene];
    while (SCENE_PARENT[path[0]]) path.unshift(SCENE_PARENT[path[0]]);
    return path;
}

function navigateTo(target) {
    const from = state.currentScene;
    if (navigating || sceneTransitioning || target === from) return;
    const single = CRUMB_DIVES[`${from}>${target}`];
    if (single) return single();
    // Ağacın dışındaki sahneler (grafikler, Ek: tilakoit zarı) doğrudan açılır
    if (!SCENE_DEPTH.hasOwnProperty(from) || from === 'graphs' || from === 'membrane' ||
        target === 'graphs' || target === 'membrane') return selectScene(target);

    const a = scenePath(from);
    const b = scenePath(target);
    let common = 0;
    while (common < a.length && common < b.length && a[common] === b[common]) common++;
    const steps = [
        ...a.slice(common - 1, -1).reverse().map(scene => ({ scene, up: true })),
        ...b.slice(common).map(scene => ({ scene, up: false }))
    ];
    const duration = steps.length > 1 ? Math.max(CHAIN_STEP_MIN, CHAIN_TOTAL / steps.length) : ZOOM_DURATION;
    navigating = true;
    const run = i => {
        if (i >= steps.length) { navigating = false; return; }
        const step = steps[i];
        const options = step.up ? {} : SCENE_DIVES[step.scene]();
        selectScene(step.scene, { ...options, duration, onDone: () => run(i + 1) });
    };
    run(0);
}

const ZOOM_FACTOR = 14;     // dış sahne dalış noktasına doğru bu kadar büyür (önce 6)
const ZOOM_DURATION = 2000;
const zoomMemory = {};      // iç sahne → { outer, outerPoint, innerPoint, zoom } (sahne koordinatı)

function screenToScene(svg, point) {
    const p = svg.createSVGPoint();
    p.x = point.x;
    p.y = point.y;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}

const clamp01 = value => Math.min(1, Math.max(0, value));

// t = 0: dış sahne olduğu gibi; t = 1: iç sahne olduğu gibi.
// Her sahne için: dalış noktası çevresinde ölçek, kayma (px), saydamlık, bulanıklık (px)
function zoomFrames(t, outerPoint, innerPoint, zoom = ZOOM_FACTOR) {
    const outerScale = Math.pow(zoom, t);
    const dx = innerPoint.x - outerPoint.x;
    const dy = innerPoint.y - outerPoint.y;
    return {
        outer: {
            scale: outerScale,
            shift: { x: dx * t, y: dy * t },
            opacity: 1 - clamp01((t - 0.6) / 0.3),
            blur: 12 * clamp01((t - 0.45) / 0.5)
        },
        inner: {
            scale: outerScale / zoom,
            shift: { x: -dx * (1 - t), y: -dy * (1 - t) },
            opacity: clamp01((t - 0.3) / 0.35),
            blur: 8 * (1 - clamp01((t - 0.4) / 0.6))
        }
    };
}

// Yakınlaşma CSS ölçeğiyle değil viewBox ile yapılır: CSS'te 14 kat büyütülen sahne
// telefonda dev bir görüntü katmanı ister, bellek yetmeyince sahne titrer ya da yarım
// çizilir (telefon çevrilene kadar düzelmez). viewBox değişince SVG her karede ekran
// boyutunda yeniden çizilir; görünüş CSS ölçeğiyle birebir aynıdır.
function zoomCamera(svg, origin) {
    const rect = svg.getBoundingClientRect();
    const box = svg.viewBox.baseVal;
    const ctm = svg.getScreenCTM();
    const s = ctm.a;
    return {
        svg,
        original: svg.getAttribute('viewBox'),
        box: { x: box.x, y: box.y, width: box.width, height: box.height },
        s,
        // viewBox'ın sol üst köşesinin öğe içindeki yeri (meet boşluğu)
        c: { x: ctm.e - rect.left + s * box.x, y: ctm.f - rect.top + s * box.y },
        o: { x: origin.x - rect.left, y: origin.y - rect.top },
        width: rect.width,
        height: rect.height
    };
}

// translate(shift) scale(k) (dönüşüm merkezi o) ile aynı görüntüyü veren viewBox
function applyCamera(camera, frame, clip) {
    const { box, s, c, o } = camera;
    const k = frame.scale;
    const x = box.x + ((k - 1) * (o.x - c.x) - frame.shift.x) / (k * s);
    const y = box.y + ((k - 1) * (o.y - c.y) - frame.shift.y) / (k * s);
    const svg = camera.svg;
    svg.setAttribute('viewBox', `${x.toFixed(3)} ${y.toFixed(3)} ${(box.width / k).toFixed(3)} ${(box.height / k).toFixed(3)}`);
    svg.style.opacity = frame.opacity.toFixed(3);
    svg.style.filter = frame.blur > 0.05 ? `blur(${frame.blur.toFixed(1)}px)` : '';
    if (clip) {
        // Küçük iç sahne, CSS ölçeğindeki gibi küçülmüş bir dikdörtgen olarak görünür
        const left = o.x * (1 - k) + frame.shift.x;
        const top = o.y * (1 - k) + frame.shift.y;
        const right = camera.width - (left + k * camera.width);
        const bottom = camera.height - (top + k * camera.height);
        svg.style.clipPath = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px)`;
    }
}

function resetCamera(camera) {
    camera.svg.setAttribute('viewBox', camera.original);
    for (const prop of ['opacity', 'filter', 'clipPath']) camera.svg.style[prop] = '';
}

// cubic-bezier(0.45, 0, 0.25, 1) yumuşatması
function zoomEase(x) {
    const p1x = 0.45, p1y = 0, p2x = 0.25, p2y = 1;
    const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 30; i++) {
        t = (lo + hi) / 2;
        if (bez(t, p1x, p2x) < x) lo = t; else hi = t;
    }
    return bez(t, p1y, p2y);
}

// options.origin: dış sahnede dokunulan nokta (ekran); options.target: iç sahnedeki hedef
// (sahne koordinatı); ikisi yoksa ekranın ortası kullanılır. options.zoom: bu dalışın
// büyütme oranı (yoksa ZOOM_FACTOR); geri dönüşte aynı oran kullanılır.
// options.duration: süre (ms); options.onDone: geçiş bitince (çok adımlı yolculuk için)
function selectScene(scene, options = {}) {
    if (sceneTransitioning || scene === state.currentScene || !SCENE_SVGS[scene]) return;
    const fromScene = state.currentScene;
    const from = document.getElementById(SCENE_SVGS[fromScene]);
    const to = document.getElementById(SCENE_SVGS[scene]);
    const deeper = SCENE_DEPTH[scene] > SCENE_DEPTH[fromScene];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    sceneTransitioning = true;
    to.removeAttribute('hidden');
    const rect = from.getBoundingClientRect();
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const outer = deeper ? from : to;
    const inner = deeper ? to : from;

    // Dış sahnedeki dalış noktası ve iç sahnedeki hedef (ekran koordinatı)
    let outerPoint = center;
    let innerPoint = center;
    let zoom = ZOOM_FACTOR;
    if (deeper) {
        if (options.origin) outerPoint = options.origin;
        if (options.target) innerPoint = sceneToScreen(to, options.target);
        if (options.zoom) zoom = options.zoom;
        zoomMemory[scene] = {
            outer: fromScene,
            outerPoint: screenToScene(from, outerPoint),
            innerPoint: options.target || screenToScene(to, innerPoint),
            zoom
        };
    } else {
        const memory = zoomMemory[fromScene];
        if (memory && memory.outer === scene) {
            outerPoint = sceneToScreen(to, memory.outerPoint);
            innerPoint = sceneToScreen(from, memory.innerPoint);
            zoom = memory.zoom;
        }
    }

    state.currentScene = scene;
    updateControls();

    // Grafik sahnesi yakınlaşma zincirinin parçası değil: yumuşak geçişle açılır
    const fade = scene === 'graphs' || fromScene === 'graphs';
    const outerCamera = zoomCamera(outer, outerPoint);
    const innerCamera = zoomCamera(inner, innerPoint);
    outer.style.zIndex = 1;
    inner.style.zIndex = 2;

    const duration = reduceMotion ? 1 : (options.duration || ZOOM_DURATION);
    const start = performance.now();
    let finished = false;
    const finish = () => {
        if (finished) return;
        finished = true;
        from.setAttribute('hidden', '');
        resetCamera(outerCamera);
        resetCamera(innerCamera);
        for (const svg of [from, to]) svg.style.zIndex = '';
        sceneTransitioning = false;
        updateControls();
        if (options.onDone) options.onDone();
    };
    const step = now => {
        if (finished) return;
        const progress = clamp01((now - start) / duration);
        const eased = zoomEase(progress);
        const t = deeper ? eased : 1 - eased;
        if (fade) {
            outer.style.opacity = (1 - t).toFixed(3);
            inner.style.opacity = t.toFixed(3);
        } else {
            const frame = zoomFrames(t, outerPoint, innerPoint, zoom);
            applyCamera(outerCamera, frame.outer, false);
            applyCamera(innerCamera, frame.inner, true);
        }
        if (progress >= 1) finish();
        else requestAnimationFrame(step);
    };
    step(start);
    // Kare gelmese de (sekme arka planda) geçiş takılı kalmasın
    setTimeout(finish, duration + 300);
}

function togglePause() {
    state.isRunning = !state.isRunning;
    updateControls();
}

function toggleSpeed() {
    state.speed = state.speed === 1 ? 2 : 1;
    updateControls();
}

function makeItRain() {
    if (state.isRaining) return;
    startRain();
    updateControls();
}

function toggleCow() {
    state.cowTarget = state.cowTarget > 0.5 ? 0 : 1;
    updateControls();
}

function resetSimulation() {
    const scene = state.currentScene;     // açık sahnede ve seçili görünümde kalınır
    const atomView = state.atomView;
    resetState();
    state.currentScene = scene;
    state.atomView = atomView;
    resetPlantWater();
    resetOutdoorScene();
    resetLeafScene();
    resetChloroplastScene();
    resetLightScene();
    resetCalvinScene();
    resetProductsScene();
    resetChloroScene();
    hideRateAlert();
    updateControls();
}

// Konum çubuğundaki hız göstergesi ve sınırlayan etken (her karede)
const LIMIT_NAMES = { light: 'IŞIK', co2: 'CO₂', water: 'SU', temperature: 'SICAKLIK' };
let lastGauge = '';
function updateRateGauge() {
    checkRateDrop();
    const percent = Math.round(state.photosynthesisRate * 100);
    const text = state.noneLimiting ? 'Sınırlayan: yok' : `Sınırlayan: ${LIMIT_NAMES[state.limitingFactor]}`;
    const key = `${percent}|${text}|${Math.round(state.temperature)}`;
    if (key === lastGauge) return;
    lastGauge = key;
    document.getElementById('rate-fill').style.width = `${percent}%`;
    const limit = document.getElementById('rate-limit');
    limit.textContent = text;
    limit.dataset.factor = state.noneLimiting ? 'none' : state.limitingFactor;
    document.getElementById('temperature-value').textContent = `${Math.round(state.temperature)} °C`;
}

// ---------- Hız düşünce uyarı ----------
// Hız son yüksek değerinden belirgin düşünce (en az 0,08 ve %15; yağmur bulutu da yakalansın) sahnenin köşesinde sebebi
// yazan bir uyarı çıkar ve okunacak kadar (RATE_ALERT_TIME) kalır. Artışta uyarı yok.
// Yükselişte referans hızı izler; uyarıdan sonra referans yeni (düşük) hıza iner, böylece
// aynı düşüş için tekrar uyarı çıkmaz.
const RATE_ALERT_TIME = 9000;    // ms (gerçek zaman; duraklatınca da okunabilsin)
const rateAlert = { reference: null, hideAt: 0, fadeAt: 0 };

function rateDropReason() {
    const t = Math.round(state.temperature);
    switch (state.limitingFactor) {
        case 'light':
            if (sunIntensityAt(state.sunHour) <= 0.01) return 'Güneş battı: ışık yok, ışık tepkimeleri duruyor.';
            if (state.cloudCover > 0.3) return 'Yağmur bulutu güneş ışığını azalttı.';
            if (state.lightColor === 'green') return 'Yeşil ışık klorofil tarafından az soğurulur, çoğu yansır.';
            return state.sunHour < 12 ? 'Sabah: güneş alçakta, ışık zayıf.' : 'Akşam oluyor: güneş alçaldı, ışık zayıfladı.';
        case 'co2':
            return state.cowPosition < 0.95 && state.cowTarget < 0.5
                ? 'İnek uzaklaştı: bitkinin çevresindeki CO₂ azaldı.'
                : 'Havadaki CO₂ az.';
        case 'water':
            return state.soilMoisture < 0.35
                ? 'Toprak kurudu: köke az su giriyor, stomalar kapanıyor → CO₂ giremiyor.'
                : 'Yaprak terlemeyle su kaybetti: stomalar kapandı → CO₂ giremiyor.';
        case 'temperature':
            return t >= 30 ? `Hava çok sıcak (${t} °C): enzimler yavaşladı.` : `Hava serin (${t} °C): enzimler yavaş çalışıyor.`;
        default:
            return '';
    }
}

function checkRateDrop() {
    const rate = state.photosynthesisRate;
    const now = performance.now();
    const box = document.getElementById('rate-alert');
    if (rateAlert.reference === null || rate > rateAlert.reference) rateAlert.reference = rate;
    const drop = rateAlert.reference - rate;
    if (drop >= 0.08 && rate <= rateAlert.reference * 0.85) {
        rateAlert.reference = rate;
        const reason = rateDropReason();
        const reasonText = box.querySelector('.rate-alert-reason');
        // Aynı sebeple düşüş sürüyorsa (ör. toprak yavaş yavaş kuruyor) uyarı yeniden
        // çakmadan ekranda kalır
        if (!box.hidden && !box.classList.contains('fading') && reasonText.textContent === reason) {
            rateAlert.fadeAt = now + RATE_ALERT_TIME;
            rateAlert.hideAt = rateAlert.fadeAt + 800;
            return;
        }
        reasonText.textContent = reason;
        box.querySelector('.rate-alert-limit').textContent =
            `Düşüşe yol açan etken: ${LIMIT_NAMES[state.limitingFactor]}`;
        box.classList.remove('fading');
        box.removeAttribute('hidden');
        rateAlert.fadeAt = now + RATE_ALERT_TIME;
        rateAlert.hideAt = rateAlert.fadeAt + 800;
        const badge = document.getElementById('rate-limit');
        badge.classList.remove('flash');
        void badge.offsetWidth;          // animasyon yeniden başlasın
        badge.classList.add('flash');
    }
    if (!box.hidden && now >= rateAlert.fadeAt) box.classList.add('fading');
    if (!box.hidden && now >= rateAlert.hideAt) box.setAttribute('hidden', '');
}

function hideRateAlert() {
    rateAlert.reference = null;
    rateAlert.hideAt = 0;
    document.getElementById('rate-alert').setAttribute('hidden', '');
}

function formatHour(hour) {
    const totalMinutes = Math.round(hour * 60) % (24 * 60);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    return `${hh}:${mm}`;
}

// Kitaptan / kaynaktan uyarlanan şema düzenleri için sahne altındaki kaynak notu
const SCENE_CREDITS = {
    chloroplast: 'Şema düzeni: MEB Biyoloji ders kitabı, Görsel 1.7\'den uyarlanmıştır · çizim ve canlandırma özgündür',
    light: 'Şema düzeni: MEB Biyoloji ders kitabı, Görsel 1.8\'den uyarlanmıştır · çizim ve canlandırma özgündür',
    calvin: 'Şema düzeni: MEB Biyoloji ders kitabı, Görsel 1.9\'dan uyarlanmıştır · çizim ve canlandırma özgündür',
    products: 'Karbon iskeleti gösterimi biyolojidersim.com\'daki şemadan esinlenilmiştir · çizim ve canlandırma özgündür'
};

function updateControls() {
    const credit = document.getElementById('scene-credit');
    credit.textContent = SCENE_CREDITS[state.currentScene] || '';
    credit.hidden = !SCENE_CREDITS[state.currentScene];

    const hourInput = document.getElementById('sun-hour');
    if (document.activeElement !== hourInput) hourInput.value = state.sunHour;
    document.getElementById('sun-hour-value').textContent = formatHour(state.sunHour);
    document.querySelectorAll('.climate-option').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.climate === state.climate));
    });

    const rain = document.getElementById('btn-rain');
    rain.disabled = state.isRaining;
    rain.textContent = state.isRaining ? '🌧 Yağıyor…' : '🌧 Yağmur yağdır';

    // Atom görünümü düğmesi yalnızca yakın sahnelerde (kloroplast ve sonrası)
    const atomButton = document.getElementById('btn-atom-view');
    // Ürünler sahnesi kendi karbon iskeleti gösterimini kullanır.
    // Geçiş sırasında değiştirilmez: telefonda dikeyken düğme alt şeridin satır sayısını
    // değiştirir, sahne yakınlaşmanın ortasında boyut değiştirip titrer; geçiş bitince güncellenir.
    if (!sceneTransitioning) {
        atomButton.hidden = SCENE_DEPTH[state.currentScene] < 2 || state.currentScene === 'products'
            || state.currentScene === 'graphs';
    }
    atomButton.textContent = state.atomView ? '⚛ Atom görünümü: açık' : '⚛ Etiket görünümü';
    atomButton.setAttribute('aria-pressed', String(state.atomView));

    document.querySelectorAll('.light-option').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.light === state.lightColor));
    });

    const cowButton = document.getElementById('btn-cow');
    cowButton.textContent = state.cowTarget > 0.5 ? '🐄 İneği uzaklaştır (CO₂ azalt)' : '🐄 İneği yaklaştır (CO₂ artır)';
    cowButton.setAttribute('aria-pressed', String(state.cowTarget > 0.5));

    const pause = document.getElementById('btn-pause');
    pause.textContent = state.isRunning ? '⏸ Duraklat' : '▶ Sürdür';
    pause.setAttribute('aria-pressed', String(!state.isRunning));

    const speed = document.getElementById('btn-speed');
    speed.textContent = state.speed === 1 ? '⏩ Hızlandır' : '⏩ 2× (normale dön)';
    speed.setAttribute('aria-pressed', String(state.speed !== 1));

    document.querySelectorAll('.crumb').forEach(button => {
        if (button.dataset.scene === state.currentScene) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
    // Telefonda konum çubuğu yana kayar: sahne değişince etkin düğme görünür yere gelsin
    if (lastCrumbScene !== state.currentScene) {
        lastCrumbScene = state.currentScene;
        const active = document.querySelector('.crumb[aria-current="page"]');
        if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
}
let lastCrumbScene = null;
