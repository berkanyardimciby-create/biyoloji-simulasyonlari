// state.js — Ortak durum nesnesi
// Tüm sahneler bu nesneyi okur; bir değişiklik (ör. yağmur) her sahneyi etkiler.

const INITIAL_STATE = {
    // Simülasyon
    isRunning: true,
    speed: 1,               // 1× veya 2× (Hızlandır düğmesi)
    time: 0,                // ms, duraklatınca durur
    currentScene: 'plant',  // plant | leaf | chloroplast | products

    // Çevre etkenleri (Aşama 3-5 ve 9'da kontrollere bağlanacak)
    sunHour: 12,            // 0-24 (güneş sürüklenerek ya da Saat kaydırıcısıyla)
    sunIntensity: 1,        // 0-1, model.js'teki sunIntensityAt(sunHour) ile her karede
    waterFlow: 1,           // 0-1, kökten yaprağa su akış hızı (gece yavaşlar)
    lightColor: 'white',    // white | red | green | blue-violet
    soilSurfaceMoisture: 0.7, // 0-1, toprağın üst katmanı (yağmurla hemen ıslanır)
    soilMoisture: 0.7,      // 0-1, kök bölgesi (yüzeyi gecikmeyle izler)
    isRaining: false,
    cloudCover: 0,          // 0-1, yağmur bulutunun güneşi kapatma oranı
    rainTimeLeft: 0,        // ms
    co2Level: 0.04,         // % (normal hava ≈ %0.04), inek yaklaşınca artar
    climate: 'mild',        // cool | mild | hot | veryhot — günün en yüksek sıcaklığını belirler
    temperature: 25,        // °C, saate ve havaya göre her karede hesaplanır; enzimleri etkiler
    photosynthesisRate: 0,  // 0-1, sınırlayıcı faktör modeline göre o anki hız (gösterge)
    limitingFactor: 'light', // light | co2 | water | temperature
    noneLimiting: false,     // bütün etkenler ≥ 0,95: belirgin bir sınırlayan yok
    co2Uptake: 0,           // 0-1, yaprağa giren CO₂ (ortam CO₂'si × stoma açıklığı)
    cowPosition: 0,         // 0 = uzak, 1 = bitkinin yanında
    cowTarget: 0,           // ineğin yürüdüğü hedef konum

    // Bitkinin su durumu (Aşama 4)
    leafWater: 1,           // 0-1, yaprağın su içeriği
    turgor: 1,              // 0-1, 1 = dik yaprak, 0 = tamamen sarkık
    stomataOpenness: 1,     // 0-1
    stomataOpen: true,

    // Stoklar (Bölüm 6)
    // ATP + ADP = 4 ve NADPH + NADP⁺ = 2 birim (Calvin 2 ATP'ye 1 NADPH harcar):
    // ışık reaksiyonları ADP → ATP ve NADP⁺ → NADPH yapar, Calvin döngüsü geri çevirir.
    // Stok küçüktür: ışık değişince (renk, gece) etkisi birkaç saniyede görülür
    ATP: 3,
    NADPH: 1.5,
    ADP: 1,
    NADP: 0.5,
    lightReactionRate: 0,   // birim/sn: o anda üretilen ATP (görsel döngü hızı buna bağlı)
    calvinRate: 0,          // tur/sn: Calvin döngüsünün o anki hızı (Aşama 8'de canlanacak)
    atomView: true,         // yakın sahnelerde moleküller atomlarıyla gösterilir
    CO2_yaprak: 0,
    PGAL_toplam: 0,
    glikoz: 0,
    su_yaprak: 0,           // yaprağa ulaşan su damlacığı sayısı
    mineral_Mg: 0,          // yaprağa ulaşan Mg sayısı
    mineral_N: 0            // yaprağa ulaşan N sayısı
};

const state = { ...INITIAL_STATE };

function resetState() {
    Object.assign(state, INITIAL_STATE);
}
