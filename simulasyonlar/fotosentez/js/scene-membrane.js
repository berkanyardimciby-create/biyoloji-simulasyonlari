// scene-membrane.js — EK sahne: Tilakoit zarının ayrıntısı (fotosistem I-II, ETS, ATP sentaz)
// Müfredatta artık yok; konum çubuğunun sonundaki "Ek" düğmesiyle isteyene gösterilir.
// Üstte kloroplastın yapısı; altta büyütülmüş tilakoit zarı. Suyun fotolizi atom
// görünümünde: iki H₂O'nun O atomları birleşip O₂ olur, H'ler H⁺ olarak ayrılır, e⁻'ler
// PS II → elektron taşıma sistemi → PS I → NADP⁺ redüktaz yoluyla NADPH yapar; lümende
// biriken H⁺'ler ATP sentazdan geçerek ATP yapar. Hız ve stoklar ortak state'ten okunur.

const CHLORO = { x: 215, y: 150, rx: 185, ry: 105 };   // üstteki kloroplast
const MEMBRANE_TOP = 450;
const MEMBRANE_BOTTOM = 500;
const PANEL = { x: 30, y: 290, w: 940, h: 400 };
const LUMEN = { x1: 70, x2: 950, y1: 518, y2: 676 };
const PS2_X = 210;
const CYT_X = 400;
const PS1_X = 560;
const REDUCTASE = { x: 680, y: 428 };
const SYNTHASE_X = 850;
const WATER_SITE = { x: 198, y: 534 };
const ELECTRON_PATH = [
    { x: 212, y: 500 }, { x: 222, y: 466 }, { x: 315, y: 476 }, { x: CYT_X, y: 468 },
    { x: 470, y: 512 }, { x: PS1_X, y: 470 }, { x: 622, y: 434 }, { x: REDUCTASE.x, y: REDUCTASE.y }
];
const DEPOT = {
    atp: { x: 62, y: 324, dx: 54, width: 48, count: 4, filled: 'ATP', empty: 'ADP' },
    nadph: { x: 384, y: 324, dx: 68, width: 62, count: 2, filled: 'NADPH', empty: 'NADP⁺' }
};
const MAX_CHLORO_PARTICLES = 70;

const chloro = {
    svg: null,
    particles: [],
    protons: [],            // lümende dolaşan H⁺'ler
    slots: { atp: [], nadph: [] },
    cycleTimer: 0,
    synthaseTimer: 0,
    protonsThroughSynthase: 0,
    electronsAtReductase: 0,
    bubbleTimer: 0,
    rotor: 0,
    time: 0,
    flashes: {}
};

function cEl(tag, attrs, parent) {
    return el(tag, attrs, parent || chloro.svg);
}

// ---------- Çizim: kloroplast yapısı ----------

function drawChloroplastOverview() {
    const g = cEl('g', { id: 'chloro-overview' });
    cEl('text', { class: 'chloro-title', x: CHLORO.x, y: 30 }, g).textContent = 'Kloroplast';
    cEl('ellipse', { class: 'chloro-outer', cx: CHLORO.x, cy: CHLORO.y, rx: CHLORO.rx, ry: CHLORO.ry }, g);
    cEl('ellipse', { class: 'chloro-inner', cx: CHLORO.x, cy: CHLORO.y, rx: CHLORO.rx - 11, ry: CHLORO.ry - 11 }, g);

    const stacks = [95, 175, 255, 335];
    // Stroma lamelleri: granumları birbirine bağlar
    for (let i = 0; i < stacks.length - 1; i++) {
        for (const y of [139, 161]) {
            cEl('line', { class: 'lamella', x1: stacks[i] + 20, y1: y, x2: stacks[i + 1] - 20, y2: y }, g);
        }
    }
    for (const x of stacks) {
        for (let k = 0; k < 5; k++) {
            cEl('ellipse', { class: 'thylakoid-disc', cx: x, cy: 128 + k * 11, rx: 25, ry: 6.5 }, g);
        }
    }
    // Büyütülen tilakoit (alttaki zar şeridi bunun kesitidir)
    cEl('ellipse', { class: 'thylakoid-disc focus', cx: 175, cy: 150, rx: 25, ry: 6.5 }, g);
    cEl('line', { class: 'zoom-line', x1: 150, y1: 156, x2: PANEL.x, y2: PANEL.y }, g);
    cEl('line', { class: 'zoom-line', x1: 200, y1: 156, x2: PANEL.x + PANEL.w, y2: PANEL.y }, g);

    const labels = [
        ['Dış zar', 60, { x: 334, y: 70 }],
        ['İç zar', 88, { x: 357, y: 96 }],
        ['Granum (tilakoit yığını)', 116, { x: 350, y: 128 }],
        ['Tilakoit', 144, { x: 360, y: 172 }],
        ['Stroma', 172, { x: 300, y: 212 }]
    ];
    for (const [name, y, anchor] of labels) {
        cEl('line', { class: 'chloro-leader', x1: anchor.x, y1: anchor.y, x2: 412, y2: y - 5 }, g);
        cEl('circle', { class: 'chloro-leader-dot', cx: anchor.x, cy: anchor.y, r: 3 }, g);
        cEl('text', { class: 'chloro-label', x: 416, y }, g).textContent = name;
    }
}

function drawOxygenCard() {
    const g = cEl('g', { id: 'o2-card' });
    cEl('rect', { class: 'o2-card-box', x: 660, y: 36, width: 310, height: 196, rx: 14 }, g);
    cEl('text', { class: 'o2-card-title', x: 680, y: 68 }, g).textContent = 'O₂ nereden gelir?';
    const lines = [
        'O₂, suyun parçalanmasından',
        '(fotoliz) gelir; CO₂\'den gelmez.',
        'Yapraktan stomalarla',
        'atmosfere verilir.'
    ];
    lines.forEach((line, i) => {
        cEl('text', { class: 'o2-card-text', x: 680, y: 98 + i * 24 }, g).textContent = line;
    });
    cEl('text', { class: 'o2-card-equation', x: 680, y: 214 }, g).textContent = '2H₂O → 4H⁺ + 4e⁻ + O₂';
    chloro.bubbleLayer = cEl('g', { id: 'o2-bubbles' });
}

// ---------- Çizim: tilakoit zarı ----------

function drawMembranePanel() {
    const panel = cEl('g', { id: 'membrane-panel' });
    const clipId = 'membrane-clip';
    const clip = cEl('clipPath', { id: clipId }, cEl('defs', {}, panel));
    cEl('rect', { x: PANEL.x, y: PANEL.y, width: PANEL.w, height: PANEL.h, rx: 18 }, clip);

    const inside = cEl('g', { 'clip-path': `url(#${clipId})` }, panel);
    cEl('rect', { class: 'stroma-bg', x: PANEL.x, y: PANEL.y, width: PANEL.w, height: MEMBRANE_TOP - PANEL.y }, inside);
    cEl('rect', { class: 'lumen-bg', x: PANEL.x, y: MEMBRANE_BOTTOM, width: PANEL.w, height: PANEL.y + PANEL.h - MEMBRANE_BOTTOM }, inside);

    // Zar: iki sıra lipit başı + kuyruklar
    cEl('rect', { class: 'membrane-core', x: PANEL.x, y: MEMBRANE_TOP, width: PANEL.w, height: MEMBRANE_BOTTOM - MEMBRANE_TOP }, inside);
    for (let x = PANEL.x + 6; x < PANEL.x + PANEL.w; x += 13) {
        cEl('line', { class: 'lipid-tail', x1: x, y1: MEMBRANE_TOP + 6, x2: x, y2: MEMBRANE_TOP + 22 }, inside);
        cEl('line', { class: 'lipid-tail', x1: x, y1: MEMBRANE_BOTTOM - 22, x2: x, y2: MEMBRANE_BOTTOM - 6 }, inside);
        cEl('circle', { class: 'lipid-head', cx: x, cy: MEMBRANE_TOP + 5, r: 5.5 }, inside);
        cEl('circle', { class: 'lipid-head', cx: x, cy: MEMBRANE_BOTTOM - 5, r: 5.5 }, inside);
    }

    // Işık (foton) yolları: PS II ve PS I'e
    chloro.photonLayer = cEl('g', { id: 'photons' }, inside);
    chloro.photons = [PS2_X, PS1_X].map(x => cEl('path', {
        class: 'photon',
        d: `M${x - 92},${PANEL.y + 96} q14,-2 16,10 q2,12 16,10 q14,-2 16,10 L${x - 40},${MEMBRANE_TOP - 24}`
    }, chloro.photonLayer));
    chloro.photonLabel = cEl('text', { class: 'photon-label', x: PS2_X - 128, y: PANEL.y + 100 }, chloro.photonLayer);
    chloro.photonLabel.textContent = 'ışık';

    // Elektron yolu (soluk kesikli çizgi)
    cEl('polyline', { class: 'electron-path', points: ELECTRON_PATH.map(p => `${p.x},${p.y}`).join(' ') }, inside);

    // Proteinler
    const proteins = cEl('g', {}, inside);
    chloro.flashes.ps2 = cEl('circle', { class: 'ps-flash', cx: PS2_X, cy: 468, r: 50, opacity: 0 }, proteins);
    cEl('rect', { class: 'photosystem', x: PS2_X - 45, y: 420, width: 90, height: 96, rx: 22 }, proteins);
    cEl('text', { class: 'protein-label', x: PS2_X, y: 412 }, proteins).textContent = 'Fotosistem II';
    cEl('ellipse', { class: 'carrier', cx: 315, cy: 476, rx: 14, ry: 10 }, proteins);
    cEl('rect', { class: 'cytochrome', x: CYT_X - 30, y: 426, width: 60, height: 88, rx: 16 }, proteins);
    cEl('text', { class: 'protein-label', x: 340, y: 412 }, proteins).textContent = 'Elektron taşıma sistemi';
    cEl('circle', { class: 'carrier', cx: 470, cy: 512, r: 10 }, proteins);
    chloro.flashes.ps1 = cEl('circle', { class: 'ps-flash', cx: PS1_X, cy: 468, r: 50, opacity: 0 }, proteins);
    cEl('rect', { class: 'photosystem', x: PS1_X - 45, y: 420, width: 90, height: 96, rx: 22 }, proteins);
    cEl('text', { class: 'protein-label', x: PS1_X, y: 412 }, proteins).textContent = 'Fotosistem I';
    cEl('circle', { class: 'carrier', cx: 622, cy: 434, r: 9 }, proteins);
    cEl('ellipse', { class: 'reductase', cx: REDUCTASE.x, cy: 436, rx: 26, ry: 18 }, proteins);
    cEl('text', { class: 'protein-label', x: REDUCTASE.x + 40, y: 470, 'text-anchor': 'start' }, proteins).textContent = 'NADP⁺ redüktaz';

    // ATP sentaz: zardan geçen kanal + stromaya bakan dönen baş
    cEl('rect', { class: 'synthase', x: SYNTHASE_X - 17, y: 438, width: 34, height: 74, rx: 10 }, proteins);
    chloro.rotorGroup = cEl('g', { transform: `translate(${SYNTHASE_X} 404)` }, proteins);
    cEl('circle', { class: 'synthase', r: 34 }, chloro.rotorGroup);
    for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        cEl('circle', { class: 'synthase-lobe', cx: (Math.cos(angle) * 20).toFixed(1), cy: (Math.sin(angle) * 20).toFixed(1), r: 9 }, chloro.rotorGroup);
    }
    cEl('text', { class: 'protein-label', x: SYNTHASE_X + 52, y: 380, 'text-anchor': 'start' }, proteins).textContent = 'ATP sentaz';

    // Bölge adları
    cEl('text', { class: 'region-label', x: PANEL.x + 16, y: 440 }, inside).textContent = 'Stroma';
    cEl('text', { class: 'region-label', x: PANEL.x + 16, y: 528 }, inside).textContent = 'Tilakoit iç boşluğu';
    cEl('text', { class: 'equation-label', x: PS2_X, y: 668 }, inside).textContent = '2H₂O → 4H⁺ + 4e⁻ + O₂';

    // Stoklar: 10 yuva; dolu = ATP / NADPH, boş = ADP / NADP⁺
    for (const key of ['atp', 'nadph']) {
        const d = DEPOT[key];
        cEl('text', { class: 'depot-title', x: d.x - 4, y: 314 }, inside).textContent =
            key === 'atp' ? 'ATP ⇄ ADP' : 'NADPH ⇄ NADP⁺';
        for (let i = 0; i < d.count; i++) {
            const x = d.x + (i % 5) * d.dx;
            const y = d.y + Math.floor(i / 5) * 28;
            const slot = cEl('g', { class: `badge ${key}` }, inside);
            cEl('rect', { x: 0, y: 0, width: d.width, height: 22, rx: 11 }, slot);
            const text = cEl('text', { x: d.width / 2, y: 12 }, slot);
            chloro.slots[key].push({ node: slot, text, x, y, phase: i * 0.8 });
        }
    }
    chloro.statusLines = [0, 1].map(i => cEl('text', { class: 'chloro-status', x: 738, y: 318 + i * 20 }, inside));

    chloro.particleLayer = cEl('g', { id: 'chloro-particles' }, inside);
    cEl('rect', { class: 'panel-frame', x: PANEL.x, y: PANEL.y, width: PANEL.w, height: PANEL.h, rx: 18 }, panel);
}

// ---------- Molekül düğümleri ----------

function moleculeNode(kind) {
    const g = cEl('g', { class: `cm ${kind}` }, chloro.particleLayer);
    const atom = state.atomView;
    const label = text => cEl('text', { class: 'cm-label', y: atom ? -15 : 0.5 }, g).textContent = text;
    if (kind === 'water') {
        if (atom) {
            cEl('line', { class: 'bond', x1: 0, y1: 0, x2: -9, y2: 7 }, g);
            cEl('line', { class: 'bond', x1: 0, y1: 0, x2: 9, y2: 7 }, g);
            cEl('circle', { class: 'atom-o', r: 9 }, g);
            cEl('circle', { class: 'atom-h', cx: -9, cy: 7, r: 5.5 }, g);
            cEl('circle', { class: 'atom-h', cx: 9, cy: 7, r: 5.5 }, g);
        } else {
            cEl('circle', { class: 'water-ball', r: 13 }, g);
        }
        label('H₂O');
    } else if (kind === 'o2') {
        if (atom) {
            cEl('line', { class: 'bond double', x1: -8, y1: 0, x2: 8, y2: 0 }, g);
            cEl('circle', { class: 'atom-o', cx: -8, r: 9 }, g);
            cEl('circle', { class: 'atom-o', cx: 8, r: 9 }, g);
        } else {
            cEl('circle', { class: 'o2-ball', r: 12 }, g);
        }
        label('O₂');
    } else if (kind === 'o-atom') {
        cEl('circle', { class: 'atom-o', r: 9 }, g);
    } else if (kind === 'proton') {
        cEl('circle', { class: 'proton', r: 10 }, g);
        cEl('text', { class: 'proton-text', y: 0.5 }, g).textContent = 'H⁺';
    } else if (kind === 'electron') {
        cEl('circle', { class: 'electron-glow', r: 9 }, g);
        cEl('circle', { class: 'electron', r: 5 }, g);
        cEl('text', { class: 'electron-text', x: 7, y: -7 }, g).textContent = 'e⁻';
    } else {
        // ATP / NADPH rozeti
        const width = kind === 'atp' ? 48 : 62;
        const badge = cEl('g', { class: `badge ${kind} filled`, transform: `translate(${-width / 2} -11)` }, g);
        cEl('rect', { width, height: 22, rx: 11 }, badge);
        cEl('text', { x: width / 2, y: 12 }, badge).textContent = kind === 'atp' ? 'ATP' : 'NADPH';
    }
    return g;
}

// Bir parçacık nokta nokta ilerler; bitince onDone çağrılır (fade: sönerek kaybolur)
function moveParticle(kind, points, speed, onDone, options = {}) {
    if (chloro.particles.length >= MAX_CHLORO_PARTICLES) return null;
    const node = options.node || moleculeNode(kind);
    const particle = {
        kind, node, points, speed, onDone,
        index: 0, x: points[0].x, y: points[0].y, age: 0,
        fadeOut: options.fadeOut || 0, fading: false, fadeAge: 0,
        hold: !!options.hold, holding: false
    };
    chloro.particles.push(particle);
    return particle;
}

function lumenPoint() {
    return {
        x: LUMEN.x1 + Math.random() * (LUMEN.x2 - LUMEN.x1),
        y: LUMEN.y1 + 10 + Math.random() * (LUMEN.y2 - LUMEN.y1 - 30)
    };
}

// ---------- Işık reaksiyonu döngüsü ----------

// Bir döngü: 2 H₂O fotosistem II'ye gelir ve parçalanır
function startLightCycle() {
    let arrived = 0;
    const waters = [-16, 16].map(offset => {
        const start = { x: WATER_SITE.x + offset * 3 + (Math.random() - 0.5) * 60, y: LUMEN.y2 + 12 };
        const site = { x: WATER_SITE.x + offset, y: WATER_SITE.y };
        // Önce gelen su, ikincisini fotosistemin yanında bekler
        return moveParticle('water', [start, { x: site.x, y: site.y + 50 }, site], 70, () => {
            arrived += 1;
            if (arrived === 2) splitWater(waters);
        }, { hold: true });
    });
}

// Suyun fotolizi: 2H₂O → 4H⁺ + 4e⁻ + O₂
function splitWater(waters) {
    flash('ps2');
    const center = { x: WATER_SITE.x, y: WATER_SITE.y + 6 };
    for (const water of waters) {
        if (!water) continue;
        water.node.remove();
        water.done = true;
        // O atomları birleşip O₂ olur — O₂'nin oksijenleri sudan gelir
        moveParticle('o-atom', [{ x: water.x, y: water.y }, center], 40, () => {
            if (water === waters[0]) {
                moveParticle('o2', [center, { x: center.x - 50, y: center.y + 60 }, { x: center.x - 90, y: center.y + 110 }], 35, null, { fadeOut: 900 });
                chloro.pendingBubbles = (chloro.pendingBubbles || 0) + 1;
            }
        }, { fadeOut: 1 });
        // H atomları H⁺ olarak lümende kalır
        for (const side of [-1, 1]) {
            const target = lumenPoint();
            moveParticle('proton', [{ x: water.x + side * 9, y: water.y + 7 }, target], 60, () => addProton(target), { fadeOut: 1 });
        }
    }
    // 4 elektron zincire geçer
    for (let i = 0; i < 4; i++) {
        setChloroTimeout(() => {
            moveParticle('electron', ELECTRON_PATH, 95, onElectronAtReductase);
        }, i * 260);
    }
}

// Zamanlayıcılar simülasyon zamanıyla işler (duraklatınca durur)
const chloroTimeouts = [];
function setChloroTimeout(callback, delay) {
    chloroTimeouts.push({ at: chloro.time + delay, callback });
}

function onElectronAtReductase() {
    chloro.electronsAtReductase += 1;
    // 2 e⁻ + NADP⁺ + H⁺ → NADPH
    if (chloro.electronsAtReductase % 2 === 0) {
        const slot = chloro.slots.nadph[Math.min(chloro.slots.nadph.length - 1, Math.floor(state.NADPH))];
        moveParticle('nadph', [{ x: REDUCTASE.x, y: REDUCTASE.y - 12 }, { x: slot.x + 31, y: slot.y + 11 }], 90, null, { fadeOut: 300 });
    }
}

function addProton(point) {
    if (chloro.protons.length >= 22) return;
    const node = moleculeNode('proton');
    chloro.protons.push({ node, x: point.x, y: point.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30 });
}

// Elektron sitokromdan geçerken stromadan lümene H⁺ pompalanır
function pumpProton() {
    const target = lumenPoint();
    moveParticle('proton', [{ x: CYT_X, y: 380 }, { x: CYT_X, y: 470 }, { x: CYT_X + 10, y: 530 }, target], 70,
        () => addProton(target), { fadeOut: 1 });
}

// Lümendeki H⁺ ATP sentazdan stromaya geçer; 3 H⁺ → 1 ATP
function protonThroughSynthase() {
    const proton = chloro.protons.shift();
    if (!proton) return;
    const path = [{ x: proton.x, y: proton.y }, { x: SYNTHASE_X, y: 524 }, { x: SYNTHASE_X, y: 440 }, { x: SYNTHASE_X - 30, y: 360 }];
    moveParticle('proton', path, 110, () => {
        chloro.protonsThroughSynthase += 1;
        if (chloro.protonsThroughSynthase % 3 === 0) {
            const slot = chloro.slots.atp[Math.min(chloro.slots.atp.length - 1, Math.floor(state.ATP))];
            moveParticle('atp', [{ x: SYNTHASE_X + 30, y: 404 }, { x: slot.x + 24, y: slot.y + 11 }], 120, null, { fadeOut: 300 });
        }
    }, { node: proton.node, fadeOut: 400 });
    chloro.rotorSpin = 600;
}

function flash(key) {
    chloro.flashes[key].dataset.until = chloro.time + 500;
}

// ---------- Güncelleme ----------

function updateChloroParticles(deltaTime) {
    const dt = deltaTime / 1000;
    for (let i = chloro.particles.length - 1; i >= 0; i--) {
        const p = chloro.particles[i];
        p.age += deltaTime;
        if (p.done) {
            chloro.particles.splice(i, 1);
            continue;
        }
        if (p.holding) continue;
        if (p.fading) {
            p.fadeAge += deltaTime;
            const opacity = 1 - p.fadeAge / p.fadeOut;
            if (opacity <= 0) {
                p.node.remove();
                chloro.particles.splice(i, 1);
                continue;
            }
            p.node.setAttribute('opacity', opacity.toFixed(2));
        } else {
            const target = p.points[p.index + 1];
            const dx = target.x - p.x;
            const dy = target.y - p.y;
            const distance = Math.hypot(dx, dy);
            const step = p.speed * dt;
            if (distance <= step) {
                p.x = target.x;
                p.y = target.y;
                p.index += 1;
                if (p.kind === 'electron') {
                    if (p.index === 3) pumpProton();
                    if (p.index === 5) flash('ps1');
                }
                if (p.index >= p.points.length - 1) {
                    if (p.hold) {
                        p.holding = true;
                        p.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
                        if (p.onDone) p.onDone();
                        continue;
                    }
                    if (p.onDone) p.onDone();
                    // fadeOut 1: başka bir şeye dönüşür, hemen kaybolur; fadeOut > 1: sönerek
                    if (p.fadeOut > 1) {
                        p.fading = true;
                    } else {
                        p.node.remove();
                        chloro.particles.splice(i, 1);
                        continue;
                    }
                }
            } else {
                p.x += dx / distance * step;
                p.y += dy / distance * step;
            }
        }
        p.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    }

    // Lümendeki H⁺'ler yavaşça dolaşır
    for (const proton of chloro.protons) {
        proton.vx += (Math.random() - 0.5) * 40 * dt;
        proton.vy += (Math.random() - 0.5) * 40 * dt;
        proton.vx = clamp(proton.vx, -25, 25);
        proton.vy = clamp(proton.vy, -25, 25);
        proton.x += proton.vx * dt;
        proton.y += proton.vy * dt;
        if (proton.x < LUMEN.x1 || proton.x > LUMEN.x2) proton.vx *= -1;
        if (proton.y < LUMEN.y1 || proton.y > LUMEN.y2) proton.vy *= -1;
        proton.x = clamp(proton.x, LUMEN.x1, LUMEN.x2);
        proton.y = clamp(proton.y, LUMEN.y1, LUMEN.y2);
        proton.node.setAttribute('transform', `translate(${proton.x.toFixed(1)} ${proton.y.toFixed(1)})`);
    }
}

function updateChloroScene(deltaTime) {
    chloro.time += deltaTime;
    for (let i = chloroTimeouts.length - 1; i >= 0; i--) {
        if (chloroTimeouts[i].at <= chloro.time) {
            const { callback } = chloroTimeouts.splice(i, 1)[0];
            callback();
        }
    }

    // Döngü sıklığı, modeldeki ışık reaksiyonu hızına bağlı
    const activity = state.lightReactionRate / MAX_LIGHT_PRODUCTION;
    chloro.cycleTimer += deltaTime / 1000 * 0.45 * activity;
    if (chloro.cycleTimer >= 1) {
        chloro.cycleTimer -= 1;
        startLightCycle();
    }
    // Lümende H⁺ birikince ATP sentazdan geçer
    if (chloro.protons.length > 5 && activity > 0.02) {
        chloro.synthaseTimer += deltaTime;
        if (chloro.synthaseTimer > 260 / Math.max(activity, 0.2)) {
            chloro.synthaseTimer = 0;
            protonThroughSynthase();
        }
    }
    updateChloroParticles(deltaTime);
    updateChloroVisuals(deltaTime);
}

function updateChloroVisuals(deltaTime) {
    // Işık: şiddetle parlar, gece söner
    const light = state.sunIntensity;
    chloro.photonLayer.setAttribute('opacity', light > 0.01 ? (0.25 + 0.75 * light).toFixed(2) : '0');
    for (const photon of chloro.photons) {
        photon.setAttribute('stroke-dashoffset', (-chloro.time * 0.08).toFixed(1));
        photon.style.stroke = state.lightColor === 'white' ? '' : lightColorInfo().beam;
    }

    for (const key of ['ps2', 'ps1']) {
        const remaining = Number(chloro.flashes[key].dataset.until || 0) - chloro.time;
        chloro.flashes[key].setAttribute('opacity', remaining > 0 ? (remaining / 500 * 0.8).toFixed(2) : '0');
    }

    // ATP sentazın başı H⁺ geçerken döner
    if (chloro.rotorSpin > 0) {
        chloro.rotorSpin -= deltaTime;
        chloro.rotor += deltaTime * 0.4;
    }
    chloro.rotorGroup.setAttribute('transform', `translate(${SYNTHASE_X} 404) rotate(${(chloro.rotor % 360).toFixed(1)})`);

    // Stok yuvaları: state.ATP / state.NADPH kadarı dolu
    for (const [key, amount] of [['atp', state.ATP], ['nadph', state.NADPH]]) {
        chloro.slots[key].forEach((slot, i) => {
            const filled = i < Math.round(amount);
            slot.node.classList.toggle('filled', filled);
            slot.text.textContent = filled ? DEPOT[key].filled : DEPOT[key].empty;
            const bob = Math.sin(chloro.time * 0.002 + slot.phase) * 1.5;
            slot.node.setAttribute('transform', `translate(${slot.x} ${(slot.y + bob).toFixed(1)})`);
        });
    }

    // Durum notu: neden yavaşladı / durdu
    let lines = ['ATP ve NADPH stromada', 'Calvin döngüsünde kullanılır'];
    if (light <= 0.01) lines = state.ATP < 0.5 ? ['Işık yok: ATP ve NADPH', 'tükendi'] : ['Işık yok: ATP ve NADPH', 'üretilmiyor'];
    else if ((state.ADP < 0.5 || state.NADP < 0.5) && state.co2Uptake < 0.15) {
        lines = ['CO₂ girmiyor → ADP ve NADP⁺ az:', 'ışık tepkimeleri yavaşladı'];
    }
    else if (state.leafWater < 0.3) lines = ['Yaprakta su az:', 'fotoliz yavaşladı'];
    chloro.statusLines.forEach((line, i) => { line.textContent = lines[i]; });

    // O₂ kabarcıkları bilgi kartının yanında yükselir
    chloro.bubbleTimer += deltaTime;
    if (chloro.pendingBubbles > 0 && chloro.bubbleTimer > 500) {
        chloro.bubbleTimer = 0;
        chloro.pendingBubbles -= 1;
        const node = cEl('g', { class: 'o2-bubble' }, chloro.bubbleLayer);
        cEl('circle', { r: 11 }, node);
        cEl('text', { y: 0.5 }, node).textContent = 'O₂';
        node.dataset.x = 620 + Math.random() * 25;
        node.dataset.y = 280;
    }
    for (const bubble of [...chloro.bubbleLayer.children]) {
        const y = Number(bubble.dataset.y) - deltaTime * 0.05;
        bubble.dataset.y = y;
        const x = Number(bubble.dataset.x) + Math.sin(y * 0.05) * 3;
        bubble.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        bubble.setAttribute('opacity', clamp((y - 30) / 60, 0, 1).toFixed(2));
        if (y < 30) bubble.remove();
    }
}

function initChloroScene() {
    chloro.svg = document.getElementById('scene-membrane');
    drawChloroplastOverview();
    drawOxygenCard();
    drawMembranePanel();
    for (let i = 0; i < 8; i++) addProton(lumenPoint());
    updateChloroVisuals(0);
}

function resetChloroScene() {
    for (const p of chloro.particles) p.node.remove();
    for (const p of chloro.protons) p.node.remove();
    chloro.particles.length = 0;
    chloro.protons.length = 0;
    chloroTimeouts.length = 0;
    chloro.cycleTimer = 0;
    chloro.pendingBubbles = 0;
    for (let i = 0; i < 8; i++) addProton(lumenPoint());
}
