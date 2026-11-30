// molecules.js — Yakın sahnelerin (kloroplast, ışık tepkimeleri, Calvin) ortak parçaları
// Molekül biçimleri ders kitabı şemalarıyla aynıdır: ATP sarı yıldız patlaması, ADP pembe
// oval, Pᵢ sarı top, NADPH lila hap, NADP⁺ daha soluk hap. Atom görünümü açıkken H₂O, O₂
// ve CO₂ atomlarıyla (CPK renkleri: O kırmızı, H beyaz, C siyah) çizilir.

function starburstPoints(outer, inner, spikes) {
    const points = [];
    for (let i = 0; i < spikes * 2; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / spikes;
        const r = i % 2 ? inner : outer;
        points.push(`${(Math.cos(angle) * r).toFixed(1)},${(Math.sin(angle) * r).toFixed(1)}`);
    }
    return points.join(' ');
}

function moleculeLabel(g, text, y) {
    el('text', { class: 'mol-label', y }, g).textContent = text;
}

// Bir molekül düğümü çizer; (0,0) merkezlidir
function drawMolecule(parent, kind) {
    const g = el('g', { class: `mol mol-${kind}` }, parent);
    const atom = state.atomView;
    switch (kind) {
        case 'atp':
            el('polygon', { class: 'mol-atp-body', points: starburstPoints(27, 18, 12) }, g);
            moleculeLabel(g, 'ATP', 1);
            break;
        case 'adp':
            el('ellipse', { class: 'mol-adp-body', rx: 26, ry: 15 }, g);
            moleculeLabel(g, 'ADP', 1);
            break;
        case 'pi':
            el('circle', { class: 'mol-pi-body', r: 13 }, g);
            moleculeLabel(g, 'Pᵢ', 1);
            break;
        case 'nadph':
        case 'nadp':
            el('rect', { class: `mol-${kind}-body`, x: -36, y: -13, width: 72, height: 26, rx: 13 }, g);
            moleculeLabel(g, kind === 'nadph' ? 'NADPH' : 'NADP⁺', 1);
            break;
        case 'water':
            if (atom) {
                el('line', { class: 'mol-bond', x1: 0, y1: 0, x2: -10, y2: 8 }, g);
                el('line', { class: 'mol-bond', x1: 0, y1: 0, x2: 10, y2: 8 }, g);
                el('circle', { class: 'atom-o', r: 10 }, g);
                el('circle', { class: 'atom-h', cx: -10, cy: 8, r: 6 }, g);
                el('circle', { class: 'atom-h', cx: 10, cy: 8, r: 6 }, g);
                moleculeLabel(g, 'H₂O', -17);
            } else {
                el('circle', { class: 'water-ball', r: 15 }, g);
                moleculeLabel(g, 'H₂O', 1);
            }
            break;
        case 'o2':
            if (atom) {
                el('line', { class: 'mol-bond double', x1: -9, y1: 0, x2: 9, y2: 0 }, g);
                el('circle', { class: 'atom-o', cx: -9, r: 10 }, g);
                el('circle', { class: 'atom-o', cx: 9, r: 10 }, g);
                moleculeLabel(g, 'O₂', -17);
            } else {
                el('circle', { class: 'o2-ball', r: 14 }, g);
                moleculeLabel(g, 'O₂', 1);
            }
            break;
        case 'o-atom':
            el('circle', { class: 'atom-o', r: 10 }, g);
            moleculeLabel(g, 'O', 1);
            break;
        case 'co2':
            if (atom) {
                el('line', { class: 'mol-bond double', x1: -18, y1: 0, x2: 18, y2: 0 }, g);
                el('circle', { class: 'atom-o', cx: -17, r: 9 }, g);
                el('circle', { class: 'atom-o', cx: 17, r: 9 }, g);
                el('circle', { class: 'atom-c', r: 10 }, g);
                moleculeLabel(g, 'CO₂', -17);
            } else {
                el('circle', { class: 'co2-ball', r: 15 }, g);
                moleculeLabel(g, 'CO₂', 1);
            }
            break;
        case 'proton':
            el('circle', { class: 'proton-body', r: 11 }, g);
            moleculeLabel(g, 'H⁺', 1);
            break;
        case 'electron':
            el('circle', { class: 'electron-glow', r: 12 }, g);
            el('circle', { class: 'electron-body', r: 6 }, g);
            el('text', { class: 'electron-label', x: 9, y: -9 }, g).textContent = 'e⁻';
            break;
        case 'glucose': {
            // Altın sarısı altıgen (glikoz halkası)
            const hexagon = [0, 1, 2, 3, 4, 5].map(i => {
                const angle = -Math.PI / 2 + i * Math.PI / 3;
                return `${(Math.cos(angle) * 22).toFixed(1)},${(Math.sin(angle) * 22).toFixed(1)}`;
            }).join(' ');
            el('polygon', { class: 'mol-glucose-body', points: hexagon }, g);
            moleculeLabel(g, 'C₆H₁₂O₆', 36);
            break;
        }
        case 'c-atom':
            el('circle', { class: 'carbon-glow', r: 15 }, g);
            el('circle', { class: 'atom-c', r: 10 }, g);
            el('text', { class: 'mol-label carbon-label', y: 1 }, g).textContent = 'C';
            break;
        case 'pgal':
            if (atom) {
                // 3 karbonlu iskelet (siyah) + O (kırmızı) + H (beyaz) + uçta fosfat (turuncu P)
                el('line', { class: 'mol-bond', x1: -24, y1: 0, x2: 38, y2: 0 }, g);
                for (const [x, y] of [[-24, -14], [0, -14]]) {
                    el('line', { class: 'mol-bond', x1: x, y1: 0, x2: x, y2: y }, g);
                    el('circle', { class: 'atom-o', cx: x, cy: y, r: 6.5 }, g);
                }
                for (const x of [-24, 0, 24]) {
                    el('line', { class: 'mol-bond', x1: x, y1: 0, x2: x, y2: 13 }, g);
                    el('circle', { class: 'atom-h', cx: x, cy: 13, r: 4.5 }, g);
                }
                for (const x of [-24, 0, 24]) el('circle', { class: 'atom-c', cx: x, r: 8.5 }, g);
                el('circle', { class: 'atom-p', cx: 42, r: 9 }, g);
                el('text', { class: 'mol-label phosphate-label', x: 42, y: 1 }, g).textContent = 'P';
                moleculeLabel(g, 'PGAL', -28);
            } else {
                el('rect', { class: 'mol-pgal-body', x: -32, y: -13, width: 64, height: 26, rx: 13 }, g);
                moleculeLabel(g, 'PGAL', 1);
            }
            break;
        case 'energy':
            el('polygon', { class: 'energy-spark', points: starburstPoints(11, 4, 5) }, g);
            break;
        default:
            break;
    }
    return g;
}

// ---- Hareket sistemi ----
// Moleküller süreye göre bir yol (SVG path ya da nokta listesi) boyunca ilerler.
// "Şerit" verilen hareketler aynı şeritte üst üste binmez: şerit boşalmadan yenisi başlamaz.

class MoleculeMover {
    constructor(layer) {
        this.layer = layer;
        this.items = [];
        this.timers = [];
        this.lanes = {};
        this.time = 0;
        this.pulses = [];
        this.flashes = [];
    }

    // Bir öğenin opaklığını kısa süre parlatıp söndürür (simülasyon saatiyle; duraklatınca durur)
    pulse(element, duration = 800, peak = 0.95) {
        this.pulses = this.pulses.filter(p => p.element !== element);
        this.pulses.push({ element, age: 0, duration, peak });
    }

    // Enerji gösterisi: verilen noktada büyüyüp sönen ışık halkası
    flash(x, y, radius, className = 'energy-flash') {
        const ring = el('circle', { class: className, cx: x, cy: y, r: radius }, this.layer);
        this.flashes.push({ ring, x, y, age: 0, duration: 700 });
    }

    // Şerit boş mu (ya da öndeki molekül yolun yarısını geçti mi)?
    laneFree(lane, spacing = 0.55) {
        const busy = this.lanes[lane];
        return !busy || busy.done || busy.progress >= spacing;
    }

    // kind ya da hazır düğüm; path: SVG path öğesi veya [{x,y}, ...]
    move(kind, path, duration, options = {}) {
        const node = options.node || drawMolecule(this.layer, kind);
        const item = {
            node, path, duration,
            age: -(options.delay || 0),
            progress: 0,
            onDone: options.onDone,
            keep: !!options.keep,          // sonda kalır (bekler)
            fadeOut: options.fadeOut || 0, // sonda sönerek kaybolur
            ease: options.ease !== false,
            done: false,
            fadeAge: 0,
            scaleEnd: options.scaleEnd ?? 1
        };
        if (path instanceof SVGPathElement) item.length = path.getTotalLength();
        if (options.lane) this.lanes[options.lane] = item;
        if (item.age < 0) node.setAttribute('opacity', '0');
        this.place(item, 0);
        this.items.push(item);
        return item;
    }

    later(delay, callback) {
        this.timers.push({ at: this.time + delay, callback });
    }

    pointAt(item, t) {
        if (item.length !== undefined) return item.path.getPointAtLength(item.length * t);
        const points = item.path;
        const segments = points.length - 1;
        const scaled = Math.min(t * segments, segments - 1e-6);
        const i = Math.floor(scaled);
        const f = scaled - i;
        return {
            x: points[i].x + (points[i + 1].x - points[i].x) * f,
            y: points[i].y + (points[i + 1].y - points[i].y) * f
        };
    }

    place(item, t) {
        const p = this.pointAt(item, t);
        item.x = p.x;
        item.y = p.y;
        const scale = 1 + (item.scaleEnd - 1) * t;
        item.node.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${scale.toFixed(2)})`);
    }

    update(deltaTime) {
        this.time += deltaTime;
        for (let i = this.pulses.length - 1; i >= 0; i--) {
            const p = this.pulses[i];
            p.age += deltaTime;
            const f = Math.min(1, p.age / p.duration);
            p.element.setAttribute('opacity', (p.peak * (1 - f)).toFixed(2));
            if (f >= 1) this.pulses.splice(i, 1);
        }
        for (let i = this.flashes.length - 1; i >= 0; i--) {
            const f = this.flashes[i];
            f.age += deltaTime;
            const t = Math.min(1, f.age / f.duration);
            const scale = 0.4 + 0.9 * t;
            f.ring.setAttribute('transform', `translate(${f.x} ${f.y}) scale(${scale.toFixed(2)}) translate(${-f.x} ${-f.y})`);
            f.ring.setAttribute('opacity', (0.95 * (1 - t)).toFixed(2));
            if (t >= 1) {
                f.ring.remove();
                this.flashes.splice(i, 1);
            }
        }
        for (let i = this.timers.length - 1; i >= 0; i--) {
            if (this.timers[i].at <= this.time) this.timers.splice(i, 1)[0].callback();
        }
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            if (item.removed) {
                this.items.splice(i, 1);
                continue;
            }
            if (item.done) {
                if (!item.fadeOut) continue;
                item.fadeAge += deltaTime;
                const opacity = 1 - item.fadeAge / item.fadeOut;
                if (opacity <= 0) this.remove(item);
                else item.node.setAttribute('opacity', opacity.toFixed(2));
                continue;
            }
            item.age += deltaTime;
            if (item.age < 0) continue;
            item.node.setAttribute('opacity', '1');
            const linear = Math.min(1, item.age / item.duration);
            item.progress = linear;
            const t = item.ease ? linear * linear * (3 - 2 * linear) : linear;
            this.place(item, t);
            if (linear >= 1) {
                item.done = true;
                if (item.onDone) item.onDone(item);
                if (!item.keep && !item.fadeOut && !item.removed) this.remove(item);
            }
        }
    }

    remove(item) {
        item.removed = true;
        item.done = true;
        item.node.remove();
    }

    clear() {
        for (const item of this.items) item.node.remove();
        for (const f of this.flashes) f.ring.remove();
        for (const p of this.pulses) p.element.setAttribute('opacity', '0');
        this.items.length = 0;
        this.timers.length = 0;
        this.flashes.length = 0;
        this.pulses.length = 0;
        this.lanes = {};
    }
}
