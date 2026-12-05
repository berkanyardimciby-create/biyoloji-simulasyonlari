// scene-light.js — Sahne 3b: Işığın kullanıldığı tepkimeler (ders kitabı Görsel 1.8 düzeni)
// Işık enerjisi klorofile gelir → suyun fotolizi: H₂O'nun O atomu ½O₂'ye iner (iki O
// birleşince O₂ atmosfere verilir), H'ler H⁺ + H⁺ olarak sağa gider, 2e⁻ klorofilde
// uyarılıp yukarı fırlar → elektron taşıma sisteminin (ETS) basamaklarından inerken
// her basamakta açığa çıkan enerjiyle ADP + Pᵢ → ATP → sonda NADP⁺ + H⁺ + 2e⁻ → NADPH.

const LR_CHLOROPHYLL = { x: 300, y: 390, w: 155, h: 145 };
const LR_WATER = { x: 377, y: 506 };
// Elektron yolu: klorofilde uyarılma → yukarı fırlama → 5 basamaklı ETS merdiveni → NADP⁺
const LR_ELECTRON_PATH = [
    { x: 377, y: 500 }, { x: 377, y: 432 },                         // klorofilde uyarılma
    { x: 377, y: 205 }, { x: 500, y: 205 },                         // yukarı fırlar, 1. basamak
    { x: 500, y: 236 }, { x: 582, y: 236 },                         // 2. basamak
    { x: 582, y: 267 }, { x: 664, y: 267 },                         // 3. basamak
    { x: 664, y: 298 }, { x: 746, y: 298 },                         // 4. basamak
    { x: 746, y: 329 }, { x: 800, y: 329 },                         // 5. basamak
    { x: 800, y: 410 }, { x: 838, y: 410 }                          // NADP⁺'ya
];
const LR_STEP_INDEXES = [4, 6, 8, 10];      // enerji bırakılan inişler (önceki nokta = basamak köşesi)
// Her basamağın altında bir taşıyıcı (mavi elips)
const LR_CARRIERS = [{ x: 462, y: 222 }, { x: 544, y: 253 }, { x: 626, y: 284 }, { x: 708, y: 315 }, { x: 772, y: 346 }];
const LR_ATP_SPOT = { x: 790, y: 168 };
const LR_NADPH_SPOT = { x: 930, y: 462 };
const LR_O2_SPOT = { x: 380, y: 625 };
const LR_TIME_SCALE = 0.7;          // bu sahnenin canlandırması daha yavaş (öğrenci izleyebilsin)
const LR_TO_CALVIN_Y = 300;         // ATP ve NADPH sağa, Calvin döngüsüne bu hizadan çıkar

const lr = {
    svg: null,
    timer: 0.7,
    oxygenWaiting: null,   // ½O₂ alanında bekleyen O atomu
    protonsWaiting: 0
};

function lrEl(tag, attrs, parent) {
    return el(tag, attrs, parent || lr.svg);
}

function lrArrow(parent, d, kind) {
    return lrEl('path', { class: `lr-arrow ${kind}`, d, 'marker-end': `url(#lr-head-${kind})` }, parent);
}

function drawLightScene() {
    const defs = lrEl('defs');
    for (const [name, color] of [['red', '#f0603a'], ['green', '#8aa83a'], ['blue', '#1f7fc4'], ['sun', '#f4b400'], ['black', '#222'], ['energy', '#1f8fd6']]) {
        const marker = lrEl('marker', { id: `lr-head-${name}`, viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }, defs);
        lrEl('path', { d: 'M0,0 L10,5 L0,10 Z', fill: color }, marker);
    }
    const sunGradient = lrEl('radialGradient', { id: 'lr-sun' }, defs);
    lrEl('stop', { offset: 0, 'stop-color': '#ffe066' }, sunGradient);
    lrEl('stop', { offset: 1, 'stop-color': '#f39c12' }, sunGradient);

    lrEl('rect', { class: 'lr-page', x: -2000, y: -2000, width: 5000, height: 5000 });
    lrEl('text', { class: 'lr-title', x: 40, y: 50 }).textContent = 'Işığın kullanıldığı tepkimeler · granumda (tilakoit zarı)';
    lr.status = lrEl('text', { class: 'kp-status left', x: 40, y: 80 });

    // Güneş ve ışık enerjisi
    lr.sun = lrEl('g', { transform: 'translate(120 470)' });
    // Parlayan hale (nabız gibi büyüyüp küçülür)
    const lrHalo = lrEl('radialGradient', { id: 'lr-sun-halo' }, defs);
    lrEl('stop', { offset: 0, 'stop-color': '#ffe27a', 'stop-opacity': 0.85 }, lrHalo);
    lrEl('stop', { offset: 0.55, 'stop-color': '#ffd54a', 'stop-opacity': 0.35 }, lrHalo);
    lrEl('stop', { offset: 1, 'stop-color': '#ffd54a', 'stop-opacity': 0 }, lrHalo);
    const halo = lrEl('circle', { r: 80, fill: 'url(#lr-sun-halo)' }, lr.sun);
    lrEl('animate', { attributeName: 'r', values: '72;94;72', dur: '2.4s', repeatCount: 'indefinite' }, halo);
    for (let i = 0; i < 24; i++) {
        const angle = i * Math.PI / 12;
        lrEl('line', { class: 'lr-sun-ray', x1: Math.cos(angle) * 40, y1: Math.sin(angle) * 40, x2: Math.cos(angle) * (i % 2 ? 50 : 56), y2: Math.sin(angle) * (i % 2 ? 50 : 56) }, lr.sun);
    }
    lrEl('circle', { r: 38, fill: 'url(#lr-sun)' }, lr.sun);
    lrEl('text', { class: 'lr-label', x: 286, y: 442, 'text-anchor': 'end' }).textContent = 'Işık enerjisi';
    lr.lightArrow = lrArrow(lr.svg, 'M200,463 L288,463', 'sun');
    lrEl('text', { class: 'lr-label', x: 286, y: 512, 'text-anchor': 'end' }).textContent = 'Suyun fotolizi';

    // Klorofil ve su
    const c = LR_CHLOROPHYLL;
    lr.chlorophyll = lrEl('rect', { class: 'lr-chlorophyll', x: c.x, y: c.y, width: c.w, height: c.h, rx: 8 });
    lr.chlorophyllGlow = lrEl('rect', { class: 'lr-chlorophyll-glow', x: c.x - 6, y: c.y - 6, width: c.w + 12, height: c.h + 12, rx: 12, opacity: 0 });
    lrEl('text', { class: 'lr-label italic', x: 377, y: 420, 'text-anchor': 'middle' }).textContent = 'Klorofil';
    lrEl('rect', { class: 'lr-water-box', x: 320, y: 486, width: 115, height: 40, rx: 4 });
    lrEl('text', { class: 'lr-label faint', x: 408, y: 512, 'text-anchor': 'middle' }).textContent = 'H₂O';
    lrArrow(lr.svg, 'M377,482 L377,440', 'red');
    lrEl('text', { class: 'lr-label', x: 392, y: 466 }).textContent = '2e⁻';

    // Uyarılan elektronların yolu ve ETS basamakları
    // Büyük kırmızı ok klorofil kutusunun üstünden başlar (kitaptaki gibi)
    const route = [{ x: 377, y: LR_CHLOROPHYLL.y - 2 }].concat(LR_ELECTRON_PATH.slice(2));
    lrEl('polyline', { class: 'lr-electron-route', points: route.map(p => `${p.x},${p.y}`).join(' '), 'marker-end': 'url(#lr-head-red)' });
    lrEl('text', { class: 'lr-label', x: 340, y: 305 }).textContent = '2e⁻';
    LR_CARRIERS.forEach(p => lrEl('ellipse', { class: 'lr-carrier', cx: p.x, cy: p.y, rx: 30, ry: 12 }));
    LR_STEP_INDEXES.forEach((index, i) => {
        const corner = LR_ELECTRON_PATH[index - 1];
        lrEl('text', { class: 'lr-label small', x: corner.x + 8, y: corner.y + 22 }).textContent = '2e⁻';
        lrArrow(lr.svg, `M${corner.x + 14},${corner.y - 10} q14,-18 32,-10`, 'energy');
    });
    lrEl('text', { class: 'lr-label italic small', x: 560, y: 330, transform: 'rotate(36 560 330)' }).textContent = 'Elektron Taşıma Sistemi (ETS)';

    // ATP üretimi (ETS ile)
    lr.atpSpot = lrEl('polygon', { class: 'lr-atp-spot', points: starburstPoints(34, 23, 12), transform: `translate(${LR_ATP_SPOT.x} ${LR_ATP_SPOT.y})` });
    lrEl('text', { class: 'lr-label italic', x: 845, y: 164 }).textContent = 'ETS ile ATP\'nin';
    lrEl('text', { class: 'lr-label italic', x: 845, y: 186 }).textContent = 'üretilmesi';

    // ATP ve NADPH sağa, Calvin döngüsüne gider
    const toCalvin = lrEl('g', { class: 'lr-to-calvin' });
    lrEl('text', { class: 'lr-to-calvin-text', x: 905, y: 252 }, toCalvin).textContent = 'ATP ve NADPH';
    lrEl('text', { class: 'lr-to-calvin-text', x: 905, y: 276 }, toCalvin).textContent = 'Calvin döngüsüne';
    lrEl('polygon', { class: 'lr-to-calvin-arrow', points: '850,290 960,290 960,280 990,300 960,320 960,310 850,310' }, toCalvin);

    // NADPH oluşumu: NADP⁺ + H⁺ (+ 2e⁻)
    lrEl('text', { class: 'lr-label', x: 870, y: 402 }).textContent = 'NADP⁺';
    lrArrow(lr.svg, 'M880,412 Q868,440 892,452', 'black');
    lr.nadphSpot = lrEl('ellipse', { class: 'lr-nadph-spot', cx: LR_NADPH_SPOT.x, cy: LR_NADPH_SPOT.y, rx: 52, ry: 26 });
    lrEl('text', { class: 'lr-label', x: LR_NADPH_SPOT.x, y: LR_NADPH_SPOT.y + 6, 'text-anchor': 'middle' }).textContent = 'NADPH';
    lrArrow(lr.svg, 'M905,512 Q890,500 900,484', 'green');
    lrEl('text', { class: 'lr-label', x: 902, y: 532 }).textContent = 'H⁺';

    // H⁺ + H⁺ ve ½O₂
    lrArrow(lr.svg, 'M458,520 L492,520', 'green');
    lrEl('text', { class: 'lr-label', x: 500, y: 526 }).textContent = 'H⁺ + H⁺';
    lrArrow(lr.svg, 'M572,520 L888,520', 'green');
    lrArrow(lr.svg, 'M377,536 L377,584', 'blue');
    lrEl('ellipse', { class: 'lr-o2-spot', cx: LR_O2_SPOT.x, cy: LR_O2_SPOT.y, rx: 62, ry: 32 });
    lr.halfLabel = lrEl('text', { class: 'lr-label', x: LR_O2_SPOT.x, y: LR_O2_SPOT.y + 7, 'text-anchor': 'middle' });
    lr.halfLabel.textContent = '½O₂';
    lrArrow(lr.svg, 'M446,625 L496,625', 'blue');
    lrEl('text', { class: 'lr-label italic', x: 505, y: 631 }).textContent = 'Atmosfere verilir.';

    lr.particles = lrEl('g', {});
    lr.mover = new MoleculeMover(lr.particles);
}

// ---------- Bir tepkime döngüsü (1 H₂O) ----------

function startLightReaction() {
    const mover = lr.mover;
    // Işık enerjisi klorofile gelir
    mover.move('energy', [{ x: 200, y: 463 }, { x: 300, y: 463 }], 600, {
        onDone: () => mover.pulse(lr.chlorophyllGlow, 900, 0.9)
    });
    // Su klorofil kutusunda belirir ve parçalanır
    const water = mover.move('water', [{ x: LR_WATER.x, y: LR_WATER.y + 4 }, { x: LR_WATER.x, y: LR_WATER.y }], 600, {
        keep: true,
        onDone: () => mover.later(250, () => splitWaterMolecule(water))
    });
}

function splitWaterMolecule(water) {
    const mover = lr.mover;
    mover.remove(water);
    mover.flash(LR_WATER.x, LR_WATER.y, 22);

    // O atomu ½O₂ alanına iner
    // O atomları ½O₂ yazısının iki yanında bekler
    mover.move('o-atom', [{ x: LR_WATER.x, y: LR_WATER.y }, { x: LR_O2_SPOT.x + (lr.oxygenWaiting ? 42 : -42), y: LR_O2_SPOT.y }], 900, {
        keep: true,
        onDone: atom => {
            if (!lr.oxygenWaiting) {
                lr.oxygenWaiting = atom;
                return;
            }
            // İki O atomu birleşir → O₂ atmosfere verilir
            mover.remove(lr.oxygenWaiting);
            mover.remove(atom);
            lr.oxygenWaiting = null;
            mover.flash(LR_O2_SPOT.x, LR_O2_SPOT.y, 24, 'energy-flash blue');
            mover.move('o2', [{ x: LR_O2_SPOT.x, y: LR_O2_SPOT.y }, { x: 470, y: 670 }, { x: 640, y: 672 }], 1800, { fadeOut: 600 });
        }
    });

    // H atomları H⁺ + H⁺ olarak sağa gider
    for (let i = 0; i < 2; i++) {
        mover.move('proton', [{ x: 435, y: 506 }, { x: 470, y: 548 }, { x: 860, y: 548 }], 2600, {
            delay: i * 350, keep: true,
            onDone: proton => {
                lr.protonsWaiting += 1;
                proton.waitingProton = true;
            }
        });
    }

    // 2e⁻ uyarılıp yukarı fırlar, ETS basamaklarından iner
    for (let i = 0; i < 2; i++) {
        const offset = i * 9;
        const route = LR_ELECTRON_PATH.map(p => ({ x: p.x + offset - 4, y: p.y + offset - 4 }));
        mover.move('electron', route, 4400, {
            delay: i * 120,
            ease: false,
            onDone: () => { if (i === 1) makeNADPH(); }
        });
    }
    // Her basamakta açığa çıkan enerji ATP'ye akar
    LR_STEP_INDEXES.forEach((index, step) => {
        const corner = LR_ELECTRON_PATH[index - 1];
        const reachTime = 4400 * (index - 1) / (LR_ELECTRON_PATH.length - 1);
        mover.later(reachTime, () => {
            mover.move('energy', [{ x: corner.x + 40, y: corner.y - 22 }, { x: LR_ATP_SPOT.x - 10, y: LR_ATP_SPOT.y + 12 }], 700);
            if (step === LR_STEP_INDEXES.length - 1) mover.later(750, makeATPFromSteps);
        });
    });
}

function makeATPFromSteps() {
    const mover = lr.mover;
    // ADP + Pᵢ sağdan gelir, enerjiyle birleşip ATP olur
    mover.move('adp', [{ x: 985, y: 120 }, { x: LR_ATP_SPOT.x + 40, y: LR_ATP_SPOT.y - 40 }], 600);
    mover.move('pi', [{ x: 985, y: 90 }, { x: LR_ATP_SPOT.x + 10, y: LR_ATP_SPOT.y - 45 }], 600, {
        onDone: () => {
            mover.flash(LR_ATP_SPOT.x, LR_ATP_SPOT.y, 34);
            // ATP sağa, Calvin döngüsüne doğru çıkar
            mover.move('atp', [{ x: LR_ATP_SPOT.x, y: LR_ATP_SPOT.y }, { x: 850, y: LR_TO_CALVIN_Y }, { x: 1040, y: LR_TO_CALVIN_Y }], 2200, { fadeOut: 500 });
        }
    });
}

function makeNADPH() {
    const mover = lr.mover;
    // NADP⁺ + 2e⁻ + H⁺ → NADPH
    mover.move('nadp', [{ x: 985, y: 410 }, { x: 900, y: 420 }, { x: LR_NADPH_SPOT.x - 8, y: LR_NADPH_SPOT.y }], 800, {
        onDone: () => {
            const proton = mover.items.find(item => item.waitingProton && !item.removed);
            if (proton) {
                lr.protonsWaiting -= 1;
                mover.remove(proton);
            }
            mover.flash(LR_NADPH_SPOT.x, LR_NADPH_SPOT.y, 34);
            // NADPH sağa, Calvin döngüsüne doğru çıkar
            mover.move('nadph', [{ x: LR_NADPH_SPOT.x, y: LR_NADPH_SPOT.y }, { x: 870, y: LR_TO_CALVIN_Y + 2 }, { x: 1040, y: LR_TO_CALVIN_Y + 2 }], 2200, { fadeOut: 500 });
        }
    });
    // Fazla bekleyen H⁺ ortamda kalır (sönerek)
    for (const item of mover.items) {
        if (item.waitingProton && lr.protonsWaiting > 1) {
            item.waitingProton = false;
            item.fadeOut = 600;
            item.keep = false;
            lr.protonsWaiting -= 1;
        }
    }
}

// ---------- Güncelleme ----------

function updateLightScene(realDelta) {
    const deltaTime = realDelta * LR_TIME_SCALE;
    const activity = state.lightReactionRate / MAX_LIGHT_PRODUCTION;
    // Işık varken ETS sürekli çalışır: önceki elektron çifti merdivenin üçte birini geçince
    // yenisi yola çıkar (hız ışık tepkimelerine bağlı)
    if (activity > 0.02) lr.timer += deltaTime / 1000 * (0.3 + 0.35 * activity);
    const electronsBusy = lr.mover.items.some(item => !item.done && item.node.classList.contains('mol-electron') && item.progress < 0.33);
    if (lr.timer >= 1 && !electronsBusy) {
        lr.timer = 0;
        startLightReaction();
    }
    lr.mover.update(deltaTime);

    const light = state.sunIntensity;
    lr.sun.style.opacity = light > 0.01 ? '1' : '0.25';
    lr.lightArrow.style.opacity = light > 0.01 ? (0.35 + 0.65 * light).toFixed(2) : '0.15';
    lr.lightArrow.style.stroke = state.lightColor === 'white' ? '' : lightColorInfo().beam;
    lr.status.textContent = light <= 0.01 ? 'Işık yok: klorofil uyarılmıyor, su parçalanmıyor'
        : state.co2Uptake < 0.15 ? 'Stoma kapalı, Calvin yavaş: ADP ve NADP⁺ azaldı, tepkimeler yavaşladı' : '';
}

function initLightScene() {
    lr.svg = document.getElementById('scene-light');
    drawLightScene();
}

function resetLightScene() {
    lr.mover.clear();
    lr.oxygenWaiting = null;
    lr.protonsWaiting = 0;
    lr.timer = 0.7;
}
