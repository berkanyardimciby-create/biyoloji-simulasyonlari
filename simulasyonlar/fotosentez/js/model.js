// model.js — Fotosentez hızı hesabı (bilimsel model)
// Aşama 3: güneşin konumundan ışık şiddeti. Aşama 4: toprak nemi → yaprak suyu → stoma.
// Sınırlayıcı faktör modeli Aşama 11'de.

const clampValue = (value, min, max) => Math.min(max, Math.max(min, value));

// Güneşin ufuktan yüksekliği: 06:00 ve 18:00'de 0, 12:00'de 1, gece negatif
function sunElevation(hour) {
    return Math.sin(Math.PI * (hour - 6) / 12);
}

// Işık şiddeti (0–1): sabah/akşam zayıf, öğlen en yüksek, gece 0
function sunIntensityAt(hour) {
    return Math.max(0, sunElevation(hour));
}

// ---- Işık rengi filtresi (Aşama 9) ----
// Klorofil kırmızı ve mavi-mor ışığı iyi soğurur; yeşil ışığın çoğu yansır (yaprak bu yüzden
// yeşil görünür) → yeşil ışıkta fotosentez yavaşlar ama durmaz. Verimler yaklaşık değerdir.
const LIGHT_COLORS = {
    white: { efficiency: 1.0, beam: '#ffe27a', name: 'Beyaz', note: 'tüm renkler' },
    red: { efficiency: 0.95, beam: '#ff5a4f', name: 'Kırmızı', note: 'klorofil iyi soğurur' },
    // Yeşil 0,55 iken öğlen hız hiç düşmüyordu (CO₂ sınırlıyordu); 0,15'te öğlen de belirgin
    // düşer (0,68 → 0,40) ama sıfıra yaklaşmaz (09:00'da 0,29). Daha düşüğü akşam döngüyü durdurur.
    green: { efficiency: 0.15, beam: '#3dbb4f', name: 'Yeşil', note: 'az soğurulur, çoğu yansır' },
    'blue-violet': { efficiency: 0.9, beam: '#7067ff', name: 'Mavi-mor', note: 'klorofil iyi soğurur' }
};

function lightColorInfo() {
    return LIGHT_COLORS[state.lightColor] || LIGHT_COLORS.white;
}

// Fotosentezde kullanılabilen ışık = güneş şiddeti × rengin verimi
function effectiveLight() {
    return state.sunIntensity * lightColorInfo().efficiency;
}

// Suyun kökten yaprağa taşınma hızı (0–1, 1 = öğle ve nemli toprak).
// Çekiş: gündüz terleme suyu yukarı çeker; gece terleme çok azalır, akış neredeyse durur
// ama sıfırlanmaz (kök basıncı). Öğle 1 · 09:00 ≈ 0,64 · 07:00 ≈ 0,17 · gece 0,1.
// Kaynak: kök bölgesindeki toprak kurudukça kök az su bulur.
function waterFlowTarget(sunIntensity, soilMoisture) {
    const pull = 0.1 + 0.9 * Math.pow(sunIntensity, 1.5);
    const supply = clampValue((soilMoisture - 0.08) / 0.5, 0.03, 1);
    return pull * supply;
}

// ---- Toprak nemi ve yaprağın su dengesi (Aşama 4) ----
// Zincir: yağmur → toprak yüzeyi ıslanır → su derine (kök bölgesine) iner → kök alır →
// ksilemde birkaç saniyelik yolculuk → yaprak suyu artar → yaprak dikleşir → stoma açılır.

const RAIN_DURATION = 6000;      // ms (simülasyon zamanı)
const XYLEM_DELAY = 5000;        // ms: kökten giren suyun yaprağa varma süresi
const uptakeHistory = [];        // [zaman, kök alımı] — ksilem gecikmesi için

// Bulutlanma: yağmurda gökyüzü kapanır, ışık ~%75 azalır (yoğun yağmur bulutu ışığın
// çoğunu keser), hava ~4 °C serinler;
// yağmur bitince bulutlar birkaç saniyede dağılır
const CLOUD_LIGHT_LOSS = 0.75;
const CLOUD_COOLING = 4;

function updateCloudCover(deltaTime) {
    const target = state.isRaining ? 1 : 0;
    const time = target > state.cloudCover ? 1500 : 6000;
    state.cloudCover += (target - state.cloudCover) * Math.min(1, deltaTime / time);
}

function startRain() {
    state.isRaining = true;
    state.rainTimeLeft = RAIN_DURATION;
}

function delayedUptake(now) {
    while (uptakeHistory.length > 1 && uptakeHistory[1][0] <= now - XYLEM_DELAY) uptakeHistory.shift();
    return uptakeHistory.length ? uptakeHistory[0][1] : state.waterFlow;
}

function updateSoilAndPlantWater(deltaTime) {
    const dt = deltaTime / 1000;
    const light = state.sunIntensity;

    // 1) Toprak yüzeyi: yağmurla hızla ıslanır, yoksa kurur (güneş güçlüyse daha hızlı)
    if (state.isRaining) {
        state.soilSurfaceMoisture = Math.min(1, state.soilSurfaceMoisture + 0.25 * dt);
        state.rainTimeLeft -= deltaTime;
        if (state.rainTimeLeft <= 0) state.isRaining = false;
    } else {
        state.soilSurfaceMoisture = Math.max(0, state.soilSurfaceMoisture - (0.004 + 0.012 * light) * dt);
    }

    // 2) Kök bölgesi yüzeyi gecikmeyle izler: su ~4 sn'de derine iner, kuruma daha yavaş
    const gap = state.soilSurfaceMoisture - state.soilMoisture;
    const lag = gap > 0 ? 4000 : 12000;
    state.soilMoisture += gap * Math.min(1, deltaTime / lag);

    // 3) Kökten alınan su = akış hızı (ışık çekişi × topraktaki su); ~1 sn'de hedefe yaklaşır
    const flowTarget = waterFlowTarget(light, state.soilMoisture);
    state.waterFlow += (flowTarget - state.waterFlow) * Math.min(1, deltaTime / 1000);

    // 4) Yaprağa varan su, kökten birkaç saniye önce alınan sudur (ksilem yolculuğu)
    if (deltaTime > 0) uptakeHistory.push([state.time, state.waterFlow]);
    const inflow = delayedUptake(state.time) * 0.08;
    // Terleme: ışıkla ve sıcaklıkla artar, stoma kapandıkça azalır; gece çok az.
    // Sıcak öğlede yaprak su kaybeder → stoma kapanır → öğle depresyonu
    const heat = clampValue(state.temperature / 27, 0.5, 1.8);
    const transpiration = 0.004 + 0.05 * light * state.stomataOpenness * heat;
    state.leafWater = clampValue(state.leafWater + (inflow - transpiration) * dt, 0, 1);

    // 5) Turgor (yaprağın dikliği) ve stoma açıklığı yaprağın suyuna bağlı
    const turgorTarget = clampValue((state.leafWater - 0.25) / 0.5, 0, 1);
    state.turgor += (turgorTarget - state.turgor) * Math.min(1, deltaTime / 1500);
    // Stoma: yaprakta su azsa kapanır; karanlıkta da kapanır (ışıkta açılır)
    const waterOpen = clampValue((state.leafWater - 0.35) / 0.3, 0, 1);
    const lightOpen = clampValue(0.1 + light / 0.15, 0.1, 1);
    state.stomataOpenness = waterOpen * lightOpen;
    state.stomataOpen = state.stomataOpenness > 0.5;
}

function resetPlantWater() {
    uptakeHistory.length = 0;
}

// ---- İnek ve CO₂ (Aşama 5) ----
// İnek solunumla CO₂ verir; yaklaştıkça bitkinin çevresindeki CO₂ artar.
// Değerler görsel ölçektir: normal hava %0,04 → inek yanındayken ~3 katı (Aşama 11'de ayarlanacak).

const COW_WALK_SPEED = 0.3;      // konum birimi / sn (uzaktan yakına ~3,3 sn)

function updateCowAndCO2(deltaTime) {
    const step = COW_WALK_SPEED * deltaTime / 1000;
    const diff = state.cowTarget - state.cowPosition;
    state.cowPosition += clampValue(diff, -step, step);

    // CO₂ bulutu bitkiye ~2 sn'de ulaşır / dağılır
    const target = 0.04 + 0.08 * state.cowPosition;
    state.co2Level += (target - state.co2Level) * Math.min(1, deltaTime / 2000);
    // Yaprağa giren CO₂ (0–1): ortamdaki CO₂ × stoma açıklığı
    state.co2Uptake = clampValue(state.co2Level / 0.12, 0, 1) * state.stomataOpenness;
}

// ---- Işığa bağımlı reaksiyonlar ve ATP / NADPH stokları (Aşama 7) ----
// Işık + su → ADP'den ATP, NADP⁺'dan NADPH. Calvin döngüsü (CO₂ varsa) bunları harcar
// ve ADP / NADP⁺ olarak geri verir. Stok dolarsa (ADP, NADP⁺ kalmazsa) ışık reaksiyonları
// yavaşlar; ışık yoksa stok birkaç saniyede tükenir ve Calvin durur.
// Hızlar görsel ölçektir; Aşama 11'de sınırlayıcı faktör modeliyle ayarlanacak.

// birim/sn, öğle güneşi + yeterli su. Öğlen normal havada CO₂ ile kabaca dengede olacak
// düzeyde (Aşama 9): böylece yeşil ışık gibi ışığı azaltan durumlar hızı görünür biçimde düşürür
const MAX_LIGHT_PRODUCTION = 1;
const CALVIN_MAX = 1.2;          // tur/sn; her tur 2 ATP + 1 NADPH (ders kitabı şeması)

function updateEnergy(deltaTime) {
    const dt = deltaTime / 1000;
    if (dt <= 0) return;

    // Işık reaksiyonları: ışık × su (fotoliz için yaprakta su gerekir)
    const water = clampValue(state.leafWater / 0.3, 0, 1);
    const potential = MAX_LIGHT_PRODUCTION * effectiveLight() * water * dt;
    // Calvin her turda 2 ATP + 1 NADPH harcadığı için NADPH yarı hızda üretilir;
    // böylece iki stok birlikte dolar ve gece birlikte tükenir
    const atpMade = Math.min(potential, state.ADP);
    const nadphMade = Math.min(potential / 2, state.NADP);
    state.ATP += atpMade;
    state.ADP -= atpMade;
    state.NADPH += nadphMade;
    state.NADP -= nadphMade;
    state.lightReactionRate = atpMade / dt;

    // Calvin döngüsü: CO₂ stomadan gelir; gece yaprak içinde solunum CO₂'si de vardır,
    // bu yüzden gece Calvin'i durduran CO₂ değil, ATP ve NADPH'nin bitmesidir
    const darkness = clampValue(1 - state.sunIntensity / 0.08, 0, 1);
    const co2Supply = Math.max(state.co2Uptake, 0.6 * darkness);
    // Calvin, stokların doluluğuyla orantılı çalışır: ışık azalınca (renk, akşam, gece)
    // stok boşaldıkça birkaç saniyede yavaşlar
    const stockFactor = Math.min(1, state.ATP / 4, state.NADPH / 2);
    // Calvin'in enzimleri sıcaklıktan etkilenir (optimum ~30 °C)
    const heat = temperatureFactor(state.temperature);
    const turns = Math.min(CALVIN_MAX * co2Supply * stockFactor * heat * dt, state.ATP / 2, state.NADPH);
    state.ATP -= 2 * turns;
    state.ADP += 2 * turns;
    state.NADPH -= turns;
    state.NADP += turns;
    state.calvinRate = turns / dt;
}

// ---- Sınırlayıcı faktörler (Aşama 11) ----
// Fotosentez hızı en kısıtlayıcı etkene göre belirlenir:
//   hız = min(ışık terimi, CO₂ terimi, su terimi) × sıcaklık etkisi
// Işık ve CO₂ terimleri doygunluk eğrisidir (önce artar, sonra düzleşir); sıcaklık çan
// eğrisidir (optimum ~30 °C, yüksek sıcakta enzimler bozulur). Değerler yaklaşıktır.

// Doygunluk eğrisi: x = 0 → 0, x = 1 → 1, k küçüldükçe daha erken düzleşir
const saturating = (x, k) => Math.max(0, x) * (1 + k) / (Math.max(0, x) + k);

function lightTerm(light) {
    return saturating(light, 0.35);
}

function co2Term(co2Level) {
    return saturating(co2Level / 0.12, 0.3);
}

// Toprak nemi → köke giren su; su azalınca stomalar da kapanır
function waterTerm(soilMoisture) {
    return clampValue((soilMoisture - 0.08) / 0.5, 0, 1);
}

// Sıcaklık saate göre değişir: gece serin, öğleden sonra (~14:00) en sıcak.
// Hava seçimi günün en yüksek sıcaklığını belirler; gece ~12 °C daha serindir.
const CLIMATES = {
    cool: { name: 'Serin', max: 18 },
    mild: { name: 'Ilık', max: 28 },
    hot: { name: 'Sıcak', max: 36 },
    veryhot: { name: 'Çok sıcak', max: 44 }
};

function temperatureAt(hour) {
    const max = (CLIMATES[state.climate] || CLIMATES.mild).max;
    const daily = Math.max(0, Math.sin(Math.PI * (hour - 6) / 16));   // 06:00 ve 22:00'de 0, 14:00'te 1
    return max - 12 + 12 * daily;
}

function temperatureFactor(celsius) {
    if (celsius <= 0) return 0;
    if (celsius <= 30) return Math.sin(Math.PI / 2 * celsius / 30);
    return Math.max(0, 1 - ((celsius - 30) / 15) ** 2);   // 45 °C'de enzimler çalışmaz
}

// Verilen koşullarda (kararlı durumda) fotosentez hızı ve sınırlayan etken
// leafWaterOpen: yaprağın su durumuna bağlı stoma açıklığı (öğle depresyonunda düşer)
function steadyRate({ light, co2, water, temperature, leafWaterOpen = 1 }) {
    const terms = {
        light: lightTerm(light),
        co2: co2Term(co2),
        water: Math.min(waterTerm(water), leafWaterOpen),
        temperature: temperatureFactor(temperature)
    };
    const rate = Math.min(terms.light, terms.co2, terms.water) * terms.temperature;
    const limiting = Object.keys(terms).reduce((a, b) => (terms[b] < terms[a] ? b : a));
    return { rate, terms, limiting };
}

function currentConditions() {
    return {
        light: effectiveLight(),
        co2: state.co2Level,
        water: state.soilMoisture,
        temperature: state.temperature,
        leafWaterOpen: clampValue((state.leafWater - 0.35) / 0.3, 0, 1)
    };
}

// Bütün etkenler bunun üstündeyse belirgin bir sınırlayan yoktur (ör. 27 °C'de sıcaklık
// hızı yalnızca %1 düşürür; "sınırlayan: SICAKLIK" demek yanıltıcı olur)
const NONE_LIMITING = 0.95;

function updateRateIndicator() {
    const { rate, limiting, terms } = steadyRate(currentConditions());
    state.photosynthesisRate = rate;
    state.limitingFactor = limiting;
    state.noneLimiting = Math.min(...Object.values(terms)) >= NONE_LIMITING;
}
