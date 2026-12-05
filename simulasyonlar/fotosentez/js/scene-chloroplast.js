// scene-chloroplast.js — Sahne 3: Kloroplast (ders kitabı Görsel 1.7 düzeni)
// Solda granum (ışığın kullanıldığı tepkimeler), sağda Calvin döngüsü (ışığın
// kullanılmadığı tepkimeler); aralarında ATP, NADPH (Calvin'e) ve ADP + Pᵢ, NADP⁺
// (granuma) kayar. Varsayılan odak ışık evresidir; Calvin'e dokununca o bölge aydınlanır,
// granum soluklaşır. Granuma (odaktayken) dokununca ışık tepkimelerinin ayrıntısına geçilir.

const KP_CENTER = { x: 510, y: 380 };
const KP_GRANUM = { x: 290, top: 285, discs: 8, gap: 18, rx: 56, ry: 13 };
const KP_CALVIN = { x: 700, y: 345, r: 105 };
const KP_LANES = {
    atp: 'M352,282 Q470,200 588,270',     // granum → Calvin
    nadph: 'M360,318 Q470,262 582,312',   // granum → Calvin
    nadp: 'M582,362 Q470,405 360,365',    // Calvin → granum
    adp: 'M588,410 Q470,470 352,405'      // Calvin → granum
};
const KP_WATER_PATH = [{ x: 290, y: 84 }, { x: 290, y: 300 }];
const KP_O2_PATH = [{ x: 290, y: 432 }, { x: 290, y: 650 }];
const KP_CO2_PATH = [{ x: 640, y: 84 }, { x: 640, y: 236 }];
const KP_GLUCOSE_PATH = [{ x: 660, y: 452 }, { x: 660, y: 640 }];
const KP_LIGHT_ARROWS = [0, 1, 2].map(i => ({ x1: 80, y1: 175 + i * 45, x2: 226, y2: 282 + i * 36 }));

const kp = {
    svg: null,
    focus: 'light',
    lanes: {},
    lightTimer: 0.6,      // ilk döngü hemen başlasın
    calvinTimer: 0,
    delivered: { atp: 0, nadph: 0 },
    co2Count: 0,
    cycleArrows: null,
    cycleSpin: 0,
    cycleAngle: 0
};

function kpEl(tag, attrs, parent) {
    return el(tag, attrs, parent || kp.svg);
}

function kpArrow(parent, d, className) {
    return kpEl('path', { class: `kp-arrow ${className}`, d, 'marker-end': `url(#kp-head-${className})` }, parent);
}

// ---------- Çizim ----------

function drawChloroplastScene() {
    const svg = kp.svg;
    const defs = kpEl('defs');
    for (const [name, color] of [['light', '#f4a62a'], ['water', '#1f7fc4'], ['olive', '#6b7f2a'], ['teal', '#2a8a86'], ['cycle', '#1f7fc4']]) {
        const marker = kpEl('marker', {
            id: `kp-head-${name}`, viewBox: '0 0 10 10', refX: 6, refY: 5,
            markerWidth: name === 'cycle' ? 2.2 : 4.5, markerHeight: name === 'cycle' ? 2.2 : 4.5, orient: 'auto-start-reverse'
        }, defs);
        kpEl('path', { d: 'M0,0 L10,5 L0,10 Z', fill: color }, marker);
    }
    const granumGradient = kpEl('linearGradient', { id: 'kp-disc', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    kpEl('stop', { offset: 0, 'stop-color': '#3f9136' }, granumGradient);
    kpEl('stop', { offset: 0.45, 'stop-color': '#7cc957' }, granumGradient);
    kpEl('stop', { offset: 1, 'stop-color': '#2f7a2c' }, granumGradient);
    const calvinGlow = kpEl('radialGradient', { id: 'kp-focus-glow' }, defs);
    kpEl('stop', { offset: 0, 'stop-color': '#fff7c2', 'stop-opacity': 0.95 }, calvinGlow);
    kpEl('stop', { offset: 1, 'stop-color': '#fff7c2', 'stop-opacity': 0 }, calvinGlow);

    kpEl('rect', { class: 'kp-page', x: -2000, y: -2000, width: 5000, height: 5000 });

    // Kloroplast: kalın, açık mavi çift zar
    const dome = 'M95,560 C60,400 180,165 510,150 C840,140 975,360 930,560 C905,630 125,630 95,560 Z';
    kpEl('path', { class: 'kp-envelope', d: dome });
    kpEl('path', { class: 'kp-stroma', d: dome, transform: 'translate(510 390) scale(0.93) translate(-510 -390)' });
    kpEl('text', { class: 'kp-label', x: 600, y: 222, 'text-anchor': 'end' }).textContent = 'Stroma';
    kpEl('line', { class: 'kp-leader', x1: 70, y1: 640, x2: 70, y2: 560 });
    kpEl('line', { class: 'kp-leader', x1: 70, y1: 560, x2: 108, y2: 560 });
    kpEl('text', { class: 'kp-label', x: 60, y: 662 }).textContent = 'Kloroplast';

    // Odak parıltısı (odaktaki bölgenin arkasında)
    kp.glow = kpEl('ellipse', { class: 'kp-glow', cx: KP_GRANUM.x, cy: 355, rx: 150, ry: 150 });

    // --- Işık evresi bölgesi: granum, ışık, su, O₂ ---
    const light = kpEl('g', { class: 'kp-region', id: 'kp-light-region' });
    kp.lightRegion = light;
    // Işık oklarının çıktığı parlayan güneş (ışık şiddetiyle söner)
    const sunGrad = kpEl('radialGradient', { id: 'kp-sun-core' }, defs);
    kpEl('stop', { offset: 0, 'stop-color': '#fff3a0' }, sunGrad);
    kpEl('stop', { offset: 1, 'stop-color': '#f4a62a' }, sunGrad);
    const haloGrad = kpEl('radialGradient', { id: 'kp-sun-halo' }, defs);
    kpEl('stop', { offset: 0, 'stop-color': '#ffe27a', 'stop-opacity': 0.85 }, haloGrad);
    kpEl('stop', { offset: 0.55, 'stop-color': '#ffd54a', 'stop-opacity': 0.35 }, haloGrad);
    kpEl('stop', { offset: 1, 'stop-color': '#ffd54a', 'stop-opacity': 0 }, haloGrad);
    kp.sun = kpEl('g', { transform: 'translate(12 220)' }, light);
    const halo = kpEl('circle', { r: 70, fill: 'url(#kp-sun-halo)' }, kp.sun);
    kpEl('animate', { attributeName: 'r', values: '62;80;62', dur: '2.4s', repeatCount: 'indefinite' }, halo);
    const rays = kpEl('g', {}, kp.sun);
    for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        kpEl('line', { x1: Math.cos(a) * 34, y1: Math.sin(a) * 34, x2: Math.cos(a) * (i % 2 ? 44 : 52), y2: Math.sin(a) * (i % 2 ? 44 : 52),
            stroke: '#f4b400', 'stroke-width': 5, 'stroke-linecap': 'round' }, rays);
    }
    kpEl('animateTransform', { attributeName: 'transform', type: 'rotate', from: '0', to: '360', dur: '24s', repeatCount: 'indefinite' }, rays);
    kpEl('circle', { r: 30, fill: 'url(#kp-sun-core)', stroke: '#f4a62a', 'stroke-width': 3 }, kp.sun);
    kp.lightArrows = KP_LIGHT_ARROWS.map(a =>
        kpArrow(light, `M${a.x1},${a.y1} L${a.x2},${a.y2}`, 'light'));
    kpEl('text', { class: 'kp-label', x: 12, y: 304, 'text-anchor': 'middle' }, light).textContent = 'Işık';
    kpArrow(light, 'M290,62 L290,268', 'water');
    kpEl('text', { class: 'kp-formula', x: 290, y: 50 }, light).textContent = 'H₂O';
    kpArrow(light, 'M290,436 L290,640', 'water');
    kpEl('text', { class: 'kp-formula', x: 290, y: 670 }, light).textContent = 'O₂';

    const granum = kpEl('g', { class: 'kp-granum' }, light);
    for (let k = KP_GRANUM.discs - 1; k >= 0; k--) {
        const y = KP_GRANUM.top + k * KP_GRANUM.gap;
        kpEl('ellipse', { class: 'kp-disc-bottom', cx: KP_GRANUM.x, cy: y + 12, rx: KP_GRANUM.rx, ry: KP_GRANUM.ry }, granum);
        kpEl('rect', { fill: 'url(#kp-disc)', x: KP_GRANUM.x - KP_GRANUM.rx, y, width: KP_GRANUM.rx * 2, height: 12 }, granum);
        kpEl('ellipse', { class: 'kp-disc-top', cx: KP_GRANUM.x, cy: y, rx: KP_GRANUM.rx, ry: KP_GRANUM.ry }, granum);
    }
    ['Işığın', 'kullanıldığı', 'tepkimeler', '(granumda)'].forEach((line, i) => {
        kpEl('text', { class: 'kp-granum-text', x: KP_GRANUM.x, y: 332 + i * 21 }, granum).textContent = line;
    });
    kp.granumFlash = kpEl('ellipse', { class: 'kp-granum-flash', cx: KP_GRANUM.x, cy: 350, rx: 70, ry: 85, opacity: 0 }, light);
    kpEl('path', { class: 'kp-bracket', d: 'M228,282 L220,282 L220,428 L228,428' }, light);
    kpEl('text', { class: 'kp-label', x: 212, y: 376, 'text-anchor': 'end' }, light).textContent = 'Granum';
    kp.lightHint = kpEl('text', { class: 'kp-hint', x: 175, y: 478 }, light);
    kp.lightParticles = kpEl('g', {}, light);

    // --- Calvin bölgesi: döngü okları, CO₂, glikoz ---
    const calvin = kpEl('g', { class: 'kp-region', id: 'kp-calvin-region' });
    kp.calvinRegion = calvin;
    kpArrow(calvin, 'M640,62 L640,226', 'olive');
    kpEl('text', { class: 'kp-formula', x: 640, y: 50 }, calvin).textContent = 'CO₂';
    kpArrow(calvin, 'M660,452 L660,640', 'olive');
    kpEl('text', { class: 'kp-formula', x: 660, y: 670 }, calvin).textContent = 'C₆H₁₂O₆';
    kpEl('circle', { class: 'kp-calvin-hit', cx: KP_CALVIN.x, cy: KP_CALVIN.y, r: KP_CALVIN.r + 20 }, calvin);
    const { x, y, r } = KP_CALVIN;
    const point = deg => `${(x + r * Math.cos(deg * Math.PI / 180)).toFixed(1)},${(y + r * Math.sin(deg * Math.PI / 180)).toFixed(1)}`;
    kp.cycleArrows = kpEl('g', {}, calvin);
    kpArrow(kp.cycleArrows, `M${point(205)} A${r},${r} 0 0,1 ${point(352)}`, 'cycle');
    kpArrow(kp.cycleArrows, `M${point(25)} A${r},${r} 0 0,1 ${point(172)}`, 'cycle');
    ['Işığın', 'kullanılmadığı', 'tepkimeler'].forEach((line, i) => {
        kpEl('text', { class: 'kp-calvin-text', x, y: y - 30 + i * 22 }, calvin).textContent = line;
    });
    kpEl('text', { class: 'kp-calvin-text kp-where', x, y: y + 44 }, calvin).textContent = '(stromada)';
    kp.calvinHint = kpEl('text', { class: 'kp-hint', x: 830, y: 478 }, calvin);
    kp.calvinParticles = kpEl('g', {}, calvin);

    // --- Aradaki taşıyıcı okları (her molekülün kendi şeridi) ---
    const lanes = kpEl('g', { id: 'kp-lanes' });
    kp.lanePaths = {};
    for (const [key, d] of Object.entries(KP_LANES)) {
        kp.lanePaths[key] = kpArrow(lanes, d, key === 'atp' || key === 'nadph' ? 'olive' : 'teal');
    }
    kp.laneParticles = kpEl('g', {});
    kp.status = kpEl('text', { class: 'kp-status', x: 465, y: 30 });

    kp.lightMover = new MoleculeMover(kp.lightParticles);
    kp.calvinMover = new MoleculeMover(kp.calvinParticles);
    kp.laneMover = new MoleculeMover(kp.laneParticles);

    light.addEventListener('click', event => {
        if (kp.focus !== 'light') setChloroplastFocus('light');
        else diveFromChloroplast('light', { x: event.clientX, y: event.clientY });
    });
    calvin.addEventListener('click', event => {
        if (kp.focus !== 'calvin') setChloroplastFocus('calvin');
        else diveFromChloroplast('calvin', { x: event.clientX, y: event.clientY });
    });
    setChloroplastFocus('light');
}

// Granuma / Calvin'e dalış. Dokununca dokunulan nokta; konum çubuğundan gelince (origin
// yok) granumun ya da döngünün ortası kullanılır, ekranın ortası (ikisinin arası) değil.
function chloroplastDiveOptions(scene, origin) {
    const isLight = scene === 'light';
    if (!origin) {
        setChloroplastFocus(isLight ? 'light' : 'calvin');
        origin = sceneToScreen(kp.svg, isLight ? { x: KP_GRANUM.x, y: 350 } : KP_CALVIN);
    }
    return { origin, target: isLight ? { x: 377, y: 455 } : CV_CIRCLE };
}

function diveFromChloroplast(scene, origin) {
    selectScene(scene, chloroplastDiveOptions(scene, origin));
}

function setChloroplastFocus(focus) {
    kp.focus = focus;
    kp.lightRegion.classList.toggle('dim', focus !== 'light');
    kp.calvinRegion.classList.toggle('dim', focus !== 'calvin');
    kp.glow.setAttribute('cx', focus === 'light' ? KP_GRANUM.x : KP_CALVIN.x);
    kp.glow.setAttribute('cy', focus === 'light' ? 355 : KP_CALVIN.y);
    kp.lightHint.textContent = focus === 'light' ? 'Granuma dokun → ayrıntı 🔍' : 'Granuma dokun → odaklan';
    kp.calvinHint.textContent = focus === 'calvin' ? 'Döngüye dokun → ayrıntı 🔍' : 'Döngüye dokun → odaklan';
}

// ---------- Işık evresi döngüsü ----------
// Işık → su granuma iner → granumda enerji parlaması → NADP⁺ → NADPH ve ADP + Pᵢ → ATP
// → ikisi Calvin tarafına kayar; O₂ alttan çıkar

function startGranumCycle() {
    const mover = kp.lightMover;
    // 1) Işık: her ışık okunda bir ışık parçacığı
    KP_LIGHT_ARROWS.forEach((a, i) => {
        mover.move('energy', [{ x: a.x1, y: a.y1 }, { x: a.x2, y: a.y2 }], 650, { delay: i * 90 });
    });
    // 2) İki su molekülü granuma iner
    let watersIn = 0;
    for (let i = 0; i < 2; i++) {
        mover.move('water', KP_WATER_PATH, 1100, {
            delay: 350 + i * 300,
            onDone: () => {
                watersIn += 1;
                if (watersIn === 2) onWaterInGranum();
            }
        });
    }
}

function onWaterInGranum() {
    // 3) Granumda enerji parlaması; 2 H₂O'dan 1 O₂ alttan çıkar
    kp.lightMover.pulse(kp.granumFlash, 900);
    kp.lightMover.flash(KP_GRANUM.x, 350, 60);
    kp.lightMover.move('o2', KP_O2_PATH, 1700, { fadeOut: 500 });
    // 4) NADP⁺ → NADPH, 5) ADP + Pᵢ → ATP; ikisi de Calvin'e kayar
    makeAtGranum('nadp', 'nadph', 'nadph', { x: 372, y: 340 }, 0);
    kp.laneMover.later(550, () => makeATP());
}

// Soluk taşıyıcı granumun yanında koyulaşıp enerji yüklü hâle geçer ve şeridine çıkar
function makeAtGranum(fromKind, toKind, lane, at, delay) {
    const mover = kp.laneMover;
    const pale = mover.move(fromKind, [{ x: at.x + 20, y: at.y + 10 }, at], 500, { keep: true, delay });
    mover.later(delay + 650, () => {
        mover.remove(pale);
        mover.flash(at.x, at.y, 26);
        mover.move(toKind, kp.lanePaths[lane], 2200, {
            lane, onDone: () => deliverToCalvin(toKind)
        });
    });
}

function makeATP() {
    const mover = kp.laneMover;
    // ADP ve Pᵢ granumun yanında birbirine yaklaşıp birleşir → ATP
    const adp = mover.move('adp', [{ x: 380, y: 410 }, { x: 378, y: 392 }], 500, { keep: true });
    const pi = mover.move('pi', [{ x: 432, y: 412 }, { x: 400, y: 384 }], 500, { keep: true });
    mover.later(620, () => {
        mover.remove(adp);
        mover.remove(pi);
        mover.flash(372, 300, 30);
        mover.move('atp', kp.lanePaths.atp, 2200, { lane: 'atp', onDone: () => deliverToCalvin('atp') });
    });
}

function deliverToCalvin(kind) {
    kp.delivered[kind] += 1;
}

// ---------- Calvin evresi ----------
// Gelen ATP ve NADPH harcanır: ATP → ADP + Pᵢ, NADPH → NADP⁺ granuma döner; CO₂ girer,
// 6 CO₂'de bir C₆H₁₂O₆ çıkar

function runCalvinStep() {
    kp.delivered.atp -= 1;
    kp.delivered.nadph -= 1;
    kp.calvinMover.move('co2', KP_CO2_PATH, 1200, {
        onDone: () => {
            kp.co2Count += 1;
            kp.cycleSpin = 900;     // döngü okları bir süre döner
            if (kp.co2Count % 6 === 0) kp.calvinMover.move('glucose', KP_GLUCOSE_PATH, 1800, { fadeOut: 500 });
        }
    });
    kp.laneMover.move('nadp', kp.lanePaths.nadp, 2200, { lane: 'nadp', delay: 600 });
    // ADP önde, Pᵢ arkasında aynı oktan döner ("ADP + Pᵢ"); aralık üst üste binmesinler diye
    kp.laneMover.move('adp', kp.lanePaths.adp, 2200, { lane: 'adp', delay: 900 });
    kp.laneMover.move('pi', kp.lanePaths.adp, 2200, { delay: 1300 });
}

// ---------- Güncelleme ----------

function updateChloroplastScene(deltaTime) {
    const dt = deltaTime / 1000;
    const activity = state.lightReactionRate / MAX_LIGHT_PRODUCTION;
    const light = state.sunIntensity;

    // Işık döngüsü: hız ışık tepkimelerine bağlı; şeritler boşalmadan yenisi başlamaz
    if (activity > 0.02) kp.lightTimer += dt * (0.12 + 0.2 * activity);
    if (kp.lightTimer >= 1 && kp.laneMover.laneFree('atp') && kp.laneMover.laneFree('nadph')) {
        kp.lightTimer = 0;
        startGranumCycle();
    }

    // Calvin adımı: gelmiş ATP ve NADPH varsa ve geri dönüş şeritleri boşsa
    if (state.calvinRate > 0.01) kp.calvinTimer += dt * (0.2 + 0.3 * state.calvinRate / CALVIN_MAX);
    if (kp.calvinTimer >= 1 && kp.delivered.atp > 0 && kp.delivered.nadph > 0 &&
        kp.laneMover.laneFree('nadp') && kp.laneMover.laneFree('adp')) {
        kp.calvinTimer = 0;
        runCalvinStep();
    }

    kp.lightMover.update(deltaTime);
    kp.calvinMover.update(deltaTime);
    kp.laneMover.update(deltaTime);

    // CO₂ girince döngü okları saat yönünde biraz döner
    if (kp.cycleSpin > 0) {
        kp.cycleSpin -= deltaTime;
        kp.cycleAngle = (kp.cycleAngle + deltaTime * 0.07) % 360;
        kp.cycleArrows.setAttribute('transform', `rotate(${kp.cycleAngle.toFixed(1)} ${KP_CALVIN.x} ${KP_CALVIN.y})`);
    }

    // Işık okları ve güneş ışık şiddetiyle parlar
    kp.sun.style.opacity = light > 0.01 ? (0.4 + 0.6 * light).toFixed(2) : '0.15';
    const lightColor = state.lightColor === 'white' ? '' : lightColorInfo().beam;
    for (const arrow of kp.lightArrows) {
        arrow.style.opacity = light > 0.01 ? (0.35 + 0.65 * light).toFixed(2) : '0.12';
        arrow.style.stroke = lightColor;
    }

    let status = '';
    if (light <= 0.01) status = state.ATP < 0.5 ? 'Işık yok: ATP ve NADPH tükendi, Calvin durdu' : 'Işık yok: ATP ve NADPH üretilmiyor';
    else if (state.co2Uptake < 0.15) status = 'Stoma kapalı: CO₂ girmiyor, Calvin yavaşladı';
    kp.status.textContent = status;
}

function initChloroplastScene() {
    kp.svg = document.getElementById('scene-chloroplast');
    drawChloroplastScene();
}

function resetChloroplastScene() {
    kp.lightMover.clear();
    kp.calvinMover.clear();
    kp.laneMover.clear();
    kp.delivered = { atp: 0, nadph: 0 };
    kp.lightTimer = 0.6;
    kp.calvinTimer = 0;
    kp.co2Count = 0;
    setChloroplastFocus('light');
}
