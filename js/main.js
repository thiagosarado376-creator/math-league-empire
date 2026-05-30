// Inicializar o jogo
window.addEventListener('DOMContentLoaded', () => {
    // Verificar se existe jogo salvo
    const hasSave = saveManager.exists();
    
    if (hasSave) {
        const saved = saveManager.load();
        gameEngine.loadGameState(saved);
    }
    
    // Inicializar UI
    uiManager.init();
});

// Auto-save a cada 30 segundos
setInterval(() => {
    if (gameEngine.playerClub) {
        saveManager.save(gameEngine.getGameState());
    }
}, 30000);