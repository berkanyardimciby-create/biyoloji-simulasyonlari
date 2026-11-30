// scene-calvin.js — Sahne 4: Calvin döngüsü (ders kitabı Görsel 1.9 düzeni)
// Ayrıntı düzeyi kitaptaki şema kadardır (RuBP, PGA gösterilmez). Her CO₂ için sırayla:
// CO₂ girer (karbonu vurgulanıp sayaca geçer) → sağdaki ATP değer, ADP + Pᵢ olur →
// NADPH değer, NADP⁺ olur → soldaki ATP değer, ADP + Pᵢ olur. 3 CO₂'den sonra toplanan
// 3 karbon PGAL'in iskeleti olarak alttan çıkar ("net denge" gösterimi).
// Hız modeldeki Calvin hızına bağlıdır; ATP ve NADPH yoksa döngü durur.

const CV_CIRCLE = { x: 450, y: 330, r: 190 };
const CV_TIME_SCALE = 0.8;
const CV_SLOTS = [{ x: 400, y: 405 }, { x: 450, y: 405 }, { x: 500, y: 405 }];
const CV_MIN_GAP = 0.4;      // sn: hızlı döngüde turlar arası bekleme
const CV_MAX_GAP = 2.0;      // sn: yavaş döngüde bile en fazla bu kadar beklenir
const CV_WAIT_R = 24;        // CO₂ girişindeki bekleme halkası
const CV_WAIT_LENGTH = 2 * Math.PI * CV_WAIT_R;

const cvRim = deg => ({
    x: CV_CIRCLE.x + CV_CIRCLE.r * Math.cos(deg * Math.PI / 180),
    y: CV_CIRCLE.y + CV_CIRCLE.r * Math.sin(deg * Math.PI / 180)
});

// İstasyonlar: taşıyıcının beklediği yer, daireye değdiği nokta, ürünlerin gideceği yerler
const CV_STATIONS = {
    rightATP: {
        kind: 'atp', at: { x: 690, y: 118 }, touch: cvRim(-38), enter: { x: 1040, y: 60 },
        products: [['adp', { x: 705, y: 245 }, { x: 1060, y: 245 }], ['pi', { x: 790, y: 245 }, { x: 1080, y: 245 }]]
    },
    nadph: {
        kind: 'nadph', at: { x: 718, y: 355 }, touch: cvRim(8), enter: { x: 1060, y: 355 },
        products: [['nadp', { x: 718, y: 482 }, { x: 718, y: 760 }]]
    },
    leftATP: {
        kind: 'atp', at: { x: 172, y: 440 }, touch: cvRim(163), enter: { x: -80, y: 520 },
        products: [['adp', { x: 190, y: 290 }, { x: -80, y: 290 }], ['pi', { x: 98, y: 290 }, { x: -120, y: 290 }]]
    }
};

const cv = {
    svg: null,
    timer: 0.6,
    busy: false,
    count: 0,            // bu turda giren CO₂ (0–3)
    pgalTotal: 0,
    stations: { rightATP: null, nadph: null, leftATP: null },
    carbons: [],
    glowAngle: -90
};

function cvEl(tag, attrs, parent) {
    return el(tag, attrs, parent || cv.svg);
}

// Konum çubuğundan Ürünler'e: PGAL çıkışına dalınır (dokununca da orası)
const CV_PGAL_EXIT = { x: 435, y: 580 };
function productsDiveOptions() {
    return { origin: sceneToScreen(cv.svg, CV_PGAL_EXIT), target: PR_PGAL };
}

function diveIntoProducts() {
    selectScene('products', productsDiveOptions());
}

function cvArrow(d, parent, kind = 'black') {
    return cvEl('path', { class: `cv-arrow ${kind}`, d, 'marker-end': `url(#cv-head-${kind})` }, parent);
}

// ---------- Çizim ----------

function drawCalvinScene() {
    const defs = cvEl('defs');
    for (const [name, color] of [['black', '#1a1a1a'], ['rim', '#1a1a1a']]) {
        const marker = cvEl('marker', { id: `cv-head-${name}`, viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' }, defs);
        cvEl('path', { d: 'M0,0 L10,5 L0,10 Z', fill: color }, marker);
    }
    const teal = cvEl('linearGradient', { id: 'cv-teal', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    cvEl('stop', { id: 'cv-teal-a', offset: 0, 'stop-color': '#5aa7a0' }, teal);
    cvEl('stop', { id: 'cv-teal-b', offset: 1, 'stop-color': '#a9dde0' }, teal);

    cvEl('rect', { class: 'kp-page', x: -2000, y: -2000, width: 5000, height: 5000 });
    cvEl('text', { class: 'lr-title', x: 40, y: 50 }).textContent = 'Calvin döngüsü · kloroplastın stromasında';
    cv.status = cvEl('text', { class: 'kp-status left', x: 40, y: 80 });

    // Büyük daire ve saat yönündeki oklar
    cv.circle = cvEl('circle', { class: 'cv-circle', cx: CV_CIRCLE.x, cy: CV_CIRCLE.y, r: CV_CIRCLE.r });
    for (const deg of [-80, 10, 100, 190]) {
        const p = cvRim(deg);
        cvEl('polygon', { class: 'cv-rim-head', points: '-9,-8 9,0 -9,8', transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg + 90})` });
    }
    cv.rimGlow = cvEl('circle', { class: 'cv-rim-glow', r: 9 });
    cvEl('text', { class: 'cv-title', x: CV_CIRCLE.x, y: 300 }).textContent = 'Işığın Kullanılmadığı Tepkimeler';
    cvEl('text', { class: 'cv-title', x: CV_CIRCLE.x, y: 328 }).textContent = '(Calvin Döngüsü)';
    CV_SLOTS.forEach(s => cvEl('circle', { class: 'cv-slot', cx: s.x, cy: s.y, r: 15 }));
    cv.inside = cvEl('text', { class: 'cv-inside', x: CV_CIRCLE.x, y: 448 });

    // CO₂ girişi
    cvEl('text', { class: 'cv-label', x: 160, y: 132 }).textContent = 'CO₂';
    // Bekleme halkası: sonraki CO₂ girene kadar dolar (saat 12 yönünden başlar)
    cv.waitRing = cvEl('circle', {
        class: 'cv-wait-ring', cx: 175, cy: 126, r: CV_WAIT_R,
        'stroke-dasharray': CV_WAIT_LENGTH.toFixed(1), 'stroke-dashoffset': CV_WAIT_LENGTH.toFixed(1),
        transform: 'rotate(-90 175 126)'
    });
    cv.co2Path = cvArrow('M190,134 Q300,124 338,166');

    // Taşıyıcıların sabit okları (kitaptaki gibi)
    cvArrow('M672,140 Q600,190 664,232');
    cvEl('text', { class: 'cv-plus', x: 748, y: 251 }).textContent = '+';
    cvArrow('M692,372 Q640,420 692,468');
    cvArrow('M196,418 Q246,362 206,308');
    cvEl('text', { class: 'cv-plus', x: 144, y: 296 }).textContent = '+';
    cvEl('text', { class: 'cv-small', x: 98, y: 328, 'text-anchor': 'middle' }).textContent = 'İnorganik';
    cvEl('text', { class: 'cv-small', x: 98, y: 346, 'text-anchor': 'middle' }).textContent = 'fosfat';

    // Işığa bağımlı evreye geri dönüş notları
    cvEl('text', { class: 'cv-note', x: 860, y: 282 }).textContent = '→ tilakoide geri döner';
    cvEl('text', { class: 'cv-note', x: 760, y: 520 }).textContent = '→ tilakoide geri döner';
    cvEl('text', { class: 'cv-note', x: 30, y: 262 }).textContent = '← tilakoide geri döner';

    // PGAL çıkışı → organik moleküller
    cvArrow('M418,522 Q432,560 424,588');
    cv.pgalLabel = cvEl('text', { class: 'cv-label', x: 430, y: 620, 'text-anchor': 'middle' });
    cv.pgalLabel.textContent = 'PGAL';
    cvArrow('M385,614 L275,614');
    // PGAL'e dokununca organik moleküllerin yapımına (Sahne 5) dalınır
    const pgalHit = cvEl('rect', { class: 'cv-pgal-hit', x: 380, y: 520, width: 110, height: 120, rx: 12 });
    pgalHit.addEventListener('click', event => selectScene('products', {
        origin: { x: event.clientX, y: event.clientY }, target: PR_PGAL
    }));
    cvEl('text', { class: 'kp-hint', x: 560, y: 600 }).textContent = '← PGAL\'e dokun: ürünler 🔍';
    // "Organik moleküller sentezlenir." + altında Ürünler sahnesine götüren ok (dokunulabilir)
    const toProducts = cvEl('g', { class: 'cv-to-products', role: 'button', tabindex: 0, 'aria-label': 'Ürünler sahnesine git' });
    cvEl('text', { class: 'cv-label', x: 160, y: 606, 'text-anchor': 'middle' }, toProducts).textContent = 'Organik moleküller';
    cvEl('text', { class: 'cv-label', x: 160, y: 630, 'text-anchor': 'middle' }, toProducts).textContent = 'sentezlenir.';
    cvEl('polygon', { class: 'lr-to-calvin-arrow', points: '70,646 70,636 40,662 70,688 70,678 268,678 268,646' }, toProducts);
    cvEl('text', { class: 'lr-to-calvin-text', x: 170, y: 668 }, toProducts).textContent = 'Ürünlere git 🔍';
    const goProducts = origin => selectScene('products', { origin, target: PR_PGAL });
    toProducts.addEventListener('click', event => goProducts({ x: event.clientX, y: event.clientY }));
    toProducts.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        const r = toProducts.getBoundingClientRect();
        goProducts({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });

    // Sayaç ve net denge notu
    cvEl('rect', { class: 'cv-counter-box', x: 760, y: 560, width: 220, height: 78, rx: 12 });
    cv.counter = cvEl('text', { class: 'cv-counter', x: 778, y: 592 });
    cv.total = cvEl('text', { class: 'cv-counter', x: 778, y: 622 });
    cvEl('text', { class: 'cv-net', x: 560, y: 684, 'text-anchor': 'middle' }).textContent =
        'Net olarak: 3 CO₂\'nin karbonu = 1 PGAL\'in karbonu';

    cv.particles = cvEl('g', {});
    cv.mover = new MoleculeMover(cv.particles);
    updateCalvinCounter();
}

function updateCalvinCounter() {
    cv.counter.textContent = `Giren CO₂: ${cv.count} / 3`;
    cv.total.textContent = `Toplam PGAL: ${cv.pgalTotal}`;
}

// ---------- İstasyonlar: ışığa bağımlı evreden gelen ATP ve NADPH ----------

// Stokta biriken ya da ışık tepkimelerinden akmakta olan taşıyıcı varsa istasyon dolar
// (inek yakınken ATP geldiği hızla harcanır, stok ≈ 0 olsa da akış sürer)
function stockAvailable(kind) {
    const stock = kind === 'atp' ? state.ATP : state.NADPH;
    return stock >= 0.3 || state.lightReactionRate > 0.05;
}

function refillStations() {
    for (const [key, station] of Object.entries(CV_STATIONS)) {
        if (cv.stations[key] || cv.pending?.[key] || !stockAvailable(station.kind)) continue;
        cv.pending = cv.pending || {};
        cv.pending[key] = true;
        cv.stations[key] = cv.mover.move(station.kind, [station.enter, station.at], 1000, {
            keep: true,
            onDone: () => { cv.pending[key] = false; }
        });
    }
}

// Taşıyıcı daireye değer, ürünlerine dönüşür; ürünler önce yerine, sonra sahne dışına gider
function useCarrier(key, then) {
    const station = CV_STATIONS[key];
    const item = cv.stations[key];
    if (!item) {
        // Taşıyıcı yok (ATP / NADPH bitti): tur burada bekler
        cv.busy = false;
        return;
    }
    cv.stations[key] = null;
    cv.mover.remove(item);
    cv.mover.move(station.kind, [station.at, station.touch], 450, {
        onDone: () => {
            cv.mover.flash(station.touch.x, station.touch.y, 26);
            station.products.forEach(([kind, spot, away], i) => {
                // ADP önde, Pᵢ arkada: üst üste binmesinler
                cv.mover.move(kind, [station.touch, spot, away], 3200, { delay: i * 480, fadeOut: 400, ease: false });
            });
            cv.mover.later(200, then);
        }
    });
}

// ---------- Bir CO₂'nin turu ----------

function calvinTurn() {
    cv.busy = true;
    const co2 = cv.mover.move('co2', cv.co2Path, 850, {
        onDone: () => {
            const rim = cvRim(-125);
            cv.mover.flash(rim.x, rim.y, 28);
            // CO₂'nin karbonu vurgulanır ve sayaç yuvasına geçer
            const slot = CV_SLOTS[cv.count];
            const carbon = cv.mover.move(state.atomView ? 'c-atom' : 'co2', [rim, slot], 900, { keep: true, scaleEnd: state.atomView ? 1 : 0.7 });
            cv.carbons.push(carbon);
            cv.count += 1;
            updateCalvinCounter();
            cv.rimSpin = 1600;
            cv.mover.later(150, () => useCarrier('rightATP', () =>
                useCarrier('nadph', () =>
                    useCarrier('leftATP', finishTurn))));
        }
    });
    co2.node.classList.add('cv-co2');
}

function finishTurn() {
    if (cv.count < 3) {
        cv.busy = false;
        return;
    }
    // 3 karbon PGAL'in 3 karbonlu iskeleti olur ve alttan çıkar
    const exit = cvRim(100);
    cv.carbons.forEach(carbon => {
        cv.mover.remove(carbon);
        cv.mover.move(state.atomView ? 'c-atom' : 'co2', [{ x: carbon.x, y: carbon.y }, exit], 620, { scaleEnd: 0.6 });
    });
    cv.carbons = [];
    cv.mover.later(650, () => {
        cv.mover.flash(exit.x, exit.y, 34);
        cv.mover.move('pgal', [exit, { x: 424, y: 588 }], 900, {
            onDone: () => {
                cv.mover.flash(424, 588, 30);
                cv.mover.move('pgal', [{ x: 424, y: 588 }, { x: 330, y: 614 }, { x: 250, y: 614 }], 1700, { delay: 300, fadeOut: 600 });
            }
        });
        cv.count = 0;
        cv.pgalTotal += 1;
        state.PGAL_toplam += 1;
        updateCalvinCounter();
        cv.mover.later(700, () => { cv.busy = false; });
    });
}

// ---------- Güncelleme ----------

function updateCalvinScene(realDelta) {
    const deltaTime = realDelta * CV_TIME_SCALE;
    const running = state.calvinRate > 0.02;
    refillStations();
    // ATP ve NADPH bitince istasyonlarda bekleyenler de söner (gece); tur sürerken dokunulmaz
    if (!running && !cv.busy) {
        for (const [key, station] of Object.entries(CV_STATIONS)) {
            const item = cv.stations[key];
            if (item && item.done && !stockAvailable(station.kind)) {
                item.keep = false;
                item.fadeOut = 600;
                cv.stations[key] = null;
            }
        }
    }

    // Turlar arasındaki bekleme modeldeki Calvin hızına bağlı, ama en fazla CV_MAX_GAP:
    // yavaş döngüde de sahne uzun süre boş kalmasın (öğrenci "çalışmıyor" sanmasın).
    // Üç istasyon dolu olmadan tur başlamaz.
    const ratio = state.calvinRate / CALVIN_MAX;
    const gap = Math.min(CV_MAX_GAP, Math.max(CV_MIN_GAP, 0.35 / Math.max(ratio, 0.01)));
    if (!cv.busy && running) cv.timer += deltaTime / 1000;
    const ready = cv.stations.rightATP && cv.stations.nadph && cv.stations.leftATP &&
        !cv.pending?.rightATP && !cv.pending?.nadph && !cv.pending?.leftATP;
    if (cv.timer >= gap && !cv.busy && ready && running) {
        cv.timer = 0;
        calvinTurn();
    }
    cv.mover.update(deltaTime);

    // Bekleme göstergesi: CO₂ girişinin çevresinde dolan halka + daire içinde not
    const waiting = running && !cv.busy && cv.timer > 0.4;
    cv.waitRing.style.display = waiting ? '' : 'none';
    if (waiting) {
        const fraction = Math.min(1, cv.timer / gap);
        cv.waitRing.setAttribute('stroke-dashoffset', (CV_WAIT_LENGTH * (1 - fraction)).toFixed(1));
    }

    // Dairenin kenarında saat yönünde akan ışıltı; döngü durunca daire grileşir
    if (running) cv.glowAngle = (cv.glowAngle + deltaTime * (cv.rimSpin > 0 ? 0.09 : 0.03)) % 360;
    if (cv.rimSpin > 0) cv.rimSpin -= deltaTime;
    const g = cvRim(cv.glowAngle);
    cv.rimGlow.setAttribute('cx', g.x.toFixed(1));
    cv.rimGlow.setAttribute('cy', g.y.toFixed(1));
    cv.rimGlow.style.display = running ? '' : 'none';
    // Döngü durunca daire grileşir
    if (cv.stopped !== !running) {
        cv.stopped = !running;
        document.getElementById('cv-teal-a').setAttribute('stop-color', running ? '#5aa7a0' : '#9aa3a2');
        document.getElementById('cv-teal-b').setAttribute('stop-color', running ? '#a9dde0' : '#d3d8d8');
    }

    const light = state.sunIntensity;
    let status = '';
    let inside = '';
    if (!running && state.ATP < 1) {
        status = 'ATP ve NADPH yok → Calvin döngüsü durdu';
        inside = 'ATP ve NADPH yok';
    } else if (light <= 0.01) {
        status = 'Işık yok: ATP ve NADPH azalıyor, döngü birazdan duracak';
    } else if (state.co2Uptake < 0.15) {
        status = running ? 'Stoma kapalı: CO₂ girişi az → döngü yavaşladı'
            : 'Stoma kapalı: CO₂ girmiyor → Calvin döngüsü neredeyse durdu';
        inside = 'CO₂ girişi az';
    } else if (!running) {
        // ATP ve NADPH var ama döngü çok yavaş: nedenini söyle (ör. çok sıcak hava)
        status = `Calvin döngüsü neredeyse durdu (sınırlayan: ${LIMIT_NAMES[state.limitingFactor]})`;
        inside = 'Döngü çok yavaş';
    }
    if (!inside && waiting) {
        inside = ready ? 'Sonraki CO₂ geliyor…' : 'ATP ve NADPH bekleniyor…';
        if (!status && ratio < 0.2) status = `Döngü yavaş (sınırlayan: ${LIMIT_NAMES[state.limitingFactor]}) → CO₂'ler seyrek giriyor`;
    }
    cv.status.textContent = status;
    cv.inside.textContent = inside;
}

function initCalvinScene() {
    cv.svg = document.getElementById('scene-calvin');
    drawCalvinScene();
}

function resetCalvinScene() {
    cv.mover.clear();
    cv.stations = { rightATP: null, nadph: null, leftATP: null };
    cv.pending = {};
    cv.carbons = [];
    cv.busy = false;
    cv.count = 0;
    cv.pgalTotal = 0;
    cv.timer = 0.6;
    updateCalvinCounter();
}
