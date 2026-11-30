// main.js — Başlatma ve tek ana animasyon döngüsü (requestAnimationFrame)

let lastFrameTime = 0;

function mainLoop(now) {
    // Bir sonraki kare en başta istenir: bir sahnede hata olsa bile simülasyon donmaz
    requestAnimationFrame(mainLoop);
    // Sekme arka plandayken biriken süre tek karede uygulanmasın; rAF zaman damgası
    // başlatma anından önce olabildiği için negatif değer de sıfırlanır
    const frameDelta = Math.max(0, Math.min(now - lastFrameTime, 50));
    lastFrameTime = now;

    // Duraklatılmışken de çizim güncellenir (ör. güneş sürüklenince gökyüzü değişir);
    // yalnızca zaman ilerlemez
    const deltaTime = state.isRunning ? frameDelta * state.speed : 0;
    state.time += deltaTime;
    updateCloudCover(deltaTime);
    state.sunIntensity = sunIntensityAt(state.sunHour) * (1 - CLOUD_LIGHT_LOSS * state.cloudCover);
    state.temperature = temperatureAt(state.sunHour) - CLOUD_COOLING * state.cloudCover;
    const wasRaining = state.isRaining;
    updateSoilAndPlantWater(deltaTime);
    updateCowAndCO2(deltaTime);
    updateEnergy(deltaTime);
    updateRateIndicator();
    updateRateGauge();
    if (wasRaining !== state.isRaining) updateControls();   // yağmur bitince düğme yeniden açılır
    if (state.currentScene === 'plant') updateOutdoorScene(deltaTime);
    else if (state.currentScene === 'leaf') updateLeafScene(deltaTime);
    else if (state.currentScene === 'chloroplast') updateChloroplastScene(deltaTime);
    else if (state.currentScene === 'light') updateLightScene(deltaTime);
    else if (state.currentScene === 'calvin') updateCalvinScene(deltaTime);
    else if (state.currentScene === 'products') updateProductsScene(deltaTime);
    else if (state.currentScene === 'membrane') updateChloroScene(deltaTime);
    else if (state.currentScene === 'graphs') updateGraphsScene(deltaTime);
}

function initializeApp() {
    resetState();
    initOutdoorScene();
    initLeafScene();
    initChloroplastScene();
    initLightScene();
    initCalvinScene();
    initProductsScene();
    initChloroScene();
    initGraphsScene();
    initializeUI();
    lastFrameTime = performance.now();
    requestAnimationFrame(mainLoop);
}

document.addEventListener('DOMContentLoaded', initializeApp);
