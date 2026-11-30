// scene-outdoor.js — Sahne 1: bitki, kök, toprak, gökyüzü, güneş
// Su (mavi daire) ve mineraller (turuncu kare: Mg, N) kökten girip gövdedeki
// ksilemden yaprağa taşınır. Ana döngü main.js'te; bu dosya her karede
// updateOutdoorScene(deltaTime) ile güncellenir.

const SVG_NS = 'http://www.w3.org/2000/svg';
const GROUND_Y = 448;

// Gövde ve kökler sahne koordinatlarında (viewBox 1000 × 700)
const STEM_D = 'M500,452 C 507,380 489,262 500,128';
const PRIMARY_ROOT_D = 'M500,452 C 497,530 507,602 500,686';
const LATERAL_ROOTS = [
    { d: 'M499,466 C 450,470 390,478 300,512', width: 7 },
    { d: 'M499,466 C 552,471 615,480 705,514', width: 7 },
    { d: 'M500,488 C 462,498 418,520 362,566', width: 6.5 },
    { d: 'M500,488 C 542,500 590,522 640,566', width: 6.5 },
    { d: 'M501,536 C 470,552 432,586 404,644', width: 6 },
    { d: 'M501,536 C 536,554 572,592 598,648', width: 6 },
    { d: 'M503,596 C 482,616 458,646 444,684', width: 5 },
    { d: 'M503,596 C 526,618 548,650 562,688', width: 5 }
];

// t: gövde boyunca konum (0 = toprak, 1 = uç) · angle: derece · size: ölçek
const LEAVES = [
    { t: 0.36, angle: 196, size: 1.05 },
    { t: 0.46, angle: -14, size: 1.1 },
    { t: 0.59, angle: 206, size: 1.0 },
    { t: 0.69, angle: -26, size: 0.95 },
    { t: 0.80, angle: 216, size: 0.8 },
    { t: 0.88, angle: -38, size: 0.75 },
    { t: 0.985, angle: -104, size: 0.5 },
    { t: 0.985, angle: -72, size: 0.45 }
];

// Yaprak yerel koordinatları: sap 0→40, ayası 40→210, x ekseni boyunca
const LEAF_BLADE_D = 'M40,0 C 75,-50 155,-60 210,0 C 155,60 75,50 40,0 Z';
const leafHalfWidth = x => 41 * Math.sin(Math.PI * Math.min(Math.max((x - 40) / 170, 0), 1));

const DROPLET_SPEED = 85;       // birim / saniye (kök, gövde, yaprak)
const SOAK_SPEED = 32;          // topraktan köke sızma hızı
const SPAWN_INTERVAL = 320;     // ms
const MAX_DROPLETS = 32;
const MINERAL_EVERY = 5;        // her 5 parçacıktan biri mineral (Mg ya da N)

const droplets = [];
const soilWater = [];
let spawnCount = 0;
const clouds = [];
let rootEntries = [];
let stemPath = null;

// ---------- Yardımcılar ----------

function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    if (parent) parent.appendChild(node);
    return node;
}

// Sahne her açılışta aynı görünsün diye tohumlu rastgele sayı
function seededRandom(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function nearestLength(path, point) {
    const total = path.getTotalLength();
    let best = 0;
    let bestDist = Infinity;
    for (let len = 0; len <= total; len += 1.5) {
        const p = path.getPointAtLength(len);
        const dist = (p.x - point.x) ** 2 + (p.y - point.y) ** 2;
        if (dist < bestDist) {
            bestDist = dist;
            best = len;
        }
    }
    return best;
}

// ---------- Çizim ----------

// ---------- Gökyüzü: güneş yayı, gökyüzü rengi, gece ----------

// Güneşin (gündüz) ve ayın (gece) izlediği yay: sol ufuk = doğu, sağ ufuk = batı
// Yay sola ve sağa geniş: sabah/akşam güneşi inek ve stoma büyütecinin üstüne binmesin
const SKY_ARC = { cx: 500, cy: 440, rx: 560, ry: 465 };

// Gökyüzü renkleri güneşin yüksekliğine göre: [üst, orta, ufuk]
const SKY_KEYS = [
    { elevation: -0.25, colors: ['#0b1a3a', '#16284f', '#22345e'] },
    { elevation: 0, colors: ['#3c4c86', '#b77a8a', '#f39a63'] },
    { elevation: 0.3, colors: ['#6aaee3', '#bfe0f2', '#ffe2b8'] },
    { elevation: 0.65, colors: ['#7fc4ef', '#c9e9fa', '#eef8fd'] }
];

// Işık huzmelerinin ulaştığı yaprak bölgeleri
const BEAM_TARGETS = [{ x: 400, y: 250 }, { x: 500, y: 140 }, { x: 610, y: 290 }];

let sky = null;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function arcPoint(fraction) {
    const angle = Math.PI * fraction;
    return {
        x: SKY_ARC.cx - SKY_ARC.rx * Math.cos(angle),
        y: SKY_ARC.cy - SKY_ARC.ry * Math.sin(angle)
    };
}

// Yay üzerindeki konum (0 = doğu ufku, 1 = batı ufku); 0–1 dışı ufkun altıdır
const sunFraction = hour => (hour - 6) / 12;
const moonFraction = hour => ((((hour - 18) % 24) + 24) % 24) / 12;

function mixColor(a, b, t) {
    const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    const parts = [0, 1, 2].map(i => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t));
    return `rgb(${parts.join(',')})`;
}

function skyColorsFor(elevation) {
    if (elevation <= SKY_KEYS[0].elevation) return SKY_KEYS[0].colors;
    for (let i = 0; i < SKY_KEYS.length - 1; i++) {
        const from = SKY_KEYS[i];
        const to = SKY_KEYS[i + 1];
        if (elevation <= to.elevation) {
            const t = (elevation - from.elevation) / (to.elevation - from.elevation);
            return from.colors.map((color, k) => mixColor(color, to.colors[k], t));
        }
    }
    return SKY_KEYS[SKY_KEYS.length - 1].colors;
}

// Bulutlu gökyüzü: renkler griye kayar
const OVERCAST = ['#7f8b96', '#a9b3bc', '#c6ccd2'];

function skyColorsNow(elevation) {
    const clear = skyColorsFor(elevation);
    const cloud = state.cloudCover * 0.75;
    if (cloud < 0.01) return clear;
    const toHex = color => color.startsWith('#') ? color
        : '#' + color.match(/\d+/g).map(n => Number(n).toString(16).padStart(2, '0')).join('');
    return clear.map((color, i) => mixColor(toHex(color), OVERCAST[i], cloud));
}

function drawSky() {
    const sunRays = document.getElementById('sun-rays');
    for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const inner = i % 2 ? 56 : 54;
        const outer = i % 2 ? 70 : 82;
        el('line', {
            class: 'sun-ray',
            x1: (Math.cos(angle) * inner).toFixed(1), y1: (Math.sin(angle) * inner).toFixed(1),
            x2: (Math.cos(angle) * outer).toFixed(1), y2: (Math.sin(angle) * outer).toFixed(1)
        }, sunRays);
    }

    const { cx, cy, rx, ry } = SKY_ARC;
    document.getElementById('sun-arc').setAttribute('d', `M${cx - rx},${cy} A${rx},${ry} 0 0,1 ${cx + rx},${cy}`);

    const starLayer = document.getElementById('stars');
    const random = seededRandom(53);
    const starList = [];
    for (let i = 0; i < 48; i++) {
        const node = el('circle', {
            class: 'star',
            cx: (random() * 1000).toFixed(1),
            cy: (-75 + random() * 400).toFixed(1),
            r: (0.8 + random() * 1.4).toFixed(1)
        }, starLayer);
        starList.push({ node, phase: random() * 6.3 });
    }

    const beamLayer = document.getElementById('light-beams');
    // Her huzme iki parça: güneşten filtreye beyaz, filtreden yaprağa filtrenin renginde
    const beamList = BEAM_TARGETS.map(target => ({
        target,
        before: el('line', { class: 'light-beam' }, beamLayer),
        node: el('line', { class: 'light-beam' }, beamLayer)
    }));
    const filter = el('g', { id: 'light-filter' });
    document.getElementById('scene').insertBefore(filter, document.getElementById('leaf-layer'));
    const filterGlass = el('rect', { class: 'filter-glass', x: -14, y: -52, width: 28, height: 104, rx: 6 }, filter);
    const filterName = el('text', { class: 'label filter-label', y: 0 });
    const filterNote = el('text', { class: 'label filter-note', y: 0 });
    document.getElementById('label-layer').append(filterName, filterNote);

    sky = {
        stops: ['sky-top', 'sky-mid', 'sky-bottom'].map(id => document.getElementById(id)),
        sun: document.getElementById('sun'),
        sunCore: document.getElementById('sun-core'),
        sunRays,
        moon: document.getElementById('moon'),
        starLayer,
        stars: starList,
        beamLayer,
        beams: beamList,
        filter, filterGlass, filterName, filterNote,
        nightShade: document.getElementById('night-shade')
    };

    makeDraggableSkyBody(sky.sun, sunFraction, f => 6 + 12 * f);
    makeDraggableSkyBody(sky.moon, moonFraction, f => 18 + 12 * f);
}

function placeSkyBody(node, fraction) {
    const visible = fraction > -0.1 && fraction < 1.1;
    node.style.display = visible ? '' : 'none';
    if (!visible) return null;
    const point = arcPoint(fraction);
    node.setAttribute('transform', `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
    return point;
}

function updateSkyLighting(time) {
    const hour = state.sunHour;
    const elevation = sunElevation(hour);
    const darkness = clamp((0.15 - elevation) / 0.35, 0, 1);

    skyColorsNow(elevation).forEach((color, i) => sky.stops[i].setAttribute('stop-color', color));
    sky.nightShade.setAttribute('opacity', (darkness * 0.42).toFixed(3));

    sky.starLayer.setAttribute('opacity', darkness.toFixed(3));
    if (darkness > 0) {
        for (const star of sky.stars) {
            star.node.setAttribute('opacity', (0.55 + 0.45 * Math.sin(time * 0.002 + star.phase)).toFixed(2));
        }
    }

    const sunPoint = placeSkyBody(sky.sun, sunFraction(hour));
    placeSkyBody(sky.moon, moonFraction(hour));
    // Ufka yakın güneş turuncu, yükseldikçe sarı; bulut kapatınca solgunlaşır
    sky.sunCore.setAttribute('fill', mixColor('#ff7a2e', '#ffd54a', clamp(elevation / 0.4, 0, 1)));
    sky.sun.style.opacity = (1 - 0.55 * state.cloudCover).toFixed(2);
    // Yağmurda gökteki beyaz bulutlar da koyulaşır
    document.getElementById('clouds').style.filter = state.cloudCover > 0.01
        ? `brightness(${(1 - 0.3 * state.cloudCover).toFixed(2)})` : '';
    sky.sunRays.setAttribute('transform', `rotate(${((time * 0.006) % 360).toFixed(1)})`);
    sky.sun.setAttribute('aria-valuenow', hour.toFixed(2));
    sky.moon.setAttribute('aria-valuenow', hour.toFixed(2));

    // Işık huzmeleri: şiddet arttıkça daha belirgin, gece yok
    const intensity = state.sunIntensity;
    const visible = sunPoint && intensity > 0.01;
    const color = lightColorInfo();
    const filtered = state.lightColor !== 'white';
    sky.beamLayer.style.display = visible ? '' : 'none';
    sky.filter.style.display = visible && filtered ? '' : 'none';
    sky.filterName.style.display = visible && filtered ? '' : 'none';
    sky.filterNote.style.display = visible && filtered ? '' : 'none';
    if (visible) {
        sky.beamLayer.setAttribute('opacity', (0.15 + intensity * 0.5).toFixed(3));
        // Filtre güneşten ortadaki huzme yönünde 120 birim ötede, huzmeye dik durur
        const mid = BEAM_TARGETS[1];
        const angle = Math.atan2(mid.y - sunPoint.y, mid.x - sunPoint.x);
        const glass = { x: sunPoint.x + Math.cos(angle) * 120, y: sunPoint.y + Math.sin(angle) * 120 };
        for (const beam of sky.beams) {
            const dx = beam.target.x - sunPoint.x;
            const dy = beam.target.y - sunPoint.y;
            const length = Math.hypot(dx, dy) || 1;
            const start = { x: sunPoint.x + dx / length * 60, y: sunPoint.y + dy / length * 60 };
            const cut = filtered ? { x: sunPoint.x + dx / length * 120, y: sunPoint.y + dy / length * 120 } : start;
            for (const [line, a, b] of [[beam.before, start, cut], [beam.node, cut, beam.target]]) {
                line.setAttribute('x1', a.x.toFixed(1));
                line.setAttribute('y1', a.y.toFixed(1));
                line.setAttribute('x2', b.x.toFixed(1));
                line.setAttribute('y2', b.y.toFixed(1));
                line.setAttribute('stroke-dashoffset', (-time * 0.05).toFixed(1));
            }
            beam.node.style.stroke = color.beam;
        }
        if (filtered) {
            sky.filter.setAttribute('transform', `translate(${glass.x.toFixed(1)} ${glass.y.toFixed(1)}) rotate(${(angle * 180 / Math.PI).toFixed(1)})`);
            sky.filterGlass.style.fill = color.beam;
            const labelY = glass.y + 72;
            sky.filterName.setAttribute('x', glass.x.toFixed(1));
            sky.filterName.setAttribute('y', labelY.toFixed(1));
            sky.filterName.textContent = `${color.name} filtre`;
            sky.filterNote.setAttribute('x', glass.x.toFixed(1));
            sky.filterNote.setAttribute('y', (labelY + 20).toFixed(1));
            sky.filterNote.textContent = color.note;
        }
    }
}

// ---------- Güneşi / ayı sürükleme ----------

function svgPointFromEvent(event) {
    const svg = document.getElementById('scene');
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
}

// İmlecin yay üzerindeki karşılığı (0–1); ufkun altına inen imleç en yakın ufukta kalır
function arcFractionAt(point) {
    const cos = (SKY_ARC.cx - point.x) / SKY_ARC.rx;
    const sin = Math.max(0, (SKY_ARC.cy - point.y) / SKY_ARC.ry);
    return Math.atan2(sin, cos) / Math.PI;
}

function setSunHour(hour) {
    state.sunHour = ((hour % 24) + 24) % 24;
    updateControls();
}

function makeDraggableSkyBody(node, fractionOf, hourFromFraction) {
    node.addEventListener('pointerdown', event => {
        event.preventDefault();
        node.setPointerCapture(event.pointerId);
        node.classList.add('dragging');
    });
    node.addEventListener('pointermove', event => {
        if (!node.hasPointerCapture(event.pointerId)) return;
        setSunHour(hourFromFraction(arcFractionAt(svgPointFromEvent(event))));
    });
    const endDrag = () => node.classList.remove('dragging');
    node.addEventListener('pointerup', endDrag);
    node.addEventListener('pointercancel', endDrag);

    // Klavye: ok tuşlarıyla çeyrek saat
    node.addEventListener('keydown', event => {
        const step = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25 }[event.key];
        if (!step) return;
        event.preventDefault();
        setSunHour(hourFromFraction(clamp(fractionOf(state.sunHour) + step / 12, 0, 1)));
    });
}

function setupClouds() {
    document.querySelectorAll('.cloud').forEach(node => {
        clouds.push({
            node,
            x: Number(node.dataset.x),
            y: Number(node.dataset.y),
            speed: Number(node.dataset.speed),
            scale: Number(node.dataset.scale || 1)
        });
    });
}

function drawSoil() {
    const random = seededRandom(7);
    const texture = document.getElementById('soil-texture');
    for (let i = 0; i < 90; i++) {
        el('ellipse', {
            class: i % 3 ? 'soil-speck' : 'soil-speck light',
            cx: (random() * 1000).toFixed(1),
            cy: (GROUND_Y + 14 + random() * 240).toFixed(1),
            rx: (1.5 + random() * 3).toFixed(1),
            ry: (1 + random() * 2).toFixed(1)
        }, texture);
    }
    for (let i = 0; i < 9; i++) {
        const x = 40 + random() * 920;
        if (Math.abs(x - 500) < 60) continue;
        el('ellipse', {
            class: 'pebble',
            cx: x.toFixed(1),
            cy: (GROUND_Y + 30 + random() * 210).toFixed(1),
            rx: (6 + random() * 8).toFixed(1),
            ry: (4 + random() * 5).toFixed(1)
        }, texture);
    }

    const grass = document.getElementById('grass');
    for (let x = 6; x < 1000; x += 17 + random() * 10) {
        if (Math.abs(x - 500) < 22) continue;
        for (let blade = -1; blade <= 1; blade++) {
            const height = 9 + random() * 10;
            const lean = blade * 4 + (random() - 0.5) * 4;
            el('path', {
                class: 'grass-blade',
                d: `M${x.toFixed(1)},${GROUND_Y} q${(lean / 2).toFixed(1)},${(-height / 2).toFixed(1)} ${lean.toFixed(1)},${(-height).toFixed(1)}`
            }, grass);
        }
    }
}

function drawRoots() {
    const layer = document.getElementById('root-layer');
    const random = seededRandom(19);
    const roots = [{ d: PRIMARY_ROOT_D, width: 12 }].concat(LATERAL_ROOTS);

    // Her kökün yanına ince yan kökçükler ve uca yakın emici tüyler
    const extras = el('g', {}, layer);
    const outlines = el('g', {}, layer);
    const bodies = el('g', {}, layer);
    const xylem = el('g', {}, layer);

    roots.forEach((root, index) => {
        el('path', { class: 'root-outline', d: root.d, 'stroke-width': root.width + 3 }, outlines);
        const body = el('path', { class: 'root-body', d: root.d, 'stroke-width': root.width }, bodies);
        el('path', { class: 'root-xylem', d: root.d }, xylem);

        const total = body.getTotalLength();
        for (const fraction of [0.42, 0.72]) {
            const p = body.getPointAtLength(total * fraction);
            const q = body.getPointAtLength(total * fraction + 2);
            const tx = (q.x - p.x) / 2;
            const ty = (q.y - p.y) / 2;
            const side = (index + (fraction > 0.5 ? 1 : 0)) % 2 ? 1 : -1;
            const nx = -ty * side;
            const ny = Math.abs(tx) * 0.6 + 0.4;
            const len = 22 + random() * 18;
            const end = { x: p.x + (nx + tx * 0.6) * len, y: p.y + (ny + ty * 0.6) * len };
            el('path', {
                class: 'rootlet',
                d: `M${p.x.toFixed(1)},${p.y.toFixed(1)} Q${(p.x + nx * len * 0.5).toFixed(1)},${(p.y + ny * len * 0.6).toFixed(1)} ${end.x.toFixed(1)},${end.y.toFixed(1)}`
            }, extras);
        }
        for (let h = 0; h < 10; h++) {
            const at = total * (0.8 + random() * 0.17);
            const p = body.getPointAtLength(at);
            const q = body.getPointAtLength(Math.min(at + 2, total));
            const tx = (q.x - p.x) / 2;
            const ty = (q.y - p.y) / 2;
            const side = h % 2 ? 1 : -1;
            const len = root.width / 2 + 5 + random() * 4;
            el('line', {
                class: 'root-hair',
                x1: p.x.toFixed(1), y1: p.y.toFixed(1),
                x2: (p.x - ty * side * len).toFixed(1), y2: (p.y + tx * side * len).toFixed(1)
            }, extras);
        }

        root.path = body;
        root.length = total;
    });

    const primary = roots[0];
    rootEntries = roots.map((root, index) => ({
        path: root.path,
        length: root.length,
        primary: index === 0 ? null : primary,
        branchLength: index === 0 ? 0 : nearestLength(primary.path, root.path.getPointAtLength(0))
    }));
}

function drawStem() {
    const layer = document.getElementById('stem-layer');
    el('path', { class: 'stem-outline', d: STEM_D }, layer);
    stemPath = el('path', { class: 'stem-body', d: STEM_D }, layer);
    el('path', { class: 'stem-xylem', d: STEM_D }, layer);
    const top = stemPath.getPointAtLength(stemPath.getTotalLength());
    el('circle', { class: 'stem-bud', cx: top.x, cy: top.y, r: 10 }, layer);
}

const LEAF_BLADE_MID = 125;   // yaprak ayasının ortası (yaprak koordinatı; aya ~40–205)
const LEAF_DIVE_ZOOM = 20;    // bitki → yaprak dalışı biraz daha derin (genel ZOOM_FACTOR 14)
const LABELED_LEAF = 1;       // "Yaprak · içini görmek için dokun" etiketinin altındaki yaprak

// Dokunulan nokta değil, yaprak ayasının ortası hedeflenir (sapa / gövdeye yakın
// dokununca gövdeye dalınmasın). Konum çubuğundan gelince etiketli yaprağa dalınır.
function leafDiveOptions(leaf = LEAVES[LABELED_LEAF]) {
    return {
        origin: sceneToScreen(document.getElementById('scene'), leafPoint(leaf, LEAF_BLADE_MID)),
        target: { x: 400, y: 320 },
        zoom: LEAF_DIVE_ZOOM
    };
}

function diveIntoLeaf(leaf) {
    selectScene('leaf', leafDiveOptions(leaf));
}

function drawLeaves() {
    const layer = document.getElementById('leaf-layer');
    const stemLength = stemPath.getTotalLength();
    LEAVES.forEach((leaf, index) => {
        leaf.stemLength = stemLength * leaf.t;
        leaf.junction = stemPath.getPointAtLength(leaf.stemLength);
        leaf.phase = index * 1.7;
        leaf.currentAngle = leaf.angle;

        const group = el('g', { class: 'leaf' }, layer);
        // Yaprağa dokununca yaprak kesitine yakınlaşılır
        group.addEventListener('click', () => diveIntoLeaf(leaf));
        el('line', { class: 'petiole', x1: 0, y1: 0, x2: 44, y2: 0 }, group);
        el('path', { class: 'leaf-blade', d: LEAF_BLADE_D }, group);
        for (let k = 1; k <= 5; k++) {
            const x = 40 + k * 27;
            const tipX = x + 22;
            const tipY = leafHalfWidth(tipX) * 0.78;
            el('line', { class: 'leaf-vein', x1: x, y1: 0, x2: tipX, y2: tipY.toFixed(1) }, group);
            el('line', { class: 'leaf-vein', x1: x, y1: 0, x2: tipX, y2: (-tipY).toFixed(1) }, group);
        }
        el('line', { class: 'leaf-midrib', x1: 40, y1: 0, x2: 202, y2: 0 }, group);
        leaf.group = group;
    });
    updateLeaves(0);
}

function drawSoilWater() {
    const layer = document.getElementById('soil-water-layer');
    const random = seededRandom(31);
    const spots = [];
    // "Topraktaki su" etiketinin yanında küçük bir grup
    for (const [x, y] of [[70, 622], [104, 636], [140, 618], [176, 640], [214, 626]]) spots.push({ x, y });
    // Etiket bölgeleri boş kalsın: "Topraktaki su", "Mineraller" + notu, "Kök"
    const isFree = (x, y) => !(x < 280 && y > 570) && !(x > 740 && y > 588) &&
        !(x > 600 && x < 670 && y > 580 && y < 615);
    while (spots.length < 26) {
        const x = 30 + random() * 940;
        const y = GROUND_Y + 22 + random() * 225;
        if (isFree(x, y)) spots.push({ x, y });
    }
    spots.forEach((spot, index) => {
        const node = createDropletNode(layer);
        soilWater.push({ node, x: spot.x, y: spot.y, phase: index * 0.9, water: true });
    });

    // Topraktaki mineraller: "Mineraller (Mg, N)" etiketinin yanında bir grup + dağınık birkaç tane
    const minerals = [[790, 662, 'Mg'], [828, 676, 'N'], [866, 660, 'N'], [904, 674, 'Mg']];
    while (minerals.length < 12) {
        const x = 30 + random() * 940;
        const y = GROUND_Y + 30 + random() * 215;
        if (isFree(x, y) && Math.abs(x - 500) > 40) minerals.push([x, y, minerals.length % 2 ? 'N' : 'Mg']);
    }
    minerals.forEach(([x, y, symbol], index) => {
        const node = createMineralNode(layer, symbol);
        soilWater.push({ node, x, y, phase: index * 1.3 + 0.5, mineral: true });
    });

    // Kuraklıkta biriken mineraller: su azalınca mineraller toprakta kalır, kök alamaz,
    // derişimleri artar. Toprak kurudukça bunlar sırayla görünür.
    const extra = [];
    while (extra.length < 16) {
        const x = 30 + random() * 940;
        const y = GROUND_Y + 25 + random() * 220;
        if (isFree(x, y) && Math.abs(x - 500) > 40) extra.push([x, y, extra.length % 2 ? 'Mg' : 'N']);
    }
    extra.forEach(([x, y, symbol], index) => {
        const node = createMineralNode(layer, symbol);
        soilWater.push({ node, x, y, phase: index * 0.7, mineral: true, accumulated: index });
    });
}

function createDropletNode(parent) {
    const node = el('g', { class: 'droplet' }, parent);
    el('circle', { class: 'droplet-body', r: 6 }, node);
    el('circle', { class: 'droplet-shine', cx: -2, cy: -2, r: 1.8 }, node);
    return node;
}

function createMineralNode(parent, symbol) {
    const node = el('g', { class: 'mineral' }, parent);
    el('rect', { class: 'mineral-body', x: -9, y: -9, width: 18, height: 18, rx: 3 }, node);
    const text = el('text', { class: 'mineral-text', y: 0.5 }, node);
    text.textContent = symbol;
    return node;
}

function setupMineralInfo() {
    const label = document.getElementById('mineral-label');
    const card = document.getElementById('mineral-info');
    const toggle = () => {
        const open = card.hasAttribute('hidden');
        card.toggleAttribute('hidden', !open);
        label.setAttribute('aria-expanded', String(open));
    };
    label.addEventListener('click', toggle);
    card.addEventListener('click', toggle);
    label.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
        }
    });
}

// ---------- Su damlacığı yolu ----------
// Bir damlacık sırayla segmentleri izler:
// toprak → kökün emici bölgesi → (yan kök →) ana kök → gövde (ksilem) → yaprak damarı

function leafPoint(leaf, x) {
    const radians = leaf.currentAngle * Math.PI / 180;
    const distance = x * leaf.size;
    return {
        x: leaf.junction.x + Math.cos(radians) * distance,
        y: leaf.junction.y + Math.sin(radians) * distance
    };
}

function lineSegment(a, b, speed) {
    return { kind: 'line', a, b, speed, length: Math.hypot(b.x - a.x, b.y - a.y) };
}

function pathSegment(path, from, to) {
    return { kind: 'path', path, from, to, speed: DROPLET_SPEED, length: Math.abs(to - from) };
}

function leafSegment(leaf, from, to) {
    return { kind: 'leaf', leaf, from, to, speed: DROPLET_SPEED * 0.8, length: (to - from) * leaf.size };
}

function pointOnSegment(segment, distance) {
    const f = segment.length ? Math.min(distance / segment.length, 1) : 1;
    if (segment.kind === 'path') {
        return segment.path.getPointAtLength(segment.from + (segment.to - segment.from) * f);
    }
    if (segment.kind === 'leaf') {
        return leafPoint(segment.leaf, segment.from + (segment.to - segment.from) * f);
    }
    return {
        x: segment.a.x + (segment.b.x - segment.a.x) * f,
        y: segment.a.y + (segment.b.y - segment.a.y) * f
    };
}

function pickRoot() {
    const total = rootEntries.reduce((sum, root) => sum + root.length, 0);
    let pick = Math.random() * total;
    for (const root of rootEntries) {
        pick -= root.length;
        if (pick <= 0) return root;
    }
    return rootEntries[0];
}

function spawnDroplet() {
    const root = pickRoot();
    // Su, kök ucuna yakın emici tüy bölgesinden girer
    const entryLength = root.length * (0.8 + Math.random() * 0.17);
    const entry = root.path.getPointAtLength(entryLength);
    const angle = Math.random() * Math.PI * 2;
    const distance = 20 + Math.random() * 22;
    const start = {
        x: entry.x + Math.cos(angle) * distance,
        y: Math.max(GROUND_Y + 16, entry.y + Math.sin(angle) * distance)
    };
    const leaf = LEAVES[Math.floor(Math.random() * LEAVES.length)];

    const segments = [
        lineSegment(start, entry, SOAK_SPEED),
        pathSegment(root.path, entryLength, 0)
    ];
    if (root.primary) segments.push(pathSegment(root.primary.path, root.branchLength, 0));
    segments.push(pathSegment(stemPath, 0, leaf.stemLength));
    segments.push(leafSegment(leaf, 0, 120 + Math.random() * 70));

    spawnCount += 1;
    const layer = document.getElementById('droplet-layer');
    const mineral = spawnCount % MINERAL_EVERY === 0
        ? (Math.random() < 0.5 ? 'Mg' : 'N')
        : null;
    const node = mineral ? createMineralNode(layer, mineral) : createDropletNode(layer);
    node.setAttribute('opacity', '0');
    droplets.push({ node, segments, index: 0, position: 0, mineral });
}

function onParticleReachedLeaf(particle) {
    if (particle.mineral === 'Mg') state.mineral_Mg += 1;
    else if (particle.mineral === 'N') state.mineral_N += 1;
    else state.su_yaprak += 1;
}

function updateDroplets(deltaTime) {
    for (let i = droplets.length - 1; i >= 0; i--) {
        const droplet = droplets[i];
        let segment = droplet.segments[droplet.index];
        droplet.position += segment.speed * state.waterFlow * deltaTime / 1000;

        while (segment && droplet.position >= segment.length) {
            droplet.position -= segment.length;
            droplet.index += 1;
            segment = droplet.segments[droplet.index];
        }
        if (!segment) {
            onParticleReachedLeaf(droplet);
            droplet.node.remove();
            droplets.splice(i, 1);
            continue;
        }

        const point = pointOnSegment(segment, droplet.position);
        const progress = segment.length ? droplet.position / segment.length : 1;
        const isLast = droplet.index === droplet.segments.length - 1;
        let opacity = 1;
        if (droplet.index === 0) opacity = Math.min(1, 0.15 + progress * 1.5);
        if (isLast) opacity = Math.min(1, (1 - progress) / 0.4);
        const scale = segment.kind === 'leaf' ? 0.8 : 1;

        droplet.node.setAttribute('transform',
            `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) scale(${scale})`);
        droplet.node.setAttribute('opacity', opacity.toFixed(2));
    }
}

// ---------- Toprak nemi, yağmur, yaprağın su durumu (Aşama 4) ----------

// Toprak renkleri nemine göre [üst, orta, alt]: kuru (gri-kahve) → normal → çok ıslak (koyu)
const SOIL_KEYS = [
    { moisture: 0, colors: ['#c2ab8c', '#a99275', '#8b775e'] },
    { moisture: 0.6, colors: ['#8a5d3a', '#6b4429', '#4a2e1a'] },
    { moisture: 1, colors: ['#5f3d24', '#4b2f1b', '#382212'] }
];
const RAIN_CLOUD_HOME = { x: 880, y: -50 };
const RAIN_CLOUD_OVER_PLANT = { x: 560, y: -30 };

let weather = null;

function colorsAt(keys, value) {
    if (value <= keys[0].moisture) return keys[0].colors;
    for (let i = 0; i < keys.length - 1; i++) {
        const from = keys[i];
        const to = keys[i + 1];
        if (value <= to.moisture) {
            const t = (value - from.moisture) / (to.moisture - from.moisture);
            return from.colors.map((color, k) => mixColor(color, to.colors[k], t));
        }
    }
    return keys[keys.length - 1].colors;
}

function drawWeather() {
    // Kuru toprak çatlakları: yüzeyden aşağı zikzaklar
    const cracks = document.getElementById('soil-cracks');
    const random = seededRandom(71);
    for (let i = 0; i < 16; i++) {
        let x = 20 + i * 62 + random() * 30;
        if (Math.abs(x - 500) < 45) continue;
        let y = GROUND_Y + 2;
        let d = `M${x.toFixed(1)},${y}`;
        const depth = 3 + Math.floor(random() * 3);
        for (let k = 0; k < depth; k++) {
            x += (random() - 0.5) * 18;
            y += 9 + random() * 8;
            d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
            if (k === 1) {
                const branchX = (random() > 0.5 ? 1 : -1) * (8 + random() * 8);
                d += ` l${branchX.toFixed(1)},${(6 + random() * 6).toFixed(1)} M${x.toFixed(1)},${y.toFixed(1)}`;
            }
        }
        el('path', { class: 'soil-crack', d }, cracks);
    }

    // Yağmur damlaları
    const rainLayer = document.getElementById('rain');
    const drops = [];
    for (let i = 0; i < 46; i++) {
        drops.push({
            node: el('line', { class: 'rain-drop' }, rainLayer),
            offset: (random() - 0.5) * 250,
            phase: random() * 430
        });
    }

    const cloud = document.getElementById('rain-cloud');
    cloud.addEventListener('click', makeItRain);
    document.getElementById('stoma-lens-body').addEventListener('click',
        event => selectScene('leaf', {     // büyüteçten stomaya yakınlaşılır
            origin: { x: event.clientX, y: event.clientY }, target: { x: STOMATA_X[1], y: 520 }
        }));
    cloud.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            makeItRain();
        }
    });

    weather = {
        cloud,
        cloudX: RAIN_CLOUD_HOME.x,
        cloudY: RAIN_CLOUD_HOME.y,
        rainLayer,
        rainOpacity: 0,
        drops,
        cracks,
        soilStops: ['soil-top', 'soil-mid', 'soil-bottom'].map(id => document.getElementById(id)),
        leafStops: ['leaf-top', 'leaf-bottom'].map(id => document.getElementById(id)),
        grass: document.getElementById('grass'),
        grassBand: document.querySelector('.grass-band'),
        pore: document.getElementById('stoma-pore'),
        guardLeft: document.getElementById('guard-left'),
        guardRight: document.getElementById('guard-right'),
        stomaText: document.getElementById('stoma-text'),
        leader: document.getElementById('stoma-leader'),
        lensCenter: { x: 872, y: 262 }
    };
}

function updateWeather(time, deltaTime) {
    // Bulut yağmur için bitkinin üstüne gelir, yağmur bitince yerine döner
    const target = state.isRaining ? RAIN_CLOUD_OVER_PLANT : RAIN_CLOUD_HOME;
    const follow = Math.min(1, deltaTime / 700);
    weather.cloudX += (target.x - weather.cloudX) * follow;
    weather.cloudY += (target.y - weather.cloudY) * follow;
    weather.cloud.setAttribute('transform', `translate(${weather.cloudX.toFixed(1)} ${weather.cloudY.toFixed(1)})`);
    weather.cloud.classList.toggle('raining', state.isRaining);

    // Yağmur, bulut bitkinin üstüne varınca görünür; bitince yavaşça kesilir
    const arrived = Math.abs(weather.cloudX - RAIN_CLOUD_OVER_PLANT.x) < 40;
    const rainTarget = state.isRaining && arrived ? 1 : 0;
    weather.rainOpacity += (rainTarget - weather.rainOpacity) * Math.min(1, deltaTime / 400);
    weather.rainLayer.style.display = weather.rainOpacity > 0.02 ? '' : 'none';
    if (weather.rainOpacity > 0.02) {
        weather.rainLayer.setAttribute('opacity', weather.rainOpacity.toFixed(2));
        const top = weather.cloudY + 30;
        const span = GROUND_Y - top;
        for (const drop of weather.drops) {
            const y = top + ((drop.phase + time * 0.7) % span);
            const x = weather.cloudX + drop.offset - (y - top) * 0.06;
            drop.node.setAttribute('x1', x.toFixed(1));
            drop.node.setAttribute('y1', y.toFixed(1));
            drop.node.setAttribute('x2', (x - 2).toFixed(1));
            drop.node.setAttribute('y2', Math.min(GROUND_Y, y + 14).toFixed(1));
        }
    }

    // Toprak: üst katman yüzey nemine, derin katmanlar kök bölgesi nemine göre renklenir
    const surface = colorsAt(SOIL_KEYS, state.soilSurfaceMoisture);
    const deep = colorsAt(SOIL_KEYS, state.soilMoisture);
    weather.soilStops[0].setAttribute('stop-color', surface[0]);
    weather.soilStops[1].setAttribute('stop-color', deep[1]);
    weather.soilStops[2].setAttribute('stop-color', deep[2]);
    weather.cracks.setAttribute('opacity', clamp((0.4 - state.soilSurfaceMoisture) / 0.22, 0, 1).toFixed(2));

    const greenness = clamp(state.soilSurfaceMoisture / 0.45, 0, 1);
    weather.grass.style.setProperty('--grass', mixColor('#b9a35a', '#4f8f34', greenness));
    weather.grassBand.style.setProperty('--grass', mixColor('#c4ae68', '#5f9e3f', greenness));

    // Yaprak rengi: turgor kaybında solgun sarımsı yeşil
    const health = state.turgor;
    weather.leafStops[0].setAttribute('stop-color', mixColor('#b8c46c', '#7cc957', health));
    weather.leafStops[1].setAttribute('stop-color', mixColor('#83933f', '#3f9136', health));

    // Stoma büyüteci: bekçi hücreleri su kaybedince birbirine yaklaşır, açıklık kapanır
    const open = state.stomataOpenness;
    const gap = 1 + 8 * open;
    weather.pore.setAttribute('rx', gap.toFixed(1));
    weather.guardLeft.setAttribute('cx', (-(gap + 11)).toFixed(1));
    weather.guardRight.setAttribute('cx', (gap + 11).toFixed(1));
    const guardColor = mixColor('#b9c98d', '#86c45f', open);
    weather.guardLeft.style.fill = guardColor;
    weather.guardRight.style.fill = guardColor;
    weather.stomaText.textContent = open > 0.66 ? 'Stoma açık' : open > 0.2 ? 'Stoma yarı açık' : 'Stoma kapalı';

    const anchor = leafPoint(LEAVES[1], 165);
    const dx = weather.lensCenter.x - anchor.x;
    const dy = weather.lensCenter.y - anchor.y;
    const length = Math.hypot(dx, dy) || 1;
    weather.leader.setAttribute('x1', anchor.x.toFixed(1));
    weather.leader.setAttribute('y1', anchor.y.toFixed(1));
    weather.leader.setAttribute('x2', (weather.lensCenter.x - dx / length * 46).toFixed(1));
    weather.leader.setAttribute('y2', (weather.lensCenter.y - dy / length * 46).toFixed(1));
}

// ---------- İnek, CO₂ ve gece solunumu (Aşama 5) ----------

const COW_FAR_X = 70;            // ineğin ayak ortası: uzak
const COW_NEAR_X = 225;          // ineğin ayak ortası: bitkinin yanında
const CO2_SPEED = 55;            // birim / sn
const BREATH_INTERVAL = 1800;    // ms
const AIR_CO2_INTERVAL = 2600;   // normal havadaki CO₂: arada bir yaprağa yönelen molekül
const NIGHT_CO2_INTERVAL = 1100; // gece solunumla yapraktan çıkan CO₂
const MAX_CO2 = 28;
const CO2_TARGET_LEAVES = [0, 2, 4];     // ineğin tarafındaki (sol) yapraklar
const AIR_TARGET_LEAVES = [0, 1, 2, 3, 4, 5];

let cow = null;
const co2Molecules = [];
let breathTimer = 0;
let airTimer = 0;
let nightTimer = 0;

const cowX = () => COW_FAR_X + (COW_NEAR_X - COW_FAR_X) * state.cowPosition;

function drawCow() {
    const node = document.getElementById('cow');

    // Kısa, tombul bacaklar (gövdenin arkasında)
    const legs = [-36, -18, 20, 36].map((x, index) => {
        const leg = el('g', {}, node);
        el('line', { class: 'cow-leg-outline', x1: 0, y1: 0, x2: 0, y2: 32 }, leg);
        el('line', { class: 'cow-leg', x1: 0, y1: 0, x2: 0, y2: 31 }, leg);
        el('rect', { class: 'cow-hoof', x: -6.5, y: 29, width: 13, height: 9, rx: 3 }, leg);
        return { leg, x, sign: index % 2 ? 1 : -1 };
    });

    // Ucu püsküllü, sallanan kuyruk
    const tail = el('g', { transform: 'translate(-58 -74)' }, node);
    el('path', { class: 'cow-tail', d: 'M0,0 C-14,-6 -22,8 -18,24 C-15,34 -20,42 -22,46' }, tail);
    el('path', { class: 'cow-tuft', d: 'M-22,42 C-32,46 -30,60 -22,62 C-14,60 -12,46 -22,42 Z' }, tail);

    // Tombul gövde + yuvarlak benekler (gövdenin dışına taşmasın diye kırpılır)
    const defs = document.querySelector('#scene defs');
    const clip = el('clipPath', { id: 'cow-body-clip' }, defs);
    el('ellipse', { cx: -4, cy: -64, rx: 58, ry: 33 }, clip);
    // Gövde nefes alıp verirken hafifçe şişip iner
    const torso = el('g', {}, node);
    el('ellipse', { class: 'cow-body', cx: -4, cy: -64, rx: 58, ry: 33 }, torso);
    const spots = el('g', { 'clip-path': 'url(#cow-body-clip)' }, torso);
    for (const [cx, cy, r] of [[-30, -78, 15], [-52, -50, 11], [6, -46, 10], [22, -84, 11], [-6, -70, 5]]) {
        el('circle', { class: 'cow-patch', cx, cy, r }, spots);
    }
    // Meme arkada: arka bacakların (x −36, −18) arasında, karnın altında
    for (const tx of [-33, -27, -21]) el('rect', { class: 'cow-udder', x: tx - 1.8, y: -27, width: 3.6, height: 8, rx: 1.8 }, node);
    el('ellipse', { class: 'cow-udder', cx: -27, cy: -32, rx: 12, ry: 8 }, node);

    // Boyunda tasma ve sarı çan
    el('path', { class: 'cow-collar', d: 'M36,-74 Q50,-62 66,-70' }, node);
    const bell = el('g', { transform: 'translate(51 -63)' }, node);
    el('path', { class: 'cow-bell', d: 'M-7,10 C-7,0 -5,-4 0,-4 C5,-4 7,0 7,10 Z' }, bell);
    el('circle', { class: 'cow-bell-clapper', cx: 0, cy: 11, r: 2.5 }, bell);

    // İri kafa: kulaklar, boynuzlar, perçem, gözler, pembe burun
    const head = el('g', {}, node);
    for (const side of [-1, 1]) {
        const ear = el('g', { transform: `translate(${side * 30} -10) rotate(${side * 22})` }, head);
        el('ellipse', { class: 'cow-ear', cx: side * 8, cy: 0, rx: 16, ry: 8 }, ear);
        el('ellipse', { class: 'cow-ear-inner', cx: side * 9, cy: 0, rx: 10, ry: 4.5 }, ear);
    }
    el('ellipse', { class: 'cow-head', cx: 0, cy: 0, rx: 30, ry: 28 }, head);
    // Boynuzlar: koyu, C harfi gibi kıvrık, uçları yukarı (kalın dipten ince uca)
    for (const side of [-1, 1]) {
        el('path', {
            class: 'cow-horn',
            d: `M${side * 10},-24 C${side * 25},-27 ${side * 28},-41 ${side * 19},-50 ` +
               `C${side * 21},-41 ${side * 18},-33 ${side * 7},-29 Z`
        }, head);
    }
    el('path', { class: 'cow-patch', d: 'M8,-24 C22,-26 30,-12 26,-2 C20,4 10,-2 8,-10 Z' }, head);
    el('path', { class: 'cow-hair', d: 'M-10,-26 q4,-10 10,-4 q4,-10 10,-2 q6,-6 8,2 q-12,6 -28,4 Z' }, head);

    const eyes = [-9, 11].map(cx => {
        const eye = el('g', { transform: `translate(${cx} -6)` }, head);
        const lid = el('g', {}, eye);
        el('ellipse', { class: 'cow-eye-white', rx: 8, ry: 10 }, lid);
        el('circle', { class: 'cow-eye', cx: 2.5, cy: 1.5, r: 5.5 }, lid);
        el('circle', { class: 'cow-eye-shine', cx: 4.5, cy: -1, r: 2 }, lid);
        el('path', { class: 'cow-lash', d: 'M-6,-9 l-3,-4 M-1,-11 l-1,-4 M4,-10 l1,-4' }, eye);
        return lid;
    });

    el('circle', { class: 'cow-blush', cx: -22, cy: 8, r: 5 }, head);
    el('circle', { class: 'cow-blush', cx: 26, cy: 6, r: 4 }, head);
    el('ellipse', { class: 'cow-snout', cx: 8, cy: 15, rx: 25, ry: 15 }, head);
    el('ellipse', { class: 'cow-nostril', cx: -1, cy: 12, rx: 3, ry: 4 }, head);
    el('ellipse', { class: 'cow-nostril', cx: 17, cy: 12, rx: 3, ry: 4 }, head);
    el('path', { class: 'cow-smile', d: 'M0,21 Q8,27 16,21' }, head);

    // İneğin ayağının altında (toprakta) ne işe yaradığını söyleyen not
    const tag = el('text', { class: 'label soil hint cow-tag', x: -55, y: 26 }, node);

    cow = { node, legs, tail, head, eyes, torso, tag, grazeTime: 0, pose: { x: 64, y: -94, angle: 0 },
        haze: document.getElementById('co2-haze') };
    setupCowDragging(node);
}

// Kafa, gövdeye göre (sağa, bitkiye bakar). Otlarken çimene iner.
const COW_HEAD = { x: 64, y: -94 };
const COW_HEAD_GRAZING = { x: 70, y: -40, angle: 28 };
const GRAZE_CYCLE = 9000;        // ms: ~3 sn baş yukarıda, ~5 sn otlar
const COW_NOSTRIL = { x: 30, y: 12 };   // kafaya göre burun deliklerinin önü

// Otlama oranı (0 = baş yukarıda, 1 = baş çimende), yumuşak geçişli
function grazeAmount(t) {
    const phase = t % GRAZE_CYCLE;
    const ramp = 700;
    if (phase < 3000) return 0;
    if (phase < 3000 + ramp) return (phase - 3000) / ramp;
    if (phase < 8000) return 1;
    if (phase < 8000 + ramp) return 1 - (phase - 8000) / ramp;
    return 0;
}

// Burnun sahnedeki yeri (kafa eğilince birlikte iner): CO₂ buradan çıkar
function cowNosePoint() {
    const radians = cow.pose.angle * Math.PI / 180;
    return {
        x: cowX() + cow.pose.x + COW_NOSTRIL.x * Math.cos(radians) - COW_NOSTRIL.y * Math.sin(radians),
        y: GROUND_Y + cow.pose.y + COW_NOSTRIL.x * Math.sin(radians) + COW_NOSTRIL.y * Math.cos(radians)
    };
}

function animateCow(time, walking, deltaTime) {
    // Yürürken bacaklar sallanır, kafa iner kalkar; dururken ara sıra başını eğip otlar
    for (const { leg, x: legX, sign } of cow.legs) {
        const angle = walking ? Math.sin(time * 0.012) * 16 * sign : 0;
        leg.setAttribute('transform', `translate(${legX} -40) rotate(${angle.toFixed(1)})`);
    }
    cow.grazeTime = walking ? 0 : cow.grazeTime + deltaTime;
    const g = walking ? 0 : grazeAmount(cow.grazeTime);
    const bob = walking ? Math.abs(Math.sin(time * 0.012)) * -4 : 0;
    const tilt = walking ? 0 : Math.sin(time * 0.0012) * 4 * (1 - g);
    const chew = g > 0.8 ? Math.sin(time * 0.02) * 2.5 : 0;     // otlarken çiğneme
    cow.pose = {
        x: COW_HEAD.x + (COW_HEAD_GRAZING.x - COW_HEAD.x) * g,
        y: COW_HEAD.y + (COW_HEAD_GRAZING.y - COW_HEAD.y) * g + bob,
        angle: tilt + COW_HEAD_GRAZING.angle * g + chew
    };
    cow.head.setAttribute('transform',
        `translate(${cow.pose.x.toFixed(1)} ${cow.pose.y.toFixed(1)}) rotate(${cow.pose.angle.toFixed(1)})`);

    // Solunum: nefes verirken (CO₂ çıkarken) göğüs iner, nefes alırken şişer
    const breath = -Math.cos(2 * Math.PI * breathTimer / BREATH_INTERVAL);
    cow.torso.setAttribute('transform',
        `translate(-4 -64) scale(${(1 + 0.015 * breath).toFixed(3)} ${(1 + 0.035 * breath).toFixed(3)}) translate(4 64)`);
    cow.tail.setAttribute('transform', `translate(-58 -74) rotate(${(Math.sin(time * 0.003) * 10).toFixed(1)})`);

    // Göz kırpma: ~3,5 sn'de bir, kısa süre
    const blink = (time % 3500) < 140 ? 0.12 : 1;
    for (const lid of cow.eyes) lid.setAttribute('transform', `scale(1 ${blink})`);
}

function setupCowDragging(node) {
    let grabOffset = 0;
    node.addEventListener('pointerdown', event => {
        event.preventDefault();
        node.setPointerCapture(event.pointerId);
        node.classList.add('dragging');
        grabOffset = svgPointFromEvent(event).x - cowX();
    });
    node.addEventListener('pointermove', event => {
        if (!node.hasPointerCapture(event.pointerId)) return;
        const x = svgPointFromEvent(event).x - grabOffset;
        const position = clamp((x - COW_FAR_X) / (COW_NEAR_X - COW_FAR_X), 0, 1);
        state.cowPosition = position;
        state.cowTarget = position;
        updateControls();
    });
    const endDrag = () => node.classList.remove('dragging');
    node.addEventListener('pointerup', endDrag);
    node.addEventListener('pointercancel', endDrag);
    node.addEventListener('keydown', event => {
        const step = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[event.key];
        if (!step) return;
        event.preventDefault();
        state.cowTarget = clamp(state.cowTarget + step, 0, 1);
        updateControls();
    });
}

function createCO2Node() {
    const node = el('g', { class: 'co2' }, document.getElementById('co2-layer'));
    el('circle', { class: 'co2-body', r: 14 }, node);
    const text = el('text', { class: 'co2-text', y: 0.5 }, node);
    text.textContent = 'CO₂';
    return node;
}

// Yaprağa yönelen CO₂: hedef yaprak salındıkça hedef noktası da kayar
function spawnCO2Toward(start, leafIndex, life, faint) {
    if (co2Molecules.length >= MAX_CO2) return;
    const node = createCO2Node();
    if (faint) node.classList.add('faint');
    co2Molecules.push({
        node, x: start.x, y: start.y, age: 0, life,
        phase: 'drift', phaseAge: 0,
        leaf: LEAVES[leafIndex], leafAt: 100 + Math.random() * 50,
        seed: Math.random() * 6.3
    });
}

// Gece: yapraktan dışarı çıkan CO₂ (solunum)
function spawnCO2FromLeaf() {
    if (co2Molecules.length >= MAX_CO2) return;
    const leaf = LEAVES[Math.floor(Math.random() * 6)];
    const start = leafPoint(leaf, 90 + Math.random() * 70);
    const side = Math.cos(leaf.currentAngle * Math.PI / 180) >= 0 ? 1 : -1;
    const node = createCO2Node();
    node.classList.add('respired');
    co2Molecules.push({
        node, x: start.x, y: start.y, age: 0, life: 3600,
        phase: 'out', phaseAge: 0,
        vx: side * (12 + Math.random() * 14), vy: -(22 + Math.random() * 16),
        seed: Math.random() * 6.3
    });
}

function updateCO2(deltaTime) {
    const dt = deltaTime / 1000;
    const nose = cowNosePoint();

    // İneğin solunumu: her nefeste 2 CO₂. Uzaktaysa kısa ömürlü → yolda dağılır
    breathTimer += deltaTime;
    if (breathTimer >= BREATH_INTERVAL) {
        breathTimer = 0;
        for (let i = 0; i < 2; i++) {
            const leafIndex = CO2_TARGET_LEAVES[Math.floor(Math.random() * CO2_TARGET_LEAVES.length)];
            const start = { x: nose.x + 6 + Math.random() * 8, y: nose.y + (Math.random() - 0.5) * 10 };
            spawnCO2Toward(start, leafIndex, 2200 + 6500 * state.cowPosition, false);
        }
    }

    // Normal havadaki CO₂: gündüz arada bir yaprağa doğru gelir
    airTimer += deltaTime;
    if (airTimer >= AIR_CO2_INTERVAL && state.sunIntensity > 0.05) {
        airTimer = 0;
        const leafIndex = AIR_TARGET_LEAVES[Math.floor(Math.random() * AIR_TARGET_LEAVES.length)];
        const target = leafPoint(LEAVES[leafIndex], 120);
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const distance = 140 + Math.random() * 80;
        const start = { x: target.x + Math.cos(angle) * distance * (target.x < 500 ? -1 : 1), y: target.y + Math.sin(angle) * distance };
        spawnCO2Toward(start, leafIndex, 7000, true);
    }

    // Gece (ışık yok): solunumla yapraktan CO₂ çıkar; stomalar büyük ölçüde kapalı olduğu için seyrek
    const darkness = clamp(1 - state.sunIntensity / 0.08, 0, 1);
    nightTimer += deltaTime * darkness;
    if (nightTimer >= NIGHT_CO2_INTERVAL) {
        nightTimer = 0;
        spawnCO2FromLeaf();
    }
    document.getElementById('night-respiration-note').setAttribute('opacity', darkness.toFixed(2));

    for (let i = co2Molecules.length - 1; i >= 0; i--) {
        const m = co2Molecules[i];
        m.age += deltaTime;
        m.phaseAge += deltaTime;
        let opacity = 1;
        let scale = 1;

        if (m.phase === 'drift') {
            const target = leafPoint(m.leaf, m.leafAt);
            const dx = target.x - m.x;
            const dy = target.y - m.y;
            const distance = Math.hypot(dx, dy) || 1;
            if (distance < 12) {
                // Stoma açıksa yaprağa girer, kapalıysa geri seker
                if (state.stomataOpenness > 0.3) {
                    m.phase = 'enter';
                    state.CO2_yaprak += 1;
                } else {
                    m.phase = 'bounce';
                    m.vx = (m.x < 500 ? -1 : 1) * (18 + Math.random() * 14);
                    m.vy = -(26 + Math.random() * 14);
                }
                m.phaseAge = 0;
            } else {
                const wobble = Math.sin(m.age * 0.004 + m.seed) * 14;
                m.x += (dx / distance * CO2_SPEED - dy / distance * wobble) * dt;
                m.y += (dy / distance * CO2_SPEED + dx / distance * wobble) * dt;
                opacity = Math.min(1, m.age / 300, (m.life - m.age) / 700);
                if (m.age >= m.life) opacity = 0;
            }
        }
        if (m.phase === 'enter') {
            const target = leafPoint(m.leaf, m.leafAt);
            m.x += (target.x - m.x) * Math.min(1, deltaTime / 150);
            m.y += (target.y - m.y) * Math.min(1, deltaTime / 150);
            scale = Math.max(0, 1 - m.phaseAge / 450);
            opacity = scale;
        } else if (m.phase === 'bounce' || m.phase === 'out') {
            m.x += m.vx * dt;
            m.y += m.vy * dt;
            const fadeTime = m.phase === 'out' ? m.life : 1300;
            opacity = Math.min(1, m.phaseAge / 300, 1 - m.phaseAge / fadeTime);
        }

        if (opacity <= 0 || scale <= 0) {
            m.node.remove();
            co2Molecules.splice(i, 1);
            continue;
        }
        m.node.setAttribute('transform', `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${scale.toFixed(2)})`);
        m.node.setAttribute('opacity', opacity.toFixed(2));
    }
}

function updateCowScene(time, deltaTime) {
    const x = cowX();
    cow.node.setAttribute('transform', `translate(${x.toFixed(1)} ${GROUND_Y})`);
    cow.node.setAttribute('aria-valuenow', Math.round(state.cowPosition * 100));
    const tagText = state.cowTarget > 0.5 ? '🐄 CO₂ arttı · uzaklaştır ←' : '🐄 Bitkiye sürükle → CO₂ artar';
    if (cow.tag.textContent !== tagText) cow.tag.textContent = tagText;

    animateCow(time, Math.abs(state.cowTarget - state.cowPosition) > 0.002, deltaTime);

    // Gri CO₂ bulutu: inek yaklaştıkça büyür ve yapraklara uzanır; nefes verince kabarır
    const nose = cowNosePoint();
    const reach = state.cowPosition;
    const breath = 1 + 0.07 * Math.cos(2 * Math.PI * breathTimer / BREATH_INTERVAL);
    cow.haze.setAttribute('cx', (nose.x + 40 + 60 * reach).toFixed(1));
    cow.haze.setAttribute('cy', (nose.y - 12 - 20 * reach).toFixed(1));
    cow.haze.setAttribute('rx', ((60 + 80 * reach) * breath).toFixed(1));
    cow.haze.setAttribute('ry', ((38 + 30 * reach) * breath).toFixed(1));
    cow.haze.setAttribute('opacity', (0.35 + 0.55 * reach).toFixed(2));

    updateCO2(deltaTime);
    updateO2(deltaTime);
}

function clearCO2() {
    for (const m of co2Molecules) m.node.remove();
    co2Molecules.length = 0;
    breathTimer = 0;
    airTimer = 0;
    nightTimer = 0;
    for (const m of o2Bubbles) m.node.remove();
    o2Bubbles.length = 0;
    o2Timer = 0;
}

// ---------- O₂ çıkışı ----------
// Fotosentezin ürünü O₂ yapraklardan (stomalardan) havaya çıkar: açık camgöbeği "O₂"
// kabarcıkları yükselip dağılır. Sıklık fotosentez hızına bağlıdır (öğlen sık, akşam seyrek,
// gece hiç yok); yağmur bulutu, kuraklık, yeşil ışık hızı düşürünce O₂ de azalır.
const O2_INTERVAL = 320;      // ms; hız 1 iken iki kabarcık arası (650'de seyrek, fark edilmiyordu)
const O2_MIN_RATE = 0.03;     // bunun altında (gece) O₂ çıkmaz
const MAX_O2 = 22;
const O2_LIFE = 4000;
const o2Bubbles = [];
let o2Timer = 0;
let o2Note = null;            // gündüz O₂ çıkmıyorsa nedenini yazan not

// Gündüz fotosentez durunca kabarcıkların yokluğu da anlatılsın: stoma büyütecinde,
// "Stoma kapalı" yazısının bir satır altında
function updateO2Note(deltaTime) {
    if (!o2Note) {
        // biraz sağda: solda "Yaprak · içini görmek için dokun" yazısının ucuna değmesin
        o2Note = el('text', { class: 'lens-label o2-note', x: 28, y: 94, opacity: 0 }, document.getElementById('stoma-lens-body'));
    }
    const day = state.sunIntensity > 0.1;
    const stopped = day && state.photosynthesisRate < 0.08;
    let text = '';
    if (stopped) {
        // susuzluk: stomalar kapanıyor (kapanması birkaç saniye sürer, o arada da bu yazı)
        const thirsty = state.stomataOpenness < 0.5 || state.limitingFactor === 'water';
        text = thirsty ? 'CO₂ giremez · O₂ çıkamaz' : 'Fotosentez yavaş · O₂ az';
    }
    if (text && o2Note.textContent !== text) o2Note.textContent = text;
    // doğrusal geçiş (~0,4 sn); oransal yaklaşma iki basamağa yuvarlanınca %5-10'da takılıyordu
    const current = Number(o2Note.getAttribute('opacity'));
    const target = stopped ? 1 : 0;
    const step = deltaTime / 400;
    const next = target > current ? Math.min(target, current + step) : Math.max(target, current - step);
    o2Note.setAttribute('opacity', next.toFixed(2));
}

function spawnO2() {
    if (o2Bubbles.length >= MAX_O2) return;
    const leaf = LEAVES[Math.floor(Math.random() * 6)];
    const start = leafPoint(leaf, 110 + Math.random() * 80);
    const side = Math.cos(leaf.currentAngle * Math.PI / 180) >= 0 ? 1 : -1;
    const node = el('g', { class: 'o2' }, document.getElementById('co2-layer'));
    el('circle', { class: 'o2-body', r: 16 }, node);
    el('text', { class: 'o2-text', y: 0.5 }, node).textContent = 'O₂';
    o2Bubbles.push({
        node, x: start.x, y: start.y, age: 0,
        vx: side * (10 + Math.random() * 12), vy: -(30 + Math.random() * 14),
        seed: Math.random() * 6.3
    });
}

function updateO2(deltaTime) {
    updateO2Note(deltaTime);
    const dt = deltaTime / 1000;
    const rate = state.photosynthesisRate;
    if (rate >= O2_MIN_RATE) {
        o2Timer += deltaTime * rate;
        if (o2Timer >= O2_INTERVAL) {
            o2Timer = 0;
            spawnO2();
        }
    }
    for (let i = o2Bubbles.length - 1; i >= 0; i--) {
        const m = o2Bubbles[i];
        m.age += deltaTime;
        if (m.age >= O2_LIFE) {
            m.node.remove();
            o2Bubbles.splice(i, 1);
            continue;
        }
        // kabarcık gibi hafif sağa sola salınarak yükselir
        m.x += (m.vx + Math.sin(m.age * 0.005 + m.seed) * 12) * dt;
        m.y += m.vy * dt;
        const opacity = Math.min(1, m.age / 300, (O2_LIFE - m.age) / 900);
        m.node.setAttribute('transform', `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);
        m.node.setAttribute('opacity', opacity.toFixed(2));
    }
}

// ---------- Canlandırma ----------

function updateLeaves(time) {
    // Turgor kaybında yapraklar aşağı sarkar (sağdakiler saat yönünde, soldakiler tersine)
    const droop = (1 - state.turgor) * 42;
    for (const leaf of LEAVES) {
        const side = Math.cos(leaf.angle * Math.PI / 180) >= 0 ? 1 : -1;
        leaf.currentAngle = leaf.angle + side * droop + Math.sin(time * 0.0009 + leaf.phase) * 1.6;
        leaf.group.setAttribute('transform',
            `translate(${leaf.junction.x.toFixed(1)} ${leaf.junction.y.toFixed(1)}) ` +
            `rotate(${leaf.currentAngle.toFixed(2)}) scale(${leaf.size})`);
    }
}

const ACCUMULATED_MINERALS = 16;

function updateSoilWater(time) {
    // Toprak kurudukça topraktaki su damlaları azalır, mineraller birikir ve kıpırdamaz olur
    const waterDrops = soilWater.filter(drop => drop.water);
    waterDrops.forEach((drop, index) => {
        drop.hidden = (index + 0.5) / waterDrops.length > state.soilMoisture * 1.15;
    });
    const dryness = clamp((0.45 - state.soilMoisture) / 0.4, 0, 1);
    for (const drop of soilWater) {
        if (drop.accumulated !== undefined) {
            drop.hidden = (drop.accumulated + 0.5) / ACCUMULATED_MINERALS > dryness;
        }
    }
    document.getElementById('mineral-note').setAttribute('opacity', dryness.toFixed(2));

    for (const drop of soilWater) {
        drop.node.style.display = drop.hidden ? 'none' : '';
        if (drop.hidden) continue;
        // Çözünmüş hâlde (nemli toprak) hafifçe kıpırdar; kuru toprakta yerinde kalır
        const wiggle = drop.mineral ? 1.5 * (1 - dryness) : 1.5;
        const dx = Math.sin(time * 0.0011 + drop.phase) * wiggle;
        const dy = Math.cos(time * 0.0009 + drop.phase) * wiggle;
        drop.node.setAttribute('transform',
            `translate(${(drop.x + dx).toFixed(1)} ${(drop.y + dy).toFixed(1)}) scale(0.85)`);
    }
}

function updateClouds(deltaTime) {
    for (const cloud of clouds) {
        cloud.x += cloud.speed * deltaTime / 1000;
        if (cloud.x > 1160) cloud.x = -160;
        cloud.node.setAttribute('transform',
            `translate(${cloud.x.toFixed(1)} ${cloud.y}) scale(${cloud.scale})`);
    }
}

// Sahnenin kendi saati: yalnızca animasyon içindir, ön ısıtmayı da kapsar
let sceneTime = 0;
let spawnTimer = 0;

function step(deltaTime) {
    sceneTime += deltaTime;
    updateLeaves(sceneTime);
    spawnTimer += deltaTime * state.waterFlow;
    if (spawnTimer >= SPAWN_INTERVAL && droplets.length < MAX_DROPLETS) {
        spawnTimer = 0;
        spawnDroplet();
    }
    updateDroplets(deltaTime);
}

function renderOutdoor(deltaTime) {
    updateClouds(deltaTime);
    updateSkyLighting(sceneTime);
    updateWeather(sceneTime, deltaTime);
    updateSoilWater(sceneTime);
    updateCowScene(sceneTime, deltaTime);
}

// Açılışta akış boş başlamasın: birkaç saniyeyi önceden çalıştır (stoklara sayılmaz)
function prewarmFlow() {
    const saved = { su: state.su_yaprak, mg: state.mineral_Mg, n: state.mineral_N };
    for (let i = 0; i < 400; i++) step(20);
    state.su_yaprak = saved.su;
    state.mineral_Mg = saved.mg;
    state.mineral_N = saved.n;
    renderOutdoor(0);
}

function initOutdoorScene() {
    drawSky();
    setupClouds();
    drawSoil();
    drawRoots();
    drawStem();
    drawLeaves();
    drawSoilWater();
    drawWeather();
    drawCow();
    setupMineralInfo();
    prewarmFlow();
}

// main.js her karede çağırır; deltaTime duraklatma ve hız çarpanı uygulanmış hâlidir
function updateOutdoorScene(deltaTime) {
    step(deltaTime);
    renderOutdoor(deltaTime);
}

function resetOutdoorScene() {
    for (const droplet of droplets) droplet.node.remove();
    droplets.length = 0;
    spawnTimer = 0;
    spawnCount = 0;
    weather.cloudX = RAIN_CLOUD_HOME.x;
    weather.cloudY = RAIN_CLOUD_HOME.y;
    weather.rainOpacity = 0;
    clearCO2();
    prewarmFlow();
}
