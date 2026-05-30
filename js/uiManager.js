class UIManager {
    constructor() {
        this.currentScreen = 'home';
        this.currentMatch = null;
        this.currentOpponent = null;
        this.shootoutState = null;
        this.currentDivisionView = 5;
    }

    init() {
        this.render();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Delegação de eventos global
        document.addEventListener('click', (e) => this.handleClick(e));
        document.addEventListener('keypress', (e) => this.handleKeyPress(e));
    }

    handleClick(e) {
        const target = e.target;
        const action = target.dataset.action;

        if (!action) return;

        switch (action) {
            case 'start-new-game':
                this.startNewGame();
                break;
            case 'load-game':
                this.loadGame();
                break;
            case 'screen':
                this.changeScreen(target.dataset.screen);
                break;
            case 'division-view':
                this.currentDivisionView = parseInt(target.dataset.division);
                this.render();
                break;
            case 'next-match':
                this.startNextMatch();
                break;
            case 'confirm-answer':
                this.confirmAnswer();
                break;
            case 'view-division':
                const div = parseInt(target.dataset.division);
                this.currentDivisionView = div;
                this.changeScreen('divisions');
                break;
        }
    }

    handleKeyPress(e) {
        if (e.key === 'Enter' && this.currentScreen === 'match') {
            const input = document.querySelector('.answer-input');
            if (input && !input.disabled) {
                this.confirmAnswer();
            }
        }
    }

    startNewGame() {
        const name = document.querySelector('input[name="club-name"]')?.value || 'Meu Clube';
        gameEngine.createPlayerClub(name);
        gameEngine.startNewSeason();
        this.changeScreen('dashboard');
        this.saveGame();
    }

    loadGame() {
        const saved = saveManager.load();
        if (saved) {
            gameEngine.loadGameState(saved);
            this.changeScreen('dashboard');
        } else {
            alert('Nenhum jogo salvo encontrado');
        }
    }

    changeScreen(screenName) {
        this.currentScreen = screenName;
        this.render();
    }

    startNextMatch() {
        const division = gameEngine.currentDivision;
        const standings = gameEngine.getStandingsForDivision(division);
        const playerClub = gameEngine.getPlayerClubFromLeague();
        
        // Encontrar oponentes não jogados
        const opponents = standings.filter(c => 
            c.id !== 999 && 
            !this.hasAlreadyPlayed(playerClub, c)
        );
        
        if (opponents.length === 0) {
            // Temporada completa
            gameEngine.completeSeason();
            this.changeScreen('season-end');
            this.saveGame();
            return;
        }
        
        // Selecionar oponente aleatório
        this.currentOpponent = opponents[Math.floor(Math.random() * opponents.length)];
        this.startMatch();
    }

    hasAlreadyPlayed(club1, club2) {
        // Verificar histórico de partidas (simplificado)
        // Em um jogo real, você teria um registro de matches
        return false; // Para agora, sempre começar nova partida
    }

    startMatch() {
        const playerChallenge = matchSystem.generateAIChallenge(
            gameEngine.currentDivision,
            gameEngine.playerClub.forca
        );
        
        const opponentChallenge = matchSystem.generateAIChallenge(
            gameEngine.currentDivision,
            this.currentOpponent.forca
        );
        
        this.shootoutState = {
            playerScore: 0,
            opponentScore: 0,
            round: 1,
            playerAttempts: [],
            opponentAttempts: [],
            playerTimeLimit: playerChallenge.aiSpeed,
            timeRemaining: playerChallenge.aiSpeed,
            currentChallenge: playerChallenge,
            opponentChallenge: opponentChallenge
        };
        
        this.changeScreen('match');
        this.startTimer();
    }

    startTimer() {
        const timerElement = document.querySelector('.timer');
        if (!timerElement) return;

        let timeLeft = this.shootoutState.timeRemaining;
        this.shootoutState.timerInterval = setInterval(() => {
            timeLeft--;
            this.shootoutState.timeRemaining = timeLeft;
            timerElement.textContent = timeLeft.toString();
            
            if (timeLeft <= 3) {
                timerElement.classList.add('warning');
            }
            
            if (timeLeft <= 0) {
                clearInterval(this.shootoutState.timerInterval);
                this.playerFailed();
            }
            
            this.render();
        }, 1000);
    }

    confirmAnswer() {
        clearInterval(this.shootoutState.timerInterval);
        
        const input = document.querySelector('.answer-input');
        const answer = parseInt(input.value);
        const correctAnswer = this.shootoutState.currentChallenge.answer;
        
        if (answer === correctAnswer) {
            this.playerScored();
        } else {
            this.playerFailed();
        }
    }

    playerScored() {
        this.shootoutState.playerScore++;
        this.shootoutState.playerAttempts.push(true);
        this.nextPenalty();
    }

    playerFailed() {
        this.shootoutState.playerAttempts.push(false);
        this.nextPenalty();
    }

    nextPenalty() {
        const playerAttempts = this.shootoutState.playerAttempts.length;
        const opponentAttempts = this.shootoutState.opponentAttempts.length;

        // Simular tentativa do oponente
        if (playerAttempts > opponentAttempts) {
            const success = this.shootoutState.opponentChallenge.success;
            if (success) {
                this.shootoutState.opponentScore++;
            }
            this.shootoutState.opponentAttempts.push(success);
        }

        // Verificar fim da partida
        if (this.isShootoutOver()) {
            this.endMatch();
        } else {
            // Próxima tentativa do jogador
            const newChallenge = matchSystem.generateAIChallenge(
                gameEngine.currentDivision,
                gameEngine.playerClub.forca
            );
            this.shootoutState.currentChallenge = newChallenge;
            this.shootoutState.timeRemaining = newChallenge.aiSpeed;
            this.shootoutState.round++;
            this.changeScreen('match');
            this.startTimer();
        }
    }

    isShootoutOver() {
        const p = this.shootoutState.playerScore;
        const o = this.shootoutState.opponentScore;
        const pAttempts = this.shootoutState.playerAttempts.length;
        const oAttempts = this.shootoutState.opponentAttempts.length;

        if (pAttempts <= 5 || oAttempts <= 5) {
            if (pAttempts === 5 && oAttempts === 5) {
                return p !== o;
            }
            return false;
        }

        if (pAttempts === oAttempts) {
            return p !== o;
        }

        return false;
    }

    endMatch() {
        const playerGoals = this.shootoutState.playerScore;
        const opponentGoals = this.shootoutState.opponentScore;

        gameEngine.completeMatch(playerGoals, opponentGoals, this.currentOpponent);
        this.changeScreen('match-result');
        this.saveGame();
    }

    saveGame() {
        saveManager.save(gameEngine.getGameState());
    }

    render() {
        const app = document.querySelector('#app');
        app.innerHTML = this.getScreenHTML();
    }

    getScreenHTML() {
        switch (this.currentScreen) {
            case 'home':
                return this.getHomeScreen();
            case 'dashboard':
                return this.getDashboardScreen();
            case 'match':
                return this.getMatchScreen();
            case 'match-result':
                return this.getMatchResultScreen();
            case 'season-end':
                return this.getSeasonEndScreen();
            case 'standings':
                return this.getStandingsScreen();
            case 'divisions':
                return this.getDivisionsScreen();
            case 'museum':
                return this.getMuseumScreen();
            case 'statistics':
                return this.getStatisticsScreen();
            case 'achievements':
                return this.getAchievementsScreen();
            default:
                return this.getHomeScreen();
        }
    }

    getHomeScreen() {
        const hasSave = saveManager.exists();
        return `
            <div class="container">
                <div class="content">
                    <div class="home-screen">
                        <h1 style="color: #667eea; font-size: 48px; margin-bottom: 20px;">⚽ Math League Empire</h1>
                        <p class="welcome-message">Bem-vindo ao jogo de gerenciamento de clubes mais desafiador!</p>
                        
                        <div class="club-creation">
                            <h2>Criar Novo Jogo</h2>
                            <div class="form-group">
                                <label for="club-name">Nome do Seu Clube:</label>
                                <input type="text" id="club-name" name="club-name" placeholder="Digite o nome do seu clube" value="Meu Clube Matemático">
                            </div>
                            <button class="btn-primary" data-action="start-new-game">Começar Novo Jogo</button>
                        </div>
                        
                        ${hasSave ? `<button class="btn-secondary" data-action="load-game" style="width: 100%; margin-top: 20px;">Carregar Jogo Salvo</button>` : ''}
                    </div>
                </div>
            </div>
        `;
    }

    getDashboardScreen() {
        const playerClub = gameEngine.playerClub;
        const standings = gameEngine.getStandingsForDivision(gameEngine.currentDivision);
        const position = standings.findIndex(c => c.id === 999) + 1;

        return `
            <div class="container">
                <div class="header">
                    <div>
                        <h1>${playerClub.nome}</h1>
                        <p style="color: #999; margin-top: 5px;">Divisão ${gameEngine.currentDivision} • Posição: ${position}º</p>
                    </div>
                    <div class="header-info">
                        <div class="info-block">
                            <div class="info-label">Temporada</div>
                            <div class="info-value">${gameEngine.season}</div>
                        </div>
                        <div class="info-block">
                            <div class="info-label">Vitórias</div>
                            <div class="info-value">${playerClub.wins}</div>
                        </div>
                        <div class="info-block">
                            <div class="info-label">Derrotas</div>
                            <div class="info-value">${playerClub.losses}</div>
                        </div>
                        <div class="info-block">
                            <div class="info-label">Pontos</div>
                            <div class="info-value">${playerClub.points}</div>
                        </div>
                    </div>
                </div>
                
                <div class="nav">
                    <button class="nav-btn active" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <div style="text-align: center;">
                        <h2>Próxima Partida</h2>
                        <p style="color: #999; margin: 20px 0;">Desafie seus conhecimentos matemáticos para ganhar</p>
                        <button class="btn-primary" data-action="next-match" style="max-width: 300px; margin: 0 auto; display: block;">Iniciar Partida</button>
                    </div>
                </div>
            </div>
        `;
    }

    getMatchScreen() {
        if (!this.shootoutState) {
            return '<div class="container"><div class="content">Erro ao carregar partida</div></div>';
        }

        const playerClub = gameEngine.playerClub;
        const opponent = this.currentOpponent;

        return `
            <div class="container">
                <div class="content">
                    <div class="match-screen">
                        <div class="match-header">
                            <div class="team">
                                <div class="team-name">${playerClub.nome}</div>
                                <div class="score">${this.shootoutState.playerScore}</div>
                            </div>
                            <div class="vs">vs</div>
                            <div class="team">
                                <div class="team-name">${opponent.nome}</div>
                                <div class="score">${this.shootoutState.opponentScore}</div>
                            </div>
                        </div>
                        
                        <div class="round-info">Rodada ${this.shootoutState.round} de Cobranças</div>
                        
                        <div class="timer-box">
                            <div class="timer-label">Tempo Restante</div>
                            <div class="timer">${this.shootoutState.timeRemaining}</div>
                        </div>
                        
                        <div class="question-box">
                            <div class="question-label">Resolva o problema:</div>
                            <div class="question">${this.shootoutState.currentChallenge.text}</div>
                            <input type="number" class="answer-input" placeholder="Sua resposta" autofocus>
                            <button class="btn-confirm" data-action="confirm-answer">Confirmar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getMatchResultScreen() {
        const playerGoals = this.shootoutState.playerScore;
        const opponentGoals = this.shootoutState.opponentScore;
        const playerWon = playerGoals > opponentGoals;

        return `
            <div class="container">
                <div class="content">
                    <div style="text-align: center;">
                        <h2 style="color: ${playerWon ? '#4caf50' : '#f44336'}; font-size: 32px; margin-bottom: 30px;">
                            ${playerWon ? '✓ Vitória!' : '✗ Derrota'}
                        </h2>
                        
                        <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 30px;">
                            <div style="font-size: 24px; font-weight: bold; margin-bottom: 20px;">
                                ${gameEngine.playerClub.nome} ${playerGoals} × ${opponentGoals} ${this.currentOpponent.nome}
                            </div>
                            
                            ${playerWon ? `
                                <div style="color: #4caf50; font-weight: bold; margin-bottom: 10px;">
                                    +3 Pontos
                                </div>
                            ` : ''}
                        </div>
                        
                        <button class="btn-primary" data-action="next-match">Próxima Partida</button>
                    </div>
                </div>
            </div>
        `;
    }

    getSeasonEndScreen() {
        const standings = gameEngine.getStandingsForDivision(gameEngine.currentDivision);
        const position = standings.findIndex(c => c.id === 999) + 1;
        const playerClub = gameEngine.playerClub;

        let message = '';
        let color = '#333';

        if (position === 1) {
            message = '🏆 Você é Campeão da Divisão!';
            color = '#4caf50';
        } else if (position <= 3) {
            message = '✓ Você foi Promovido!';
            color = '#4caf50';
        } else if (position > 7 && gameEngine.currentDivision < 5) {
            message = '✗ Você foi Rebaixado';
            color = '#f44336';
        } else {
            message = 'Temporada Completa';
        }

        return `
            <div class="container">
                <div class="content">
                    <div style="text-align: center;">
                        <h2 style="color: ${color}; font-size: 32px; margin-bottom: 30px;">${message}</h2>
                        
                        <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 30px;">
                            <h3 style="margin-bottom: 20px;">Resumo da Temporada ${gameEngine.season}</h3>
                            <div style="text-align: left; max-width: 500px; margin: 0 auto;">
                                <p><strong>Posição:</strong> ${position}º lugar</p>
                                <p><strong>Vitórias:</strong> ${playerClub.wins}</p>
                                <p><strong>Derrotas:</strong> ${playerClub.losses}</p>
                                <p><strong>Gols Marcados:</strong> ${playerClub.goalsFor}</p>
                                <p><strong>Gols Sofridos:</strong> ${playerClub.goalsAgainst}</p>
                                <p><strong>Pontos:</strong> ${playerClub.points}</p>
                            </div>
                        </div>
                        
                        <button class="btn-primary" data-action="next-match">Próxima Temporada</button>
                    </div>
                </div>
            </div>
        `;
    }

    getStandingsScreen() {
        const standings = gameEngine.getStandingsForDivision(gameEngine.currentDivision);
        const playerPosition = standings.findIndex(c => c.id === 999) + 1;
        const sortedStandings = gameEngine.getStandingsForDivision(gameEngine.currentDivision);

        let html = `
            <div class="container">
                <div class="header">
                    <h1>Classificação - Divisão ${gameEngine.currentDivision}</h1>
                </div>
                
                <div class="nav">
                    <button class="nav-btn" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn active" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <table class="standings-table">
                        <thead>
                            <tr>
                                <th>Posição</th>
                                <th>Clube</th>
                                <th>P</th>
                                <th>V</th>
                                <th>D</th>
                                <th>GF</th>
                                <th>GC</th>
                                <th>DG</th>
                                <th>Pts</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        sortedStandings.forEach((club, index) => {
            const isPlayer = club.id === 999;
            const df = gameEngine.calculateGoalDifference(club);
            const rowClass = isPlayer ? 'player-row' : '';
            
            html += `
                <tr class="${rowClass}">
                    <td class="position">${index + 1}</td>
                    <td class="club-name">${club.nome}</td>
                    <td>${club.matches}</td>
                    <td>${club.wins}</td>
                    <td>${club.losses}</td>
                    <td>${club.goalsFor}</td>
                    <td>${club.goalsAgainst}</td>
                    <td>${df > 0 ? '+' : ''}${df}</td>
                    <td><strong>${club.points}</strong></td>
                </tr>
            `;
        });

        html += `
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        return html;
    }

    getDivisionsScreen() {
        let html = `
            <div class="container">
                <div class="header">
                    <h1>Todas as Divisões</h1>
                </div>
                
                <div class="nav">
                    <button class="nav-btn" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn active" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <div class="division-tabs">
                        ${[1, 2, 3, 4, 5].map(div => `
                            <button class="division-tab ${this.currentDivisionView === div ? 'active' : ''}" 
                                    data-action="division-view" data-division="${div}">
                                Divisão ${div}
                            </button>
                        `).join('')}
                    </div>
                    
                    <table class="standings-table">
                        <thead>
                            <tr>
                                <th>Posição</th>
                                <th>Clube</th>
                                <th>Força</th>
                                <th>P</th>
                                <th>V</th>
                                <th>D</th>
                                <th>Pts</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        const standings = gameEngine.getStandingsForDivision(this.currentDivisionView);
        standings.forEach((club, index) => {
            html += `
                <tr>
                    <td class="position">${index + 1}</td>
                    <td class="club-name">${club.nome}</td>
                    <td>${club.forca}</td>
                    <td>${club.matches}</td>
                    <td>${club.wins}</td>
                    <td>${club.losses}</td>
                    <td><strong>${club.points}</strong></td>
                </tr>
            `;
        });

        html += `
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        return html;
    }

    getMuseumScreen() {
        const museum = gameEngine.playerClub.museum;
        const seasonHistory = museum.seasonHistory || [];

        let html = `
            <div class="container">
                <div class="header">
                    <h1>⚽ Museu do Clube</h1>
                </div>
                
                <div class="nav">
                    <button class="nav-btn" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn active" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <div class="museum-container">
                        <div class="museum-section">
                            <h2>Prêmios Conquistados</h2>
                            <div class="trophy-list">
        `;

        if (museum.trophies.length === 0) {
            html += '<p style="color: #999; text-align: center; grid-column: 1/-1;">Nenhum prêmio conquistado ainda</p>';
        } else {
            museum.trophies.forEach(trophy => {
                html += `
                    <div class="trophy-item">
                        <div class="trophy-icon">${trophy.icon}</div>
                        <div class="trophy-title">
                            ${trophy.type === 'league' ? `Campeão Divisão ${trophy.division}` : 'Copa Nacional'}
                        </div>
                        <div class="trophy-season">Temporada ${trophy.season}</div>
                    </div>
                `;
            });
        }

        html += `
                            </div>
                        </div>
                        
                        <div class="museum-section">
                            <h2>Histórico de Temporadas</h2>
                            <div style="overflow-x: auto;">
                                <table class="standings-table" style="width: 100%;">
                                    <thead>
                                        <tr>
                                            <th>Temporada</th>
                                            <th>Divisão</th>
                                            <th>Posição</th>
                                            <th>Vitórias</th>
                                            <th>Derrotas</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
        `;

        seasonHistory.slice().reverse().forEach(season => {
            let status = '—';
            if (season.promoted) status = '<span class="promotion">✓ Promovido</span>';
            if (season.relegated) status = '<span class="relegation">✗ Rebaixado</span>';
            
            html += `
                <tr>
                    <td>Temporada ${season.season}</td>
                    <td>Divisão ${season.division}</td>
                    <td>${season.position}º</td>
                    <td>${season.wins}</td>
                    <td>${season.losses}</td>
                    <td>${status}</td>
                </tr>
            `;
        });

        html += `
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        return html;
    }

    getStatisticsScreen() {
        const stats = gameEngine.playerStats;
        const winRate = stats.totalMatches > 0 ? ((stats.totalWins / stats.totalMatches) * 100).toFixed(1) : 0;
        const avgGoals = stats.totalMatches > 0 ? (stats.totalGoals / stats.totalMatches).toFixed(2) : 0;

        return `
            <div class="container">
                <div class="header">
                    <h1>Estatísticas</h1>
                </div>
                
                <div class="nav">
                    <button class="nav-btn" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn active" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <h2 style="margin-bottom: 20px;">Carreira Completa</h2>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-label">Temporadas</div>
                            <div class="stat-value">${stats.seasonHistory.length}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Partidas</div>
                            <div class="stat-value">${stats.totalMatches}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Vitórias</div>
                            <div class="stat-value">${stats.totalWins}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Derrotas</div>
                            <div class="stat-value">${stats.totalLosses}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Taxa de Vitória</div>
                            <div class="stat-value">${winRate}%</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Gols Marcados</div>
                            <div class="stat-value">${stats.totalGoals}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Média de Gols</div>
                            <div class="stat-value">${avgGoals}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Promoções</div>
                            <div class="stat-value">${stats.totalPromotions}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Rebaixamentos</div>
                            <div class="stat-value">${stats.totalRelegations}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Títulos de Ligga</div>
                            <div class="stat-value">${stats.leagueTitles}</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-label">Copa Nacional</div>
                            <div class="stat-value">${stats.cupTitles}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getAchievementsScreen() {
        const achievements = gameEngine.achievements;
        const achievementsList = [
            { key: 'firstVictory', name: 'Primeira Vitória', icon: '✓', description: 'Vencer sua primeira partida' },
            { key: 'firstPromotion', name: 'Primeira Promoção', icon: '⬆️', description: 'Ser promovido para uma divisão superior' },
            { key: 'firstTitle', name: 'Primeiro Título', icon: '🏆', description: 'Vencer um campeonato de divisão' },
            { key: 'oneHundredGoals', name: '100 Gols', icon: '⚽', description: 'Marcar 100 gols na carreira' },
            { key: 'fiveHundredGoals', name: '500 Gols', icon: '⚽⚽', description: 'Marcar 500 gols na carreira' },
            { key: 'oneHundredWins', name: '100 Vitórias', icon: '🏅', description: 'Conquistar 100 vitórias' },
            { key: 'nationalCupChampion', name: 'Campeão Nacional', icon: '👑', description: 'Vencer a Copa Nacional' },
            { key: 'divisionOneChampion', name: 'Campeão Divisão 1', icon: '⭐', description: 'Ser campeão da Divisão 1' },
            { key: 'tenSeasonsPlayed', name: '10 Temporadas', icon: '📅', description: 'Jogar 10 temporadas' },
            { key: 'fiftySeasonsPlayed', name: '50 Temporadas', icon: '📚', description: 'Jogar 50 temporadas' }
        ];

        let html = `
            <div class="container">
                <div class="header">
                    <h1>Conquistas</h1>
                </div>
                
                <div class="nav">
                    <button class="nav-btn" data-action="screen" data-screen="dashboard">Dashboard</button>
                    <button class="nav-btn" data-action="screen" data-screen="standings">Classificação</button>
                    <button class="nav-btn" data-action="screen" data-screen="divisions">Divisões</button>
                    <button class="nav-btn" data-action="screen" data-screen="museum">Museu</button>
                    <button class="nav-btn" data-action="screen" data-screen="statistics">Estatísticas</button>
                    <button class="nav-btn active" data-action="screen" data-screen="achievements">Conquistas</button>
                </div>
                
                <div class="content">
                    <div class="achievements-grid">
        `;

        achievementsList.forEach(ach => {
            const unlocked = achievements[ach.key];
            html += `
                <div class="achievement ${unlocked ? 'unlocked' : ''}">
                    <div class="achievement-icon">${ach.icon}</div>
                    <div class="achievement-name">${ach.name}</div>
                    <p style="font-size: 11px; color: #999; margin-top: 5px;">${ach.description}</p>
                </div>
            `;
        });

        html += `
                    </div>
                </div>
            </div>
        `;

        return html;
    }
}

const uiManager = new UIManager();