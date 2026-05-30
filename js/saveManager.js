class SaveManager {
    constructor() {
        this.SAVE_KEY = 'mathLeagueEmpireSave';
    }

    save(gameData) {
        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(gameData));
            console.log('Jogo salvo com sucesso');
        } catch (e) {
            console.error('Erro ao salvar jogo:', e);
        }
    }

    load() {
        try {
            const data = localStorage.getItem(this.SAVE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Erro ao carregar jogo:', e);
            return null;
        }
    }

    clear() {
        localStorage.removeItem(this.SAVE_KEY);
    }

    exists() {
        return localStorage.getItem(this.SAVE_KEY) !== null;
    }
}

const saveManager = new SaveManager();