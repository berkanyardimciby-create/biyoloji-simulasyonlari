// scene-products.js — Sahne 5: PGAL'den organik moleküller
// Karbon iskeleti gösterimi: gri top = karbon (C), turuncu top = fosfat (P), mavi top = azot (N).
// Üç kol: karbonhidratlar (2 PGAL → fruktoz difosfat → glikoz → nişasta / sükroz / selüloz),
// yağlar (PGAL → gliserol + yağ asitleri → yağ), proteinler (PGAL + kökten gelen N →
// amino asit → protein). PGAL'ler Calvin döngüsünün hızına bağlı olarak soldan gelir.

const PR_PGAL = { x: 100, y: 360 };
const PR_FRUCTOSE = { x: 330, y: 150 };
const PR_GLUCOSE = { x: 545, y: 150 };
const PR_GLYCEROL = { x: 360, y: 348 };
const PR_FATTY = { x: 330, y: 425 };
const PR_FAT = { x: 590, y: 385 };
const PR_NITROGEN = { x: 225, y: 655 };
const PR_AMINO = { x: 380, y: 590 };
const PR_PROTEIN = { x: 640, y: 590 };
const PR_PRODUCTS = {
    starch: { x: 760, y: 70, name: 'Nişasta', role: 'depo' },
    sucrose: { x: 760, y: 150, name: 'Sükroz', role: 'taşınım (floem)' },
    cellulose: { x: 760, y: 232, name: 'Selüloz', role: 'hücre duvarı' }
};
const PR_SCHEDULE = ['carb', 'carb', 'fat', 'protein', 'carb', 'carb', 'fat', 'protein'];
// Fruktoz difosfattan sırayla hangi şeker oluşup nereye gider. Sükroz = glikoz + fruktoz:
// bir turda glikoz, bir turda fruktoz sükroza gider; ikisi buluşunca 1 sükroz.
const PR_HEXOSE_SCHEDULE = [
    { sugar: 'glucose', product: 'starch' },
    { sugar: 'glucose', product: 'sucrose' },
    { sugar: 'glucose', product: 'cellulose' },
    { sugar: 'fructose', product: 'sucrose' }
];
// Sükroz çiziminde glikoz ve fruktozun yeri (çizim merkezine göre)
const PR_SUCROSE_GLU_DX = -30;
const PR_SUCROSE_FRU_DX = 28;

// Kol bantları (soluk zemin) ve hangi düğüm hangi banda ait: bilgi kartı kendi bandında açılır
const PR_BANDS = {
    carb: { x: 170, y: 52, width: 800, height: 228, title: 'Karbonhidratlar' },
    fat: { x: 170, y: 300, width: 800, height: 160, title: 'Yağlar' },
    protein: { x: 170, y: 520, width: 800, height: 160, title: 'Proteinler' }
};
const PR_NODE_BAND = {
    fructose: 'carb', glucose: 'carb', starch: 'carb', sucrose: 'carb', cellulose: 'carb',
    glycerol: 'fat', fatty: 'fat', fat: 'fat',
    nitrogen: 'protein', amino: 'protein', protein: 'protein'
};
const PR_CARD_WIDTH = 500;
const PR_PGAL_CARD = { x: 10, y: 402 };   // PGAL hiçbir banda ait değil: kendi sütununda, altında

const PR_INFO = {
    pgal: ['PGAL (3 karbonlu şeker)', 'Calvin döngüsünün ürünüdür. Bitki bütün organik', 'maddelerinin karbonunu buradan alır.'],
    fructose: ['Fruktoz difosfat (6C, 2P)', 'İki PGAL birleşerek oluşur. İki fosfatı ayrılınca', 'glikoz (altıgen) ya da fruktoz (beşgen) oluşur.'],
    glucose: ['Glikoz (C₆H₁₂O₆)', '6 karbonlu şeker; hücre solunumunun enerji kaynağı.', 'Nişasta, sükroz ve selülozun yapı taşıdır.'],
    starch: ['Nişasta', 'Glikozlardan oluşan depo maddesi. Yaprakta kısa süre;', 'kök, yumru ve tohumda uzun süre depolanır (ör. patates).'],
    sucrose: ['Sükroz (çay şekeri) = glikoz + fruktoz', 'Floemle bitkinin diğer kısımlarına taşınan şeker.', '(Glikoz + glikoz ise maltozdur, sükroz değil.)'],
    cellulose: ['Selüloz', 'Glikozlardan oluşan, hücre duvarının yapı maddesi.', 'Lif hâlinde dizilir, bitkiye destek sağlar.'],
    glycerol: ['Gliserol', '3 karbonlu bir alkol; yağ moleküllerinin', 'omurgasını oluşturur.'],
    fatty: ['Yağ asitleri', 'Uzun karbon zincirleri. Gliserole bağlanarak', 'yağları oluşturur.'],
    fat: ['Yağ', '1 gliserol + 3 yağ asidinden oluşur. Tohum ve meyvede', 'enerji deposudur (ayçiçeği tohumu, zeytin meyvesi).',
        'Benzeri olan fosfolipitler hücre zarının yapısına katılır.'],
    nitrogen: ['Azot (N)', 'Kökten mineral olarak alınır (bitki sahnesindeki N).', 'Azot olmadan amino asit ve protein yapılamaz.'],
    amino: ['Amino asit', 'PGAL\'den gelen karbon iskeletine kökten alınan', 'azot (N) eklenerek oluşur.'],
    protein: ['Protein', 'Amino asitlerin zincir hâlinde bağlanmasıyla oluşur.', 'Enzimler ve yapı proteinleri; büyüme için gereklidir.']
};

const pr = {
    svg: null,
    timer: 0.7,
    scheduleIndex: 0,
    waitingPGAL: [],       // fruktoz için eşini bekleyen PGAL
    glycerol: 0,
    fatty: 0,
    productIndex: 0,
    sucroseHalves: { glucose: null, fructose: null },   // sükroz için eşini bekleyen şeker
    counts: { starch: 0, sucrose: 0, cellulose: 0, fat: 0, protein: 0 },
    proteinBeads: 0
};

function prEl(tag, attrs, parent) {
    return el(tag, attrs, parent || pr.svg);
}

// ---------- Karbon iskeleti çizimleri ----------

function prAtom(parent, x, y, type, r = 9) {
    const cls = { C: 'sk-c', P: 'sk-p', N: 'sk-n', O: 'sk-o' }[type];
    prEl('circle', { class: cls, cx: x, cy: y, r }, parent);
    if (type !== 'C' && r >= 7) prEl('text', { class: 'sk-letter', x, y: y + 0.5 }, parent).textContent = type;
}

// Düz zincir: atomlar soldan sağa, aralık "gap"
function prChain(parent, atoms, x, y, gap = 20, r = 9) {
    const start = x - (atoms.length - 1) * gap / 2;
    prEl('line', { class: 'sk-bond', x1: start, y1: y, x2: start + (atoms.length - 1) * gap, y2: y }, parent);
    atoms.forEach((type, i) => prAtom(parent, start + i * gap, y, type, r));
}

// Altıgen halka (glikoz): 6 karbon
function prRing(parent, x, y, radius = 22, r = 7) {
    const points = [0, 1, 2, 3, 4, 5].map(i => {
        const a = -Math.PI / 2 + i * Math.PI / 3;
        return { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
    });
    prEl('polygon', { class: 'sk-ring', points: points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }, parent);
    points.forEach(p => prAtom(parent, p.x, p.y, 'C', r));
}

// Beşgen halka (fruktoz): halkada 5 karbon + dışarıda 1 karbon = 6 karbon (glikozla aynı sayı)
function prFructoseRing(parent, x, y, radius = 18, r = 6) {
    const points = [0, 1, 2, 3, 4].map(i => {
        const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
        return { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
    });
    const side = { x: points[1].x + radius * 0.75, y: points[1].y - radius * 0.6 };
    prEl('line', { class: 'sk-bond', x1: points[1].x, y1: points[1].y, x2: side.x, y2: side.y }, parent);
    prEl('polygon', { class: 'sk-ring fructose-ring', points: points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }, parent);
    points.forEach(p => prAtom(parent, p.x, p.y, 'C', r));
    prAtom(parent, side.x, side.y, 'C', r);
}

// Zikzak karbon zinciri (yağ asidi)
function prZigzag(parent, x, y, n, step = 13, r = 5.5) {
    const points = [];
    for (let i = 0; i < n; i++) points.push({ x: x + i * step, y: y + (i % 2 ? 7 : -7) });
    prEl('polyline', { class: 'sk-bond', points: points.map(p => `${p.x},${p.y}`).join(' ') }, parent);
    points.forEach(p => prAtom(parent, p.x, p.y, 'C', r));
}

// Hareket eden belirteçler (mover düğümü olarak)
function prToken(kind) {
    const g = prEl('g', { class: 'pr-token' }, pr.particles);
    if (kind === 'pgal') prChain(g, ['C', 'C', 'C', 'P'], 0, 0, 18, 8);
    else if (kind === 'fructose') prChain(g, ['P', 'C', 'C', 'C', 'C', 'C', 'C', 'P'], 0, 0, 16, 7);
    else if (kind === 'glucose') prRing(g, 0, 0, 16, 5.5);
    else if (kind === 'fructose-ring') prFructoseRing(g, 0, 0, 15, 5.5);
    else if (kind === 'p') prAtom(g, 0, 0, 'P', 8);
    else if (kind === 'n') prAtom(g, 0, 0, 'N', 9);
    else if (kind === 'fat') {
        prEl('line', { class: 'sk-bond', x1: 0, y1: -14, x2: 0, y2: 14 }, g);
        for (const y of [-14, 0, 14]) {
            prZigzag(g, 8, y, 5, 9, 3.5);
            prAtom(g, 0, y, 'C', 5);
        }
    } else if (kind === 'amino') {
        prChain(g, ['N', 'C', 'C', 'C'], 0, 0, 16, 7);
    }
    return g;
}

// ---------- Sahne çizimi ----------

function prNode(id, x, y, w, h) {
    const hit = prEl('rect', { class: 'pr-hit', x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 10, 'data-node': id });
    hit.addEventListener('click', () => showProductInfo(id));
    pr.hits[id] = hit;
    return hit;
}

function drawProductsScene() {
    pr.hits = {};
    const defs = prEl('defs');
    const marker = prEl('marker', { id: 'pr-head', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' }, defs);
    prEl('path', { d: 'M0,0 L10,5 L0,10 Z', fill: '#4a4a4a' }, marker);
    const arrow = d => prEl('path', { class: 'pr-arrow', d, 'marker-end': 'url(#pr-head)' });

    prEl('rect', { class: 'kp-page', x: -2000, y: -2000, width: 5000, height: 5000 });
    prEl('text', { class: 'lr-title', x: 40, y: 40 }).textContent = 'PGAL\'den organik moleküller';
    pr.status = prEl('text', { class: 'kp-status left', x: 40, y: 68 });

    // Kol başlıkları (soluk bant)
    for (const band of Object.values(PR_BANDS)) {
        prEl('rect', { class: 'pr-band', x: band.x, y: band.y, width: band.width, height: band.height, rx: 14 });
        prEl('text', { class: 'pr-band-title', x: band.x + 16, y: band.y + 22 }).textContent = band.title;
    }

    // PGAL kaynağı
    const source = prEl('g', {});
    prChain(source, ['C', 'C', 'C', 'P'], PR_PGAL.x, PR_PGAL.y, 20, 9);
    prEl('text', { class: 'pr-name', x: PR_PGAL.x, y: PR_PGAL.y + 32 }).textContent = 'PGAL (3C)';
    prEl('text', { class: 'pr-small', x: PR_PGAL.x, y: PR_PGAL.y - 26 }).textContent = 'Calvin döngüsünden →';
    prNode('pgal', PR_PGAL.x, PR_PGAL.y, 120, 80);
    arrow('M150,345 Q200,240 240,165');
    arrow('M155,365 Q210,370 245,372');
    arrow('M150,380 Q200,520 300,585');

    // Karbonhidratlar: 2 PGAL → fruktoz difosfat → (−2 P) → glikoz → nişasta, sükroz, selüloz
    pr.fructoseNode = prEl('g', {});
    prChain(pr.fructoseNode, ['P', 'C', 'C', 'C', 'C', 'C', 'C', 'P'], PR_FRUCTOSE.x, PR_FRUCTOSE.y, 18, 8);
    prEl('text', { class: 'pr-name', x: PR_FRUCTOSE.x, y: PR_FRUCTOSE.y + 30 }).textContent = 'Fruktoz difosfat (6C)';
    prEl('text', { class: 'pr-small', x: PR_FRUCTOSE.x, y: PR_FRUCTOSE.y - 22 }).textContent = '2 PGAL birleşir';
    prNode('fructose', PR_FRUCTOSE.x, PR_FRUCTOSE.y, 170, 70);
    arrow('M410,150 L505,150');
    prAtom(prEl('g', {}), 436, 176, 'P', 7);
    prAtom(prEl('g', {}), 454, 176, 'P', 7);
    prEl('text', { class: 'pr-small', x: 445, y: 200 }).textContent = '2 P ayrılır';
    prEl('text', { class: 'pr-small', x: 458, y: 138 }).textContent = 'glikoz / fruktoz';
    pr.glucoseNode = prEl('g', {});
    prRing(pr.glucoseNode, PR_GLUCOSE.x, PR_GLUCOSE.y);
    prEl('text', { class: 'pr-name', x: PR_GLUCOSE.x + 18, y: PR_GLUCOSE.y + 48 }).textContent = 'Glikoz (C₆H₁₂O₆)';
    prNode('glucose', PR_GLUCOSE.x, PR_GLUCOSE.y, 120, 90);
    pr.productNodes = {};
    for (const [key, p] of Object.entries(PR_PRODUCTS)) {
        arrow(`M575,150 Q640,${(150 + p.y) / 2} ${p.x - 70},${p.y}`);
        const g = prEl('g', {});
        drawPolysaccharide(g, key, p.x - 30, p.y);
        prEl('text', { class: 'pr-name left', x: p.x + 45, y: p.y - 2 }).textContent = p.name;
        prEl('text', { class: 'pr-small left', x: p.x + 45, y: p.y + 16 }).textContent = p.role;
        pr.productNodes[key] = g;
        pr.counts[key] = 0;
        p.countText = prEl('text', { class: 'pr-count', x: p.x + 190, y: p.y + 5 });
        prNode(key, p.x + 40, p.y, 240, 70);
    }

    // Yağlar: gliserol + yağ asitleri → yağ
    pr.glycerolNode = prEl('g', {});
    prEl('line', { class: 'sk-bond', x1: PR_GLYCEROL.x, y1: PR_GLYCEROL.y - 18, x2: PR_GLYCEROL.x, y2: PR_GLYCEROL.y + 18 }, pr.glycerolNode);
    for (const dy of [-18, 0, 18]) {
        prEl('line', { class: 'sk-bond', x1: PR_GLYCEROL.x, y1: PR_GLYCEROL.y + dy, x2: PR_GLYCEROL.x + 20, y2: PR_GLYCEROL.y + dy }, pr.glycerolNode);
        prAtom(pr.glycerolNode, PR_GLYCEROL.x + 20, PR_GLYCEROL.y + dy, 'O', 6);
        prAtom(pr.glycerolNode, PR_GLYCEROL.x, PR_GLYCEROL.y + dy, 'C', 8);
    }
    prEl('text', { class: 'pr-name', x: PR_GLYCEROL.x - 62, y: PR_GLYCEROL.y + 5 }).textContent = 'Gliserol';
    prNode('glycerol', PR_GLYCEROL.x - 20, PR_GLYCEROL.y, 140, 56);
    pr.fattyNode = prEl('g', {});
    prZigzag(pr.fattyNode, PR_FATTY.x - 60, PR_FATTY.y, 10);
    prEl('text', { class: 'pr-name', x: PR_FATTY.x, y: PR_FATTY.y + 30 }).textContent = 'Yağ asitleri';
    prNode('fatty', PR_FATTY.x, PR_FATTY.y, 160, 50);
    arrow('M360,340 Q450,345 520,372');
    arrow('M410,420 Q470,415 520,398');
    pr.fatNode = prEl('g', {});
    prEl('line', { class: 'sk-bond', x1: PR_FAT.x - 40, y1: PR_FAT.y - 22, x2: PR_FAT.x - 40, y2: PR_FAT.y + 22 }, pr.fatNode);
    for (const dy of [-22, 0, 22]) {
        prZigzag(pr.fatNode, PR_FAT.x - 28, PR_FAT.y + dy, 9, 11, 4.5);
        prAtom(pr.fatNode, PR_FAT.x - 40, PR_FAT.y + dy, 'C', 7);
    }
    prEl('text', { class: 'pr-name left', x: PR_FAT.x + 90, y: PR_FAT.y - 2 }).textContent = 'Yağ';
    prEl('text', { class: 'pr-small left', x: PR_FAT.x + 90, y: PR_FAT.y + 16 }).textContent = 'gliserol + 3 yağ asidi';
    pr.fatCount = prEl('text', { class: 'pr-count', x: PR_FAT.x + 260, y: PR_FAT.y + 5 });
    prNode('fat', PR_FAT.x + 40, PR_FAT.y, 260, 70);

    // Proteinler: PGAL + N → amino asit → protein
    prAtom(prEl('g', {}), PR_NITROGEN.x, PR_NITROGEN.y, 'N', 10);
    prEl('text', { class: 'pr-small left', x: PR_NITROGEN.x + 18, y: PR_NITROGEN.y + 5 }).textContent = 'Kökten gelen azot (N)';
    prNode('nitrogen', PR_NITROGEN.x + 70, PR_NITROGEN.y, 180, 34);
    arrow(`M${PR_NITROGEN.x + 10},${PR_NITROGEN.y - 14} Q300,630 ${PR_AMINO.x - 40},${PR_AMINO.y + 14}`);
    pr.aminoNode = prEl('g', {});
    prChain(pr.aminoNode, ['N', 'C', 'C', 'C'], PR_AMINO.x, PR_AMINO.y, 20, 9);
    prAtom(pr.aminoNode, PR_AMINO.x + 30, PR_AMINO.y - 20, 'O', 6);
    prEl('text', { class: 'pr-name', x: PR_AMINO.x, y: PR_AMINO.y + 32 }).textContent = 'Amino asit';
    prNode('amino', PR_AMINO.x, PR_AMINO.y, 120, 70);
    arrow('M440,590 L520,590');
    pr.proteinGroup = prEl('g', {});
    prEl('text', { class: 'pr-name left', x: PR_PROTEIN.x + 130, y: PR_PROTEIN.y - 2 }).textContent = 'Protein';
    prEl('text', { class: 'pr-small left', x: PR_PROTEIN.x + 130, y: PR_PROTEIN.y + 16 }).textContent = 'enzim, yapı';
    pr.proteinCount = prEl('text', { class: 'pr-count', x: PR_PROTEIN.x + 240, y: PR_PROTEIN.y + 5 });
    prNode('protein', PR_PROTEIN.x + 74, PR_PROTEIN.y, 372, 70);   // boncuk zinciri + yazı + sayaç
    for (let i = 0; i < 4; i++) addProteinBead();

    pr.particles = prEl('g', {});
    pr.mover = new MoleculeMover(pr.particles);

    // Bilgi kartı (dokununca)
    const card = prEl('g', { class: 'info-card', id: 'pr-info', hidden: '' });
    // Kart (0, 0) noktasına çizilir; showProductInfo onu dokunulan düğümün bandına taşır
    pr.cardBox = prEl('rect', { x: 0, y: 0, width: PR_CARD_WIDTH, height: 120, rx: 14 }, card);
    pr.cardLines = [0, 1, 2, 3].map(i => prEl('text', { class: i ? 'leaf-info-text' : 'leaf-info-title', x: 22, y: 32 + i * 30 }, card));
    pr.cardClose = prEl('text', { class: 'info-card-close', x: PR_CARD_WIDTH - 24, y: 24 }, card);
    pr.cardClose.textContent = '✕';
    card.addEventListener('click', () => card.setAttribute('hidden', ''));
    pr.card = card;
    updateProductCounts();
}

function drawPolysaccharide(g, key, x, y) {
    if (key === 'starch') {
        // Dallanmış glikoz zinciri
        for (let i = 0; i < 4; i++) prRing(g, x - 45 + i * 28, y, 11, 3.5);
        prRing(g, x - 3, y - 26, 11, 3.5);
    } else if (key === 'sucrose') {
        // Glikoz (altıgen) + fruktoz (beşgen), aralarında O köprüsü
        const gx = x + PR_SUCROSE_GLU_DX;
        const fx = x + PR_SUCROSE_FRU_DX;
        prEl('line', { class: 'sk-bond', x1: gx + 14, y1: y, x2: fx - 14, y2: y }, g);
        prRing(g, gx, y, 15, 4.5);
        prFructoseRing(g, fx, y, 14, 4.5);
        prAtom(g, (gx + fx) / 2, y, 'O', 5);
        prEl('text', { class: 'pr-small', x: gx, y: y + 34 }).textContent = 'glikoz';
        prEl('text', { class: 'pr-small', x: fx + 4, y: y + 34 }).textContent = '+ fruktoz';
    } else {
        // Paralel düz zincirler (lif)
        for (const dy of [-14, 0, 14]) for (let i = 0; i < 4; i++) prRing(g, x - 45 + i * 28, y + dy, 8, 2.8);
    }
}

function addProteinBead() {
    if (pr.proteinBeads >= 16) return;
    const i = pr.proteinBeads;
    const x = PR_PROTEIN.x - 100 + i * 13;
    const y = PR_PROTEIN.y + Math.sin(i * 0.9) * 12;
    const colors = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8'];
    prEl('circle', { class: 'pr-bead', cx: x, cy: y, r: 6.5, fill: colors[i % colors.length] }, pr.proteinGroup);
    pr.proteinBeads += 1;
}

function updateProductCounts() {
    for (const [key, p] of Object.entries(PR_PRODUCTS)) p.countText.textContent = pr.counts[key] ? `×${pr.counts[key]}` : '';
    pr.fatCount.textContent = pr.counts.fat ? `×${pr.counts.fat}` : '';
    pr.proteinCount.textContent = pr.counts.protein ? `×${pr.counts.protein}` : '';
}

function showProductInfo(id) {
    const lines = PR_INFO[id];
    pr.cardLines.forEach((line, i) => { line.textContent = lines[i] || ''; });
    // Kart satır sayısına göre uzar (başlık + 2 satır = 120), genişliği en uzun satıra göre
    pr.card.removeAttribute('hidden');     // ölçüm için görünür olmalı
    const textWidth = Math.max(...pr.cardLines.map(line => line.textContent ? line.getComputedTextLength() : 0));
    const width = Math.min(PR_CARD_WIDTH, Math.max(300, Math.ceil(textWidth) + 70));
    const height = 120 + 30 * Math.max(0, lines.length - 3);
    pr.cardBox.setAttribute('width', width);
    pr.cardBox.setAttribute('height', height);
    pr.cardClose.setAttribute('x', width - 24);
    const spot = productCardSpot(id, width, height);
    pr.card.setAttribute('transform', `translate(${spot.x} ${spot.y})`);
}

// Kartın yeri: düğümün kendi bandında, dokunulan düğümü örtmeyen en uygun yer.
// Bant 800 birim, kart en çok 500 birim olduğu için ortadaki düğümlerde (glikoz, yağ, protein)
// kart bandın sol ucundan biraz taşar; düğümün üstüne binmekten iyidir.
function productCardSpot(id, width, height) {
    const band = PR_BANDS[PR_NODE_BAND[id]];
    if (!band) return PR_PGAL_CARD;
    const hit = pr.hits[id];
    const node = {
        x: +hit.getAttribute('x'), y: +hit.getAttribute('y'),
        width: +hit.getAttribute('width'), height: +hit.getAttribute('height')
    };
    const y = band.y + (band.height - height) / 2;
    let best = null;
    for (let x = 10; x <= 1000 - 10 - width; x += 5) {
        const overlapX = Math.max(0, Math.min(x + width, node.x + node.width) - Math.max(x, node.x));
        const overlapY = Math.max(0, Math.min(y + height, node.y + node.height) - Math.max(y, node.y));
        const covered = (overlapX * overlapY) / (node.width * node.height);
        const outside = Math.max(0, band.x - x) + Math.max(0, x + width - (band.x + band.width));
        const score = covered * 1000 + outside * 2;
        if (!best || score < best.score) best = { x, y, score };
    }
    return best;
}

// ---------- Akış ----------

function arrivePGAL() {
    const mover = pr.mover;
    const branch = PR_SCHEDULE[pr.scheduleIndex % PR_SCHEDULE.length];
    pr.scheduleIndex += 1;
    mover.move('pgal', [{ x: -60, y: PR_PGAL.y }, { x: PR_PGAL.x, y: PR_PGAL.y }], 1000, {
        node: prToken('pgal'),
        onDone: () => {
            mover.flash(PR_PGAL.x, PR_PGAL.y, 26);
            if (branch === 'carb') toCarbohydrate();
            else if (branch === 'fat') toFat();
            else toProtein();
        }
    });
}

function toCarbohydrate() {
    const mover = pr.mover;
    const slot = pr.waitingPGAL.length ? { x: PR_FRUCTOSE.x + 34, y: PR_FRUCTOSE.y } : { x: PR_FRUCTOSE.x - 34, y: PR_FRUCTOSE.y };
    const pgal = mover.move('pgal', [{ x: PR_PGAL.x, y: PR_PGAL.y }, { x: 200, y: 240 }, slot], 1300, {
        node: prToken('pgal'), keep: true,
        onDone: item => {
            pr.waitingPGAL.push(item);
            if (pr.waitingPGAL.length < 2) return;
            // İki PGAL birleşir → fruktoz difosfat → 2 P ayrılır → glikoz
            pr.waitingPGAL.forEach(p => mover.remove(p));
            pr.waitingPGAL = [];
            mover.flash(PR_FRUCTOSE.x, PR_FRUCTOSE.y, 40);
            mover.move('fructose', [PR_FRUCTOSE, { x: 455, y: PR_FRUCTOSE.y }], 900, {
                node: prToken('fructose'),
                onDone: () => {
                    for (const dx of [-8, 8]) mover.move('p', [{ x: 455 + dx, y: 160 }, { x: 455 + dx * 3, y: 260 }], 900, { node: prToken('p'), fadeOut: 300 });
                    const step = PR_HEXOSE_SCHEDULE[pr.productIndex % PR_HEXOSE_SCHEDULE.length];
                    pr.productIndex += 1;
                    if (step.sugar === 'fructose') {
                        // Fruktoz glikoza dönüşmez: glikozun üstünden doğrudan sükroza gider
                        const target = PR_PRODUCTS.sucrose;
                        mover.move('fructose', [{ x: 455, y: PR_FRUCTOSE.y }, { x: 520, y: 100 }, { x: 640, y: 112 },
                            { x: target.x - 30 + PR_SUCROSE_FRU_DX, y: target.y }], 1700, {
                            node: prToken('fructose-ring'), keep: true,
                            onDone: item => sucroseHalfArrived('fructose', item)
                        });
                        return;
                    }
                    mover.move('glucose', [{ x: 455, y: PR_FRUCTOSE.y }, PR_GLUCOSE], 700, {
                        node: prToken('glucose'),
                        onDone: () => {
                            mover.flash(PR_GLUCOSE.x, PR_GLUCOSE.y, 34);
                            const key = step.product;
                            const target = PR_PRODUCTS[key];
                            const end = { x: target.x - 30 + (key === 'sucrose' ? PR_SUCROSE_GLU_DX : 0), y: target.y };
                            mover.move('glucose', [PR_GLUCOSE, { x: 640, y: (PR_GLUCOSE.y + target.y) / 2 }, end], 1300, {
                                node: prToken('glucose'), keep: key === 'sucrose',
                                onDone: item => {
                                    if (key === 'sucrose') return sucroseHalfArrived('glucose', item);
                                    mover.flash(end.x, end.y, 36);
                                    pr.counts[key] += 1;
                                    updateProductCounts();
                                }
                            });
                        }
                    });
                }
            });
        }
    });
    pgal.node.classList.add('pr-moving');
}

// Sükroz: glikoz ve fruktoz yerine oturup eşini bekler; ikisi buluşunca 1 sükroz oluşur
function sucroseHalfArrived(sugar, item) {
    const halves = pr.sucroseHalves;
    const target = PR_PRODUCTS.sucrose;
    pr.mover.flash(item.x, item.y, 24);
    if (halves[sugar]) pr.mover.remove(halves[sugar]);
    halves[sugar] = item;
    if (!halves.glucose || !halves.fructose) return;
    pr.mover.remove(halves.glucose);
    pr.mover.remove(halves.fructose);
    halves.glucose = halves.fructose = null;
    pr.mover.flash(target.x - 30, target.y, 44);
    pr.counts.sucrose += 1;
    updateProductCounts();
}

function toFat() {
    const mover = pr.mover;
    // Sırayla bir PGAL gliserole, bir PGAL yağ asitlerine dönüşür; ikisi olunca yağ oluşur
    const toGlycerol = pr.glycerol <= pr.fatty;
    const target = toGlycerol ? PR_GLYCEROL : PR_FATTY;
    mover.move('pgal', [{ x: PR_PGAL.x, y: PR_PGAL.y }, { x: 220, y: 380 }, target], 1200, {
        node: prToken('pgal'),
        onDone: () => {
            mover.flash(target.x, target.y, 30);
            if (toGlycerol) pr.glycerol += 1;
            else pr.fatty += 1;
            if (pr.glycerol > 0 && pr.fatty > 0) {
                pr.glycerol -= 1;
                pr.fatty -= 1;
                mover.move('fat', [{ x: 400, y: 380 }, { x: PR_FAT.x, y: PR_FAT.y }], 1100, {
                    node: prToken('fat'),
                    onDone: () => {
                        mover.flash(PR_FAT.x, PR_FAT.y, 40);
                        pr.counts.fat += 1;
                        updateProductCounts();
                    }
                });
            }
        }
    });
}

function toProtein() {
    const mover = pr.mover;
    let arrived = 0;
    const join = () => {
        arrived += 1;
        if (arrived < 2) return;
        // PGAL + N → amino asit → proteine eklenir
        mover.flash(PR_AMINO.x, PR_AMINO.y, 34);
        mover.move('amino', [PR_AMINO, { x: PR_PROTEIN.x - 100 + pr.proteinBeads * 13, y: PR_PROTEIN.y }], 1100, {
            node: prToken('amino'),
            onDone: () => {
                addProteinBead();
                pr.counts.protein += 1;
                updateProductCounts();
            }
        });
    };
    mover.move('pgal', [{ x: PR_PGAL.x, y: PR_PGAL.y }, { x: 250, y: 520 }, { x: PR_AMINO.x - 10, y: PR_AMINO.y }], 1300, { node: prToken('pgal'), onDone: join });
    mover.move('n', [PR_NITROGEN, { x: 300, y: 640 }, { x: PR_AMINO.x - 30, y: PR_AMINO.y + 6 }], 1300, { node: prToken('n'), onDone: join });
}

// ---------- Güncelleme ----------

function updateProductsScene(deltaTime) {
    // PGAL gelişi Calvin döngüsünün hızına bağlı
    const rate = 0.8 * state.calvinRate / CALVIN_MAX;
    pr.timer += deltaTime / 1000 * rate;
    if (pr.timer >= 1) {
        pr.timer = 0;
        arrivePGAL();
    }
    pr.mover.update(deltaTime);
    pr.status.textContent = state.calvinRate <= 0.02
        ? (state.sunIntensity <= 0.01 ? 'Işık yok → Calvin durdu → PGAL gelmiyor, yapım durdu' : 'Calvin çok yavaş → PGAL gelmiyor')
        : '';
}

function initProductsScene() {
    pr.svg = document.getElementById('scene-products');
    drawProductsScene();
}

function resetProductsScene() {
    pr.mover.clear();
    pr.waitingPGAL = [];
    pr.sucroseHalves = { glucose: null, fructose: null };
    pr.productIndex = 0;
    pr.glycerol = 0;
    pr.fatty = 0;
    pr.timer = 0.7;
    pr.scheduleIndex = 0;
    for (const key of Object.keys(pr.counts)) pr.counts[key] = 0;
    pr.proteinGroup.replaceChildren();
    pr.proteinBeads = 0;
    for (let i = 0; i < 4; i++) addProteinBead();
    pr.card.setAttribute('hidden', '');
    updateProductCounts();
}
