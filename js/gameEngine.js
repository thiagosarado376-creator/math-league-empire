class GameEngine {
    constructor() {
        this.playerClub = null;
        this.season = 0;
        this.currentDivision = 5;
        this.leagueStandings = {};
        this.cupParticipants = [];
        this.cupMatches = [];
        this.playerStats = {
            totalMatches: 0,
            totalWins: 0,
            totalLosses: 0,
            totalGoals: 0,
            totalErrors: 0,
            totalPromotions: 0,
            totalRelegations: 0,
            leagueTitles: 0,
            cupTitles: 0,
            seasonHistory: []
        };
        this.achievements = {
            firstVictory: false,
            firstPromotion: false,
            firstTitle: false,
            oneHundredGoals: false,
            fiveHundredGoals: false,
            oneHundredWins: false,
            nationalCupChampion: false,
            divisionOneChampion: false,
            tenSeasonsPlayed: false,
            fiftySeasonsPlayed: false
        };
        this.initializeLeague();
    }

    initializeLeague() {
        // Inicializar cada divisão
        for (let div = 1; div <= 5; div++) {
            this.leagueStandings[div] = [];
            const clubsInDivision = CLUBS_DATABASE.filter(c => c.divisao === div);
            clubsInDivision.forEach(club => {
                this.leagueStandings[div].push({
                    ...club,
                    matches: 0,
                    wins: 0,
                    losses: 0,
                    goalsFor: 0,
                    goalsAgainst: 0,
                    points: 0
                });
            });
            this.shuffleStandings(div);
        }
    }

    shuffleStandings(division) {
        // Fisher-Yates shuffle
        for (let i = this.leagueStandings[division].length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.leagueStandings[division][i], this.leagueStandings[division][j]] = 
            [this.leagueStandings[division][j], this.leagueStandings[division][i]];
        }
    }

    createPlayerClub(name, strength = 20) {
        this.playerClub = {
            id: 999,
            nome: name,
            forca: strength,
            divisao: 5,
            matches: 0,
            wins: 0,
            losses: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            points: 0,
            seasonHistory: [],
            museum: {
                leagueTitles: 0,
                cupTitles: 0,
                trophies: [],
                seasonHistory: []
            }
        };
        this.addPlayerToLeague();
    }

    addPlayerToLeague() {
        // Remover qualquer clone anterior
        this.leagueStandings[5] = this.leagueStandings[5].filter(c => c.id !== 999);
        // Adicionar jogador ao final da divisão 5
        this.leagueStandings[5].push(JSON.parse(JSON.stringify(this.playerClub)));
    }

    getPlayerClubFromLeague() {
        const standing = this.leagueStandings[this.currentDivision].find(c => c.id === 999);
        return standing;
    }

    startNewSeason() {
        this.season++;
        
        // Resetar estatísticas de época
        for (let div = 1; div <= 5; div++) {
            this.leagueStandings[div].forEach(club => {
                club.matches = 0;
                club.wins = 0;
                club.losses = 0;
                club.goalsFor = 0;
                club.goalsAgainst = 0;
                club.points = 0;
            });
        }
        
        this.addPlayerToLeague();
    }

    recordMatchResult(playerGoals, opponentGoals, opponentClub) {
        const playerClub = this.getPlayerClubFromLeague();
        
        // Atualizar estatísticas do jogador
        this.playerStats.totalMatches++;
        this.playerStats.totalGoals += playerGoals;
        
        // Atualizar clube do jogador
        playerClub.matches++;
        playerClub.goalsFor += playerGoals;
        playerClub.goalsAgainst += opponentGoals;
        
        let playerWon = false;
        if (playerGoals > opponentGoals) {
            playerClub.wins++;
            playerClub.points += 3;
            this.playerStats.totalWins++;
            playerWon = true;
            
            if (this.playerStats.totalWins === 1) {
                this.achievements.firstVictory = true;
            }
        } else {
            playerClub.losses++;
            this.playerStats.totalLosses++;
        }
        
        // Atualizar clube do oponente
        opponentClub.matches++;
        opponentClub.goalsFor += opponentGoals;
        opponentClub.goalsAgainst += playerGoals;
        
        if (playerWon) {
            opponentClub.losses++;
        } else {
            opponentClub.wins++;
            opponentClub.points += 3;
        }
    }

    completeMatch(playerGoals, opponentGoals, opponentClub) {
        this.recordMatchResult(playerGoals, opponentGoals, opponentClub);
        this.updateAchievements();
    }

    calculateGoalDifference(club) {
        return club.goalsFor - club.goalsAgainst;
    }

    getStandingsForDivision(division) {
        const standings = [...this.leagueStandings[division]];
        
        standings.sort((a, b) => {
            // 1. Pontos
            if (a.points !== b.points) {
                return b.points - a.points;
            }
            // 2. Vitórias
            if (a.wins !== b.wins) {
                return b.wins - a.wins;
            }
            // 3. Diferença de gols
            const difA = this.calculateGoalDifference(a);
            const difB = this.calculateGoalDifference(b);
            if (difA !== difB) {
                return difB - difA;
            }
            // 4. Sorteio aleatório (mas determinístico por ID para consistência)
            return a.id - b.id;
        });
        
        return standings;
    }

    completeSeason() {
        const division = this.currentDivision;
        const standings = this.getStandingsForDivision(division);
        const playerPosition = standings.findIndex(c => c.id === 999) + 1;
        
        // Registro de histórico
        const seasonRecord = {
            season: this.season,
            division: division,
            position: playerPosition,
            wins: this.playerClub.wins,
            losses: this.playerClub.losses,
            goalsFor: this.playerClub.goalsFor,
            goalsAgainst: this.playerClub.goalsAgainst,
            points: this.playerClub.points
        };
        
        this.playerStats.seasonHistory.push(seasonRecord);
        this.playerClub.museum.seasonHistory.push(seasonRecord);
        
        // Promoção
        if (playerPosition <= 3 && division > 1) {
            this.promotePlayer();
            seasonRecord.promoted = true;
            this.playerStats.totalPromotions++;
            
            if (this.playerStats.totalPromotions === 1) {
                this.achievements.firstPromotion = true;
            }
        }
        // Rebaixamento
        else if (playerPosition > 7 && division < 5) {
            this.relegatePlayer();
            seasonRecord.relegated = true;
            this.playerStats.totalRelegations++;
        }
        
        // Campeonato
        if (playerPosition === 1) {
            this.playerClub.museum.leagueTitles++;
            this.playerStats.leagueTitles++;
            this.playerClub.museum.trophies.push({
                type: 'league',
                division: division,
                season: this.season,
                icon: '🏆'
            });
            
            if (this.playerStats.leagueTitles === 1) {
                this.achievements.firstTitle = true;
            }
            if (division === 1) {
                this.achievements.divisionOneChampion = true;
            }
        }
    }

    promotePlayer() {
        this.currentDivision--;
        this.playerClub.forca = Math.min(this.playerClub.forca + 2, 99);
        this.addPlayerToLeague();
    }

    relegatePlayer() {
        this.currentDivision++;
        this.playerClub.forca = Math.max(this.playerClub.forca - 1, 20);
        this.addPlayerToLeague();
    }

    updateAchievements() {
        if (this.playerStats.totalGoals >= 100) {
            this.achievements.oneHundredGoals = true;
        }
        if (this.playerStats.totalGoals >= 500) {
            this.achievements.fiveHundredGoals = true;
        }
        if (this.playerStats.totalWins >= 100) {
            this.achievements.oneHundredWins = true;
        }
        if (this.season >= 10) {
            this.achievements.tenSeasonsPlayed = true;
        }
        if (this.season >= 50) {
            this.achievements.fiftySeasonsPlayed = true;
        }
    }

    getGameState() {
        return {
            playerClub: this.playerClub,
            season: this.season,
            currentDivision: this.currentDivision,
            leagueStandings: this.leagueStandings,
            playerStats: this.playerStats,
            achievements: this.achievements,
            cupMatches: this.cupMatches,
            cupParticipants: this.cupParticipants
        };
    }

    loadGameState(state) {
        this.playerClub = state.playerClub;
        this.season = state.season;
        this.currentDivision = state.currentDivision;
        this.leagueStandings = state.leagueStandings;
        this.playerStats = state.playerStats;
        this.achievements = state.achievements;
        this.cupMatches = state.cupMatches || [];
        this.cupParticipants = state.cupParticipants || [];
    }
}

const gameEngine = new GameEngine();