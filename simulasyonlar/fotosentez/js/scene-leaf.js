// scene-leaf.js — Sahne 2: Yaprak kesiti ve stomalar
// Ders kitabındaki yaprak enine kesiti: kütikula, üst epidermis, palizat ve sünger
// parankiması, iletim demeti, alt epidermis, stomalar. Stoma açıklığı, CO₂, ışık ve su
// akışı ortak state'ten okunur; bu yüzden dış sahnedeki yağmur / inek / saat burayı da etkiler.

const LEAF_LEFT = 30;
const LEAF_RIGHT = 770;
const LEAF_TOP = 100;            // kütikulanın üstü
const PALISADE_TOP = 154;
const PALISADE_BOTTOM = 290;
const LOWER_EPI_TOP = 500;
const LEAF_BOTTOM = 540;
const STOMATA_X = [200, 600];
const VEIN = { x: 400, y: 392, rx: 64, ry: 54 };
const CHAMBER_Y = 462;           // stomanın üstündeki hava boşluğu
const MAX_LEAF_PARTICLES = 44;
const GATE_OPEN = 0.3;           // bu açıklığın altında CO₂, O₂, su buharı geçemez
const GATE_SEEP = 0.05;          // gece solunum CO₂'si bu kadarlık aralıktan bile sızar

// Etiketler ve bilgi kartları (sağ sütun)
const LEAF_PARTS = [
    {
        name: 'Kütikula', y: 104, anchor: { x: 770, y: 104 },
        info: ['Epidermisin üstündeki mumsu, su geçirmez tabaka.', 'Yapraktan su kaybını azaltır.']
    },
    {
        name: 'Üst epidermis', y: 134, anchor: { x: 770, y: 128 },
        info: ['Tek sıra, saydam hücreler; kloroplast yoktur.', 'Işığı içeri geçirir, yaprağı korur.']
    },
    {
        name: 'Palizat parankiması', y: 222, anchor: { x: 770, y: 222 },
        info: ['Sık dizilmiş, uzun hücreler. Kloroplastların çoğu buradadır;',
            'fotosentezin büyük kısmı bu hücrelerde gerçekleşir.']
    },
    {
        name: 'Sünger parankiması', y: 330, anchor: { x: 745, y: 330 },
        info: ['Aralarında hava boşlukları olan gevşek hücreler; kloroplast içerir.',
            'Boşluklar CO₂, O₂ ve su buharının hücrelere ulaşmasını kolaylaştırır.']
    },
    {
        name: 'İletim demeti', y: 392, anchor: { x: 466, y: 392 },
        info: ['Ksilem (üstte, kalın çeperli): kökten su ve mineralleri getirir.',
            'Floem (altta): fotosentezle üretilen şekeri (sükroz) bitkiye dağıtır.']
    },
    {
        name: 'Hava boşluğu', y: 452, anchor: { x: 640, y: 462 },
        info: ['Stomanın hemen üstündeki geniş boşluk.', 'Gazlar buradan hücrelere yayılır ya da dışarı çıkar.']
    },
    {
        name: 'Alt epidermis', y: 516, anchor: { x: 770, y: 520 },
        info: ['Yaprağın alt yüzeyi. Stomaların çoğu buradadır;',
            'böylece stomalar daha az ısınır, yaprak daha az su kaybeder.']
    },
    {
        name: 'Stoma', y: 566, anchor: { x: 626, y: 532 },
        info: ['İki bekçi hücresi su alıp şişince aradaki açıklık büyür (stoma açılır);',
            'su kaybedince kapanır. Açıkken CO₂ girer, O₂ ve su buharı çıkar.']
    }
];

const leafScene = {
    svg: null,
    cells: [],          // CO₂, O₂ ve su için hedef/başlangıç hücre merkezleri
    xylem: [],
    stomata: [],
    particles: [],
    timers: { co2: 0, o2: 0, vapor: 0, water: 0, respiration: 0 },
    beams: [],
    time: 0
};

function leafEl(tag, attrs, parent) {
    return el(tag, attrs, parent || leafScene.svg);
}

const pick = list => list[Math.floor(Math.random() * list.length)];
const jitter = amount => (Math.random() - 0.5) * 2 * amount;

// ---------- Çizim ----------

function drawLeafSection() {
    const svg = document.getElementById('scene-leaf');
    leafScene.svg = svg;
    const random = seededRandom(97);

    const background = leafEl('g', { id: 'leaf-background' });
    leafEl('rect', { x: -2000, y: -2000, width: 5000, height: 5000, class: 'leaf-page' }, background);
    leafScene.airTop = leafEl('rect', { x: -2000, y: -2000, width: 5000, height: 2000 + LEAF_TOP, class: 'leaf-air' }, background);
    leafScene.airBottom = leafEl('rect', { x: -2000, y: LEAF_BOTTOM, width: 5000, height: 2500, class: 'leaf-air-bottom' }, background);
    leafEl('rect', { x: LEAF_LEFT, y: LEAF_TOP, width: LEAF_RIGHT - LEAF_LEFT, height: LEAF_BOTTOM - LEAF_TOP, class: 'leaf-interior' }, background);

    // Işık huzmeleri (üstten palizata)
    const beamLayer = leafEl('g', { id: 'leaf-beams' });
    for (let x = 110; x <= 720; x += 122) {
        leafScene.beams.push(leafEl('line', { class: 'leaf-beam', x1: x + 40, y1: -40, x2: x, y2: PALISADE_BOTTOM - 20 }, beamLayer));
    }
    leafScene.beamLayer = beamLayer;

    const tissue = leafEl('g', { id: 'leaf-tissue' });

    // Kütikula ve üst epidermis
    leafEl('rect', { class: 'cuticle', x: LEAF_LEFT, y: LEAF_TOP, width: LEAF_RIGHT - LEAF_LEFT, height: 9, rx: 4 }, tissue);
    const epiWidth = (LEAF_RIGHT - LEAF_LEFT) / 16;
    for (let i = 0; i < 16; i++) {
        leafEl('rect', { class: 'epidermis-cell', x: LEAF_LEFT + i * epiWidth + 1.5, y: 110, width: epiWidth - 3, height: 38, rx: 7 }, tissue);
    }

    // Palizat parankiması: uzun, sık hücreler, çok kloroplast
    const palisadeWidth = (LEAF_RIGHT - LEAF_LEFT) / 20;
    for (let i = 0; i < 20; i++) {
        const x = LEAF_LEFT + i * palisadeWidth + 2;
        const cell = makeMesophyllCell(tissue, { x: x + palisadeWidth / 2 - 2, y: 222, type: 'palisade' });
        cell.body = leafEl('rect', { class: 'palisade-cell', x, y: PALISADE_TOP, width: palisadeWidth - 4, height: PALISADE_BOTTOM - PALISADE_TOP, rx: 13 }, cell.group);
        for (let k = 0; k < 7; k++) {
            const point = { x: x + (k % 2 ? palisadeWidth - 11 : 7), y: PALISADE_TOP + 14 + k * 18 };
            leafEl('ellipse', { class: 'chloroplast', cx: point.x.toFixed(1), cy: point.y.toFixed(1), rx: 4.8, ry: 3.4 }, cell.group);
            cell.chloroplasts.push(point);
        }
    }

    // Sünger parankiması: gevşek, aralarında hava boşlukları
    const nearVein = (x, y) => ((x - VEIN.x) / (VEIN.rx + 34)) ** 2 + ((y - VEIN.y) / (VEIN.ry + 30)) ** 2 < 1;
    const inChamber = (x, y) => STOMATA_X.some(sx => ((x - sx) / 70) ** 2 + ((y - CHAMBER_Y) / 46) ** 2 < 1);
    for (let row = 0; row < 4; row++) {
        const y = 322 + row * 50;
        for (let x = 62 + (row % 2) * 32; x < LEAF_RIGHT - 30; x += 64) {
            const cx = x + (random() - 0.5) * 14;
            const cy = y + (random() - 0.5) * 10;
            const rx = 24 + random() * 6;
            const ry = 17 + random() * 5;
            if (nearVein(cx, cy) || inChamber(cx, cy) || cy + ry > LOWER_EPI_TOP - 4) continue;
            const cell = makeMesophyllCell(tissue, { x: cx, y: cy, type: 'spongy' });
            cell.body = leafEl('ellipse', { class: 'spongy-cell', cx: cx.toFixed(1), cy: cy.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1) }, cell.group);
            for (let k = 0; k < 4; k++) {
                const angle = k * Math.PI / 2 + 0.6;
                const point = { x: cx + Math.cos(angle) * (rx - 7), y: cy + Math.sin(angle) * (ry - 6) };
                leafEl('ellipse', { class: 'chloroplast', cx: point.x.toFixed(1), cy: point.y.toFixed(1), rx: 4.4, ry: 3 }, cell.group);
                cell.chloroplasts.push(point);
            }
        }
    }

    // İletim demeti: demet kını, ksilem (üst, kalın çeperli), floem (alt)
    for (let i = 0; i < 16; i++) {
        const angle = i * Math.PI * 2 / 16;
        leafEl('circle', { class: 'sheath-cell', cx: (VEIN.x + Math.cos(angle) * VEIN.rx).toFixed(1), cy: (VEIN.y + Math.sin(angle) * VEIN.ry).toFixed(1), r: 12 }, tissue);
    }
    for (const [x, y] of [[372, 378], [393, 368], [414, 368], [434, 378], [403, 390]]) {
        leafEl('circle', { class: 'xylem-cell', cx: x, cy: y, r: 11 }, tissue);
        leafScene.xylem.push({ x, y });
    }
    for (const [x, y] of [[380, 414], [394, 420], [408, 420], [422, 414], [387, 404], [415, 404]]) {
        leafEl('circle', { class: 'phloem-cell', cx: x, cy: y, r: 6.5 }, tissue);
    }

    // Alt epidermis (stomaların yerinde boşluk)
    for (let i = 0; i < 16; i++) {
        const x = LEAF_LEFT + i * epiWidth + 1.5;
        const center = x + epiWidth / 2;
        if (STOMATA_X.some(sx => Math.abs(center - sx) < epiWidth * 0.8)) continue;
        leafEl('rect', { class: 'epidermis-cell', x, y: LOWER_EPI_TOP + 2, width: epiWidth - 3, height: 36, rx: 7 }, tissue);
    }

    // Stomalar: iki bekçi hücresi (kloroplastlı)
    for (const sx of STOMATA_X) {
        const group = leafEl('g', { class: 'stoma' }, tissue);
        const guards = [-1, 1].map(side => {
            const guard = leafEl('g', {}, group);
            leafEl('ellipse', { class: 'guard-cell-section', cx: 0, cy: 0, rx: 15, ry: 19 }, guard);
            leafEl('ellipse', { class: 'chloroplast', cx: side * 4, cy: -6, rx: 3.6, ry: 2.6 }, guard);
            leafEl('ellipse', { class: 'chloroplast', cx: side * 4, cy: 7, rx: 3.6, ry: 2.6 }, guard);
            return { guard, side };
        });
        leafScene.stomata.push({ x: sx, guards });
    }
    leafScene.stomaText = leafEl('text', { class: 'leaf-status', x: STOMATA_X[0], y: 580 }, tissue);

    // Kesik kenarlar
    for (const x of [LEAF_LEFT, LEAF_RIGHT]) {
        let d = `M${x},${LEAF_TOP}`;
        for (let y = LEAF_TOP + 20; y <= LEAF_BOTTOM; y += 20) d += ` L${x + (y / 20 % 2 ? 4 : -4)},${y}`;
        leafEl('path', { class: 'cut-edge', d }, tissue);
    }

    leafEl('g', { id: 'leaf-particles' });

    // Ortam etiketleri
    leafScene.lightLabel = leafEl('text', { class: 'leaf-env-label', x: 40, y: 40 });
    leafScene.lightLabel.textContent = 'Güneş ışığı ↓';
    const outside = leafEl('text', { class: 'leaf-env-label', x: 40, y: 690 });
    outside.textContent = 'Dış ortam (hava)';
    const title = leafEl('text', { class: 'leaf-title', x: 990, y: 40 });
    title.textContent = 'Yaprak enine kesiti';
    leafEl('text', { class: 'leaf-hint', x: 990, y: 66 }).textContent = 'Bir hücreye dokun → kloroplast 🔍';

    drawLeafLabels();
}

function drawLeafLabels() {
    const layer = leafEl('g', { id: 'leaf-labels' });
    const card = leafEl('g', { id: 'leaf-info', class: 'info-card', hidden: '' });
    leafEl('rect', { x: 40, y: 592, width: 720, height: 96, rx: 12 }, card);
    const cardTitle = leafEl('text', { class: 'leaf-info-title', x: 60, y: 620 }, card);
    const cardLines = [0, 1].map(i => leafEl('text', { class: 'leaf-info-text', x: 60, y: 648 + i * 26 }, card));
    leafEl('text', { class: 'info-card-close', x: 738, y: 614 }, card).textContent = '✕';
    card.addEventListener('click', () => card.setAttribute('hidden', ''));

    for (const part of LEAF_PARTS) {
        const group = leafEl('g', { class: 'leaf-label info-trigger', role: 'button', tabindex: 0 }, layer);
        leafEl('line', { class: 'leaf-leader', x1: part.anchor.x, y1: part.anchor.y, x2: 786, y2: part.y - 6 }, group);
        leafEl('circle', { class: 'leaf-leader-dot', cx: part.anchor.x, cy: part.anchor.y, r: 3.5 }, group);
        leafEl('text', { class: 'leaf-label-text', x: 792, y: part.y }, group).textContent = part.name;
        const open = () => {
            cardTitle.textContent = part.name;
            cardLines.forEach((line, i) => { line.textContent = part.info[i] || ''; });
            card.removeAttribute('hidden');
        };
        group.addEventListener('click', open);
        group.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    }
}

// Mezofil hücresi: dokununca içindeki bir kloroplasta odaklanılıp yakınlaşılır
function makeMesophyllCell(parent, info) {
    const cell = { ...info, chloroplasts: [], group: leafEl('g', { class: 'meso-cell' }, parent) };
    cell.group.addEventListener('click', event => focusOnChloroplast(cell, event));
    leafScene.cells.push(cell);
    return cell;
}

// Konum çubuğundan gelince: ortadaki palizat hücresinin ortasına dokunulmuş gibi
function middlePalisadeCell() {
    const cells = leafScene.cells.filter(cell => cell.type === 'palisade');
    return cells.reduce((best, c) => Math.abs(c.x - 500) < Math.abs(best.x - 500) ? c : best);
}

function nearestChloroplast(cell, local) {
    return cell.chloroplasts.reduce((best, c) =>
        Math.hypot(c.x - local.x, c.y - local.y) < Math.hypot(best.x - local.x, best.y - local.y) ? c : best);
}

function diveIntoMesophyll() {
    const cell = middlePalisadeCell();
    const screen = sceneToScreen(leafScene.svg, { x: cell.x, y: cell.y });
    focusOnChloroplast(cell, { clientX: screen.x, clientY: screen.y });
}

// Çok adımlı yolculukta (vurgu canlandırması olmadan) aynı kloroplasta dalış
function mesophyllDiveOptions() {
    const cell = middlePalisadeCell();
    return { origin: sceneToScreen(leafScene.svg, nearestChloroplast(cell, cell)), target: KP_CENTER };
}

// 1) hücre vurgulanır, 2) dokunulan yere en yakın kloroplasta odak halkası daralır,
// 3) o kloroplasta doğru kesintisiz yakınlaşılır
function focusOnChloroplast(cell, event) {
    if (leafScene.focusing || sceneTransitioning) return;
    leafScene.focusing = true;
    const svg = leafScene.svg;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(svg.getScreenCTM().inverse());
    const target = nearestChloroplast(cell, local);

    cell.body.classList.add('focused');
    const ring = leafEl('circle', { class: 'focus-ring', cx: target.x, cy: target.y, r: 9 });
    ring.animate([{ transform: 'scale(6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 700, easing: 'ease-out', fill: 'forwards' });

    const screen = sceneToScreen(svg, target);
    setTimeout(() => {
        selectScene('chloroplast', { origin: screen, target: KP_CENTER });
        setTimeout(() => {
            ring.remove();
            cell.body.classList.remove('focused');
            leafScene.focusing = false;
        }, 1000);
    }, 850);
}

// ---------- Moleküller ----------

function createLeafMolecule(kind) {
    const layer = document.getElementById('leaf-particles');
    if (kind === 'water') {
        const drop = leafEl('g', { class: 'leaf-water' }, layer);
        leafEl('circle', { class: 'leaf-water-body', r: 6 }, drop);
        leafEl('circle', { class: 'droplet-shine', cx: -2, cy: -2, r: 1.8 }, drop);
        return drop;
    }
    const node = leafEl('g', { class: `leaf-molecule ${kind}` }, layer);
    leafEl('circle', { class: 'leaf-molecule-body', r: kind === 'o2' ? 12 : 14 }, node);
    leafEl('text', { class: 'leaf-molecule-text', y: 0.5 }, node).textContent =
        { co2: 'CO₂', o2: 'O₂', vapor: 'H₂O', respired: 'CO₂' }[kind];
    return node;
}

// points: izlenecek noktalar · gate: stoma açıklığının denetlendiği nokta sırası
// end: 'absorb' (hücreye girer, küçülür) ya da 'leave' (dışarı çıkıp söner)
function spawnLeafParticle(kind, points, options) {
    if (leafScene.particles.length >= MAX_LEAF_PARTICLES) return;
    const node = createLeafMolecule(kind);
    leafScene.particles.push({
        kind, node, points,
        index: 0,
        x: points[0].x, y: points[0].y,
        speed: options.speed || 70,
        gate: options.gate ?? -1,
        ignoreGate: !!options.ignoreGate,
        end: options.end,
        age: 0,
        state: 'move',
        stateAge: 0,
        seed: Math.random() * 6.3
    });
}

function nearestCells(x, range, type) {
    const list = leafScene.cells.filter(cell => Math.abs(cell.x - x) < range && (!type || cell.type === type));
    return list.length ? list : leafScene.cells;
}

function spawnCO2In() {
    const sx = pick(STOMATA_X);
    const target = pick(nearestCells(sx, 230));
    spawnLeafParticle('co2', [
        { x: sx + jitter(170), y: 705 },
        { x: sx + jitter(18), y: 566 },
        { x: sx, y: 520 },
        { x: sx + jitter(40), y: CHAMBER_Y },
        { x: target.x + jitter(8), y: target.y + jitter(8) }
    ], { gate: 2, end: 'absorb', speed: 75 });
}

function spawnOutgoing(kind, fromType, ignoreGate) {
    const sx = pick(STOMATA_X);
    const source = pick(nearestCells(sx, 210, fromType));
    spawnLeafParticle(kind, [
        { x: source.x + jitter(8), y: source.y + jitter(8) },
        { x: sx + jitter(36), y: CHAMBER_Y },
        { x: sx, y: 520 },
        { x: sx + jitter(20), y: 566 },
        { x: sx + jitter(150), y: 705 }
    ], { gate: 2, end: 'leave', ignoreGate, speed: kind === 'respired' ? 45 : 70 });
}

function spawnXylemWater() {
    const start = pick(leafScene.xylem);
    const target = pick(leafScene.cells.filter(cell => Math.hypot(cell.x - VEIN.x, cell.y - VEIN.y) < 190));
    spawnLeafParticle('water', [
        { x: start.x, y: start.y },
        { x: (start.x + target.x) / 2 + jitter(10), y: (start.y + target.y) / 2 + jitter(10) },
        { x: target.x, y: target.y }
    ], { end: 'absorb', speed: 60 });
}

function updateLeafParticles(deltaTime) {
    const dt = deltaTime / 1000;
    const particles = leafScene.particles;
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += deltaTime;
        p.stateAge += deltaTime;
        let opacity = Math.min(1, p.age / 300);
        let scale = 1;

        if (p.state === 'move') {
            const target = p.points[p.index + 1];
            const dx = target.x - p.x;
            const dy = target.y - p.y;
            const distance = Math.hypot(dx, dy);
            const step = p.speed * dt;
            if (distance <= step) {
                p.x = target.x;
                p.y = target.y;
                p.index += 1;
                // Stomaya varınca: kapalıysa geçemez
                const gateLimit = p.ignoreGate ? GATE_SEEP : GATE_OPEN;
                if (p.index === p.gate && state.stomataOpenness < gateLimit) {
                    p.state = 'blocked';
                    p.stateAge = 0;
                    const back = p.points[p.index - 1];
                    p.vx = (back.x - p.x) * 0.6 + jitter(15);
                    p.vy = (back.y - p.y) * 0.6;
                } else if (p.index >= p.points.length - 1) {
                    p.state = p.end;
                    p.stateAge = 0;
                }
            } else {
                const wobble = Math.sin(p.age * 0.005 + p.seed) * 10;
                p.x += (dx / distance) * step - (dy / distance) * wobble * dt;
                p.y += (dy / distance) * step + (dx / distance) * wobble * dt;
            }
        } else if (p.state === 'blocked') {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            opacity = 1 - p.stateAge / 1200;
        } else if (p.state === 'absorb') {
            scale = 1 - p.stateAge / 450;
            opacity = scale;
        } else if (p.state === 'leave') {
            p.y += 15 * dt;
            opacity = 1 - p.stateAge / 600;
        }

        if (opacity <= 0 || scale <= 0) {
            p.node.remove();
            particles.splice(i, 1);
            continue;
        }
        const size = p.kind === 'water' ? 1.1 : 1;
        p.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(scale * size).toFixed(2)})`);
        p.node.setAttribute('opacity', opacity.toFixed(2));
    }
}

// Hızlar (sn başına molekül) ortak state'ten: CO₂ ineğe, O₂ ışığa ve CO₂ alımına,
// su buharı terlemeye (ışık × stoma), ksilem suyu akışa, solunum CO₂'si karanlığa bağlı
function spawnLeafMolecules(deltaTime) {
    const dt = deltaTime / 1000;
    const light = state.sunIntensity;
    const darkness = clamp(1 - light / 0.08, 0, 1);
    const rates = {
        co2: 0.5 * (state.co2Level / 0.04) * (light > 0.05 ? 1 : 0.4),
        o2: 1.2 * light * (0.3 + 0.7 * state.co2Uptake),
        vapor: 1.3 * light * state.stomataOpenness + 0.05,
        water: 2 * state.waterFlow,
        respiration: 0.7 * darkness
    };
    const spawners = {
        co2: spawnCO2In,
        o2: () => spawnOutgoing('o2', 'palisade', false),
        vapor: () => spawnOutgoing('vapor', 'spongy', false),
        water: spawnXylemWater,
        respiration: () => spawnOutgoing('respired', null, true)
    };
    for (const key of Object.keys(rates)) {
        leafScene.timers[key] += rates[key] * dt;
        while (leafScene.timers[key] >= 1) {
            leafScene.timers[key] -= 1;
            spawners[key]();
        }
    }
}

// ---------- Güncelleme ----------

function updateLeafEnvironment() {
    const elevation = sunElevation(state.sunHour);
    const [, mid] = skyColorsNow(elevation);
    leafScene.airTop.style.fill = mid;     // gökyüzünün o saatteki rengi
    const light = state.sunIntensity;
    leafScene.beamLayer.style.display = light > 0.01 ? '' : 'none';
    leafScene.beamLayer.setAttribute('opacity', (0.15 + 0.6 * light).toFixed(2));
    const beamColor = state.lightColor === 'white' ? '' : lightColorInfo().beam;
    for (const beam of leafScene.beams) {
        beam.setAttribute('stroke-dashoffset', (-leafScene.time * 0.05).toFixed(1));
        beam.style.stroke = beamColor;
    }
    leafScene.lightLabel.textContent = light <= 0.01 ? 'Gece: ışık yok'
        : state.lightColor === 'white' ? 'Güneş ışığı ↓' : `${lightColorInfo().name} ışık ↓ (${lightColorInfo().note})`;

    // Bekçi hücreleri: açıklığa göre birbirinden uzaklaşır
    const open = state.stomataOpenness;
    const gap = 1 + 10 * open;
    for (const stoma of leafScene.stomata) {
        for (const { guard, side } of stoma.guards) {
            guard.setAttribute('transform', `translate(${(stoma.x + side * (gap / 2 + 15)).toFixed(1)} 520)`);
        }
    }
    leafScene.stomaText.textContent = open > 0.66 ? 'Stoma açık'
        : open >= GATE_OPEN ? 'Stoma yarı açık'
            : open >= 0.08 ? 'Stoma neredeyse kapalı' : 'Stoma kapalı';
}

function updateLeafScene(deltaTime) {
    leafScene.time += deltaTime;
    spawnLeafMolecules(deltaTime);
    updateLeafParticles(deltaTime);
    updateLeafEnvironment();
}

function initLeafScene() {
    drawLeafSection();
    updateLeafEnvironment();
}

function resetLeafScene() {
    for (const p of leafScene.particles) p.node.remove();
    leafScene.particles.length = 0;
    for (const key of Object.keys(leafScene.timers)) leafScene.timers[key] = 0;
    document.getElementById('leaf-info').setAttribute('hidden', '');
}
