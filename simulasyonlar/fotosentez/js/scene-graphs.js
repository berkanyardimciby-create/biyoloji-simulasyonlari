// scene-graphs.js — Sınırlayıcı etkenler: dört grafik (ışık, CO₂, sıcaklık, su)
// Her grafikte bir etken değişirken diğerleri ŞU ANKİ değerlerinde sabit tutulur ve
// fotosentez hızı modelden (steadyRate) hesaplanır. Şu anki durum eğri üzerinde bir
// noktadır; hızı o an sınırlayan etkenin grafiği vurgulanır. Alttaki düğmeler (saat, ışık
// rengi, inek, yağmur, sıcaklık) koşulları değiştirince eğriler ve noktalar canlı değişir.

const GR_CHARTS = [
    {
        key: 'light', title: 'Işık şiddeti', box: { x: 60, y: 96 },
        min: 0, max: 1, axis: 'karanlık → öğle güneşi',
        value: c => c.light, with: (c, v) => ({ ...c, light: v }),
        note: { text: 'ışık doygunluğu', at: 0.5 },
        // Ders kitabındaki gibi: farklı CO₂ düzeylerinde ışık eğrileri
        references: [
            { label: 'yüksek CO₂', with: c => ({ ...c, co2: 0.12 }) },
            { label: 'normal CO₂', with: c => ({ ...c, co2: 0.04 }) }
        ]
    },
    {
        key: 'co2', title: 'CO₂ miktarı', box: { x: 540, y: 96 },
        min: 0, max: 0.16, axis: 'havadaki CO₂ (%)',
        value: c => c.co2, with: (c, v) => ({ ...c, co2: v }),
        note: { text: 'CO₂ doygunluğu', at: 0.6 },
        marks: [{ v: 0.04, label: 'normal hava' }, { v: 0.12, label: 'yüksek CO₂' }]
    },
    {
        key: 'temperature', title: 'Sıcaklık', box: { x: 60, y: 396 },
        min: 0, max: 50, axis: 'sıcaklık (°C)',
        value: c => c.temperature, with: (c, v) => ({ ...c, temperature: v }),
        marks: [{ v: 30, label: 'optimum' }, { v: 45, label: 'enzimler bozulur', dy: 18 }]
    },
    {
        key: 'water', title: 'Su (toprak nemi)', box: { x: 540, y: 396 },
        min: 0, max: 1, axis: 'kuru → ıslak',
        value: c => c.water, with: (c, v) => ({ ...c, water: v }),
        note: { text: 'yeterli su', at: 0.86 }
    }
];
const GR_BOX = { w: 400, h: 250 };
const GR_PLOT = { left: 54, right: 18, top: 44, bottom: 46 };
const GR_SAMPLES = 60;
const GR_ADVICE = {
    light: 'Işığı artırırsan (güneşi yükselt, filtreyi kaldır) hız artar.',
    co2: 'CO₂\'yi artırırsan (ineği yaklaştır) hız artar; ışığı artırmak işe yaramaz.',
    water: 'Su verirsen (yağmur yağdır) hız artar; stomalar açılır.',
    temperature: 'Sıcaklığı optimuma (~30 °C) yaklaştırırsan hız artar.'
};
const GR_NAMES = { light: 'IŞIK', co2: 'CO₂', water: 'SU', temperature: 'SICAKLIK' };

const gr = { svg: null, charts: [], signature: '' };

function grEl(tag, attrs, parent) {
    return el(tag, attrs, parent || gr.svg);
}

function drawGraphsScene() {
    grEl('rect', { class: 'kp-page', x: -2000, y: -2000, width: 5000, height: 5000 });
    grEl('text', { class: 'lr-title', x: 60, y: 40 }).textContent = 'Fotosentezi sınırlayan etkenler';
    gr.headline = grEl('text', { class: 'gr-headline', x: 60, y: 70 });
    gr.advice = grEl('text', { class: 'gr-advice', x: 60, y: 92 });

    for (const chart of GR_CHARTS) {
        const g = grEl('g', { transform: `translate(${chart.box.x} ${chart.box.y + 20})` });
        const frame = grEl('rect', { class: 'gr-frame', x: 0, y: 0, width: GR_BOX.w, height: GR_BOX.h, rx: 14 }, g);
        grEl('text', { class: 'gr-title', x: 16, y: 26 }, g).textContent = chart.title;
        const badge = grEl('g', { class: 'gr-badge', transform: `translate(${GR_BOX.w - 150} 10)` }, g);
        grEl('rect', { width: 140, height: 24, rx: 12 }, badge);
        grEl('text', { x: 70, y: 13 }, badge).textContent = 'Şu an sınırlayan';

        const plot = { x: GR_PLOT.left, y: GR_PLOT.top, w: GR_BOX.w - GR_PLOT.left - GR_PLOT.right, h: GR_BOX.h - GR_PLOT.top - GR_PLOT.bottom };
        grEl('line', { class: 'gr-axis', x1: plot.x, y1: plot.y, x2: plot.x, y2: plot.y + plot.h }, g);
        grEl('line', { class: 'gr-axis', x1: plot.x, y1: plot.y + plot.h, x2: plot.x + plot.w, y2: plot.y + plot.h }, g);
        grEl('text', { class: 'gr-axis-label', x: plot.x + plot.w / 2, y: GR_BOX.h - 12 }, g).textContent = chart.axis;
        grEl('text', { class: 'gr-axis-label', x: 0, y: 0, transform: `translate(20 ${plot.y + plot.h / 2}) rotate(-90)` }, g).textContent = 'fotosentez hızı';
        // Eksen uçlarında sayılar (yalnızca sıcaklık ve CO₂ için anlamlı)
        if (chart.key === 'temperature') {
            for (const v of [0, 10, 20, 30, 40, 50]) {
                const x = plot.x + (v - chart.min) / (chart.max - chart.min) * plot.w;
                grEl('text', { class: 'gr-tick', x, y: plot.y + plot.h + 15 }, g).textContent = v;
            }
        }
        // İşaret çizgileri; yazılarının yeri her güncellemede eğriye çarpmayacak şekilde seçilir
        // (sağ kenara yakın işaretin yazısı çizginin soluna yazılır, kutudan taşmasın)
        const markLabels = (chart.marks || []).map(mark => {
            const f = (mark.v - chart.min) / (chart.max - chart.min);
            const x = plot.x + f * plot.w;
            grEl('line', { class: 'gr-mark', x1: x, y1: plot.y, x2: x, y2: plot.y + plot.h }, g);
            const text = grEl('text', { class: 'gr-mark-label' }, g);
            text.textContent = mark.label;
            return { text, x, f, dy: mark.dy || 0 };
        });

        const refs = (chart.references || []).map(ref => ({
            ...ref,
            path: grEl('path', { class: 'gr-ref' }, g),
            text: grEl('text', { class: 'gr-ref-label' }, g)
        }));
        const curve = grEl('path', { class: 'gr-curve' }, g);
        const note = chart.note ? grEl('text', { class: 'gr-note' }, g) : null;
        const guideX = grEl('line', { class: 'gr-guide' }, g);
        const guideY = grEl('line', { class: 'gr-guide' }, g);
        const dot = grEl('circle', { class: 'gr-dot', r: 8 }, g);
        const dotLabel = grEl('text', { class: 'gr-dot-label' }, g);
        gr.charts.push({ chart, frame, badge, plot, curve, refs, note, guideX, guideY, dot, dotLabel, markLabels });
    }
    grEl('text', { class: 'gr-footer', x: 500, y: 690 }).textContent =
        'Bir grafikte yalnızca o etken değişir; diğerleri şu anki değerinde kalır. Alttaki düğmelerle koşulları değiştir.';
}

// Eğri: etken min → max arasında GR_SAMPLES + 1 noktada hız
function curveRates(c, conditions, with_) {
    const rates = [];
    for (let i = 0; i <= GR_SAMPLES; i++) {
        rates.push(steadyRate(with_(conditions, c.min + (c.max - c.min) * i / GR_SAMPLES)).rate);
    }
    return rates;
}

function curvePoints(rates, plot) {
    return rates.map((rate, i) => ({ x: plot.x + plot.w * i / GR_SAMPLES, y: plot.y + plot.h * (1 - rate) }));
}

function pointsPath(points) {
    return points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('');
}

// Eğrinin gerçekten düzleştiği yer: sonuna kadar en yüksek değere çok yakın kalan ilk örnek.
// Düzlük grafiğin en az %15'i değilse (eğri hâlâ yükseliyorsa) doygunluk yok: -1
function plateauStart(rates) {
    const top = Math.max(...rates);
    if (top < 0.05) return -1;
    let i = rates.length - 1;
    while (i > 0 && rates[i - 1] >= top - 0.005) i--;
    return rates.length - 1 - i >= GR_SAMPLES * 0.15 ? i : -1;
}

function updateGraphsScene() {
    // Yazı yerleşimi için ölçüm gerekir: sahne gizliyken (display: none) yapılmaz
    if (gr.svg.hasAttribute('hidden')) { gr.signature = ''; return; }
    const conditions = currentConditions();
    // Gözle görülmeyecek kadar küçük değişimlerde yeniden çizilmez (‰ hassasiyet)
    const signature = Object.values(conditions).map(v => Math.round(v * 1000)).join('|');
    if (signature === gr.signature) return;
    gr.signature = signature;
    const now = steadyRate(conditions);

    // Hepsi yüksekken "şu an sınırlayan: SICAKLIK (%1)" gibi yanıltıcı bir ifade yerine
    const noneLimiting = Math.min(...Object.values(now.terms)) >= NONE_LIMITING;
    gr.headline.textContent = noneLimiting
        ? 'Şu an belirgin bir sınırlayan etken yok'
        : `Şu an hızı sınırlayan: ${GR_NAMES[now.limiting]}`;
    gr.advice.textContent = noneLimiting
        ? 'Bütün etkenler uygun; fotosentez hızı en yüksek düzeye yakın.'
        : GR_ADVICE[now.limiting];

    for (const item of gr.charts) {
        const { chart, plot } = item;
        const limiting = !noneLimiting && chart.key === now.limiting;
        item.frame.classList.toggle('limiting', limiting);
        item.badge.style.display = limiting ? '' : 'none';

        const rates = curveRates(chart, conditions, chart.with);
        const points = curvePoints(rates, plot);

        // Şu anki durum: eğri üzerindeki nokta ve eksenlere kesikli çizgiler
        const value = clampValue(chart.value(conditions), chart.min, chart.max);
        const x = plot.x + (value - chart.min) / (chart.max - chart.min) * plot.w;
        const y = plot.y + plot.h * (1 - now.rate);
        item.dot.setAttribute('cx', x.toFixed(1));
        item.dot.setAttribute('cy', y.toFixed(1));
        setLine(item.guideX, x, y, x, plot.y + plot.h);
        setLine(item.guideY, plot.x, y, x, y);

        // Eğri yalnızca şu ana kadar çizilir (Berkan Hoca: grafik "olabilecek"i değil olanı
        // göstermeli). Etken arttıkça nokta ilerler, eğri onunla birlikte uzar.
        const reached = (value - chart.min) / (chart.max - chart.min) * GR_SAMPLES;
        const drawn = points.slice(0, Math.floor(reached) + 1);
        drawn.push({ x, y });
        item.curve.setAttribute('d', pointsPath(drawn));
        const obstacles = [drawn];
        const refs = item.refs.map(ref => {
            const refRates = curveRates(chart, ref.with(conditions), chart.with);
            const refPoints = curvePoints(refRates, plot);
            ref.path.setAttribute('d', pointsPath(refPoints));
            obstacles.push(refPoints);
            return { ref, rates: refRates, points: refPoints };
        });

        // ---- Yazılar: önem sırasıyla, eğrilere ve birbirine çarpmayan ilk yere ----
        // Engeller: nokta, grafik başlığı ve (görünüyorsa) "Şu an sınırlayan" etiketi
        const fixed = [{ x: x - 10, y: y - 10, w: 20, h: 20 }, { x: 0, y: 0, w: 200, h: 36 }];
        if (limiting) fixed.push({ x: GR_BOX.w - 154, y: 6, w: 148, h: 32 });
        const layout = grLayout(item, obstacles, fixed);
        item.dotLabel.textContent = chart.key === 'temperature' ? `şu an (${Math.round(state.temperature)} °C)` : 'şu an';
        // noktadan 14 birim uzakta (12'de yazı kutusu noktaya kılpayı değip titretiyordu)
        layout.place(item.dotLabel, [
            [x - 14, y - 12, 'end'], [x + 14, y - 12, 'start'], [x - 14, y + 24, 'end'], [x + 14, y + 24, 'start'],
            [x - 16, y + 5, 'end'], [x + 16, y + 5, 'start'], [x - 14, y - 30, 'end'], [x + 14, y - 30, 'start'],
            [x - 14, y + 42, 'end'], [x + 14, y + 42, 'start']
        ]);
        // Doygunluk notu ve eğri adları yerlerine bağlı; işaret yazıları çizgi boyunca kayabilir
        placeNote(item, rates, points, layout, Math.floor(reached));
        placeRefLabels(item, refs, layout, now);
        item.markLabels.forEach(({ text, x: mx, f, dy }) => {
            const anchor = f > 0.75 ? 'end' : 'start';
            const tx = f > 0.75 ? mx - 4 : mx + 4;
            // önce üstte (eski yeri), grafik alanının hemen üstü, sonra çizgi boyunca aşağı
            // doğru 16 birim aralıkla (ör. sıcaklıkta inen eğri 30–45 °C arasını kaplar)
            const ys = [plot.y + 12 + dy, plot.y - 6, plot.y - 20];
            for (let ty = plot.y + 28; ty <= plot.y + plot.h - 6; ty += 16) ys.push(ty);
            layout.place(text, ys.map(ty => [tx, ty, anchor]));
        });
    }
}

function setLine(line, x1, y1, x2, y2) {
    line.setAttribute('x1', x1.toFixed(1));
    line.setAttribute('y1', y1.toFixed(1));
    line.setAttribute('x2', x2.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
}

const GR_LABEL_HOLD = 700;   // yer değiştiren yazı en az bu kadar (ms) yeni yerinde kalır

// Çakışma denetimli yerleştirici: kutular (yerleşmiş yazılar, nokta) ve eğri noktaları engel
function grLayout(item, curves, boxes) {
    const { plot } = item;
    const inside = b => b.x >= plot.x + 2 && b.x + b.w <= plot.x + plot.w + 14 &&
        b.y >= plot.y - 32 && b.y + b.h <= plot.y + plot.h - 2;   // üstte başlık şeridinin boş kısmı da kullanılabilir
    const boxHits = b => boxes.filter(o => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y).length;
    // pad: eğriye ne kadar yaklaşılabileceği (yazının şu anki yeri için daha hoşgörülü)
    const hitsCurve = (b, pad = 3) => curves.some(points => {
        for (let i = 1; i < points.length; i++) {
            // iki örnek arası da denetlensin (dik kısımlarda çizgi kutunun içinden geçebilir)
            for (let k = 0; k <= 4; k++) {
                const px = points[i - 1].x + (points[i].x - points[i - 1].x) * k / 4;
                const py = points[i - 1].y + (points[i].y - points[i - 1].y) * k / 4;
                if (px > b.x - pad && px < b.x + b.w + pad && py > b.y - pad && py < b.y + b.h + pad) return true;
            }
        }
        return false;
    });
    return {
        // candidates: [x, y, anchor]; ilk tam uygun yer seçilir. Hiçbiri tam uygun değilse en
        // az sorunlu olan: başka yazıya binmek > eğriye değmek > çerçeveden taşmak.
        // Titreme olmasın diye (koşullar her karede biraz değişir: güneş, kuruyan toprak):
        //  · yazının şu anki yeri daha hoşgörülü değerlendirilir (eğriye 2-3 px yaklaşabilir),
        //  · yer değiştirdikten sonra GR_LABEL_HOLD ms yeni yerinde kalır; yalnızca başka bir
        //    yazıya binerse daha erken kaçar.
        place(text, candidates) {
            if (!text.textContent) return;
            const set = ([cx, cy, anchor]) => {
                text.setAttribute('x', cx.toFixed(1));
                text.setAttribute('y', cy.toFixed(1));
                if (anchor) text.setAttribute('text-anchor', anchor);
                const bb = text.getBBox();
                return { x: bb.x - 2, y: bb.y - 1, w: bb.width + 4, h: bb.height + 2 };
            };
            const scoreOf = (b, pad) => boxHits(b) * 100 + (hitsCurve(b, pad) ? 10 : 0) + (inside(b) ? 0 : 5);
            const previous = text.grSpot !== undefined && text.grSpot < candidates.length ? text.grSpot : -1;
            const nowMs = performance.now();
            const prevScore = previous >= 0 ? scoreOf(set(candidates[previous]), 0) : Infinity;
            const holding = previous >= 0 && nowMs - (text.grSince || 0) < GR_LABEL_HOLD;
            // Şu anki yer tam uygunsa ya da bekleme süresi dolmadıysa (başka yazıya binmedikçe) kal
            if (prevScore === 0 || (holding && prevScore < 100)) {
                boxes.push(set(candidates[previous]));
                return;
            }
            let best = previous >= 0 ? { i: previous, score: prevScore } : null;
            for (let i = 0; i < candidates.length; i++) {
                if (i === previous) continue;
                const score = scoreOf(set(candidates[i]), 3);
                // yalnızca kesin olarak daha iyi bir yer şu anki yerin yerini alır
                if (!best || score < best.score) best = { i, score };
                if (score === 0) break;
            }
            if (best.i !== previous) { text.grSpot = best.i; text.grSince = nowMs; }
            boxes.push(set(candidates[best.i]));
        }
    };
}

// Karşılaştırma eğrilerinin adları; iki eğri çakışıyorsa (başka etken sınırlıyor) tek ad
function placeRefLabels(item, refs, layout, now) {
    if (!refs.length) return;
    const { plot } = item;
    const top = Math.max(...refs.flatMap(r => r.rates));
    const same = refs.length > 1 && refs.every(r => r.rates.every((v, i) => Math.abs(v - refs[0].rates[i]) < 0.01));
    refs.forEach(r => { r.ref.text.textContent = ''; });
    if (top < 0.05) return;          // gece: eğriler sıfırda, ad gereksiz
    const atList = [0.72, 0.6, 0.84, 0.48, 0.36, 0.9, 0.25];
    const spots = r => [-7, 17, -22, 32].flatMap(dy => atList.map(at => {
        const i = Math.round(at * GR_SAMPLES);
        return [plot.x + plot.w * at, r.points[i].y + dy, 'middle'];
    }));
    if (same) {
        const r = refs[0];
        r.ref.text.textContent = `${refs.map(x => x.ref.label.replace(' CO₂', '')).join(' = ')} CO₂ (${GR_NAMES[now.limiting]} sınırlıyor)`;
        layout.place(r.ref.text, spots(r));
        return;
    }
    refs.forEach(r => {
        r.ref.text.textContent = r.ref.label;
        layout.place(r.ref.text, spots(r));
    });
}

// Doygunluk notu yalnızca eğri gerçekten düzleşiyorsa ve şu an o düzlüğe ulaşılmışsa
// (reached: çizilen son örnek), çizilen düzlüğün üzerinde
function placeNote(item, rates, points, layout, reached) {
    if (!item.note) return;
    const start = plateauStart(rates);
    const shown = start >= 0 && reached >= start;
    item.note.textContent = shown ? item.chart.note.text : '';
    if (!shown) return;
    const spots = [20, -10, 36, -26].flatMap(dy => [0.35, 0.2, 0.55, 0.75, 0.1, 0.9].map(f => {
        const i = Math.round(start + (reached - start) * f);
        return [points[i].x, points[i].y + dy, 'middle'];
    }));
    // Düzlük dar kalırsa: çizilen ucun soluna yaslı
    const end = points[reached];
    for (const dy of [20, -10, 36]) spots.push([end.x, end.y + dy, 'end']);
    layout.place(item.note, spots);
}

function initGraphsScene() {
    gr.svg = document.getElementById('scene-graphs');
    drawGraphsScene();
    updateGraphsScene();
}
