class MatchSystem {
    constructor() {
        this.mathProblems = {
            5: this.generateDivision5,
            4: this.generateDivision4,
            3: this.generateDivision3,
            2: this.generateDivision2,
            1: this.generateDivision1
        };
    }

    getTimeLimit(division, aiSpeed) {
        const limits = {
            1: [3, 10],
            2: [5, 15],
            3: [10, 15],
            4: [10, 20],
            5: [15, 25]
        };
        return aiSpeed;
    }

    generateAIChallenge(division, aiStrength) {
        // Gerar pergunta
        const question = this.generateQuestion(division);
        
        // Calcular tempo de resolução baseado na força
        const [minTime, maxTime] = this.getTimeLimitRange(division);
        const speedFactor = (aiStrength - 20) / 79; // Normaliza de 0 a 1
        const aiSpeed = Math.floor(minTime + (maxTime - minTime) * (1 - speedFactor * 0.7));
        
        // Probabilidade de sucesso
        const successProbability = (aiStrength - 20) / 79; // 0 a 1
        const success = Math.random() < successProbability;
        
        return {
            question,
            aiSpeed,
            success,
            answer: question.answer
        };
    }

    getTimeLimitRange(division) {
        const ranges = {
            1: [3, 10],
            2: [5, 15],
            3: [10, 15],
            4: [10, 20],
            5: [15, 25]
        };
        return ranges[division] || [10, 20];
    }

    generateQuestion(division) {
        const generators = {
            5: () => this.generateDivision5(),
            4: () => this.generateDivision4(),
            3: () => this.generateDivision3(),
            2: () => this.generateDivision2(),
            1: () => this.generateDivision1()
        };
        return generators[division]();
    }

    generateDivision5() {
        // Apenas adição
        const a = Math.floor(Math.random() * 988) + 1; // 1-988
        const b = Math.floor(Math.random() * (999 - a)) + 1; // Garante máx 999
        const answer = a + b;
        return {
            text: `${a} + ${b}`,
            answer
        };
    }

    generateDivision4() {
        // Adição e Subtração
        const type = Math.random() > 0.5 ? 'add' : 'sub';
        
        if (type === 'add') {
            const a = Math.floor(Math.random() * 988) + 1;
            const b = Math.floor(Math.random() * (999 - a)) + 1;
            const answer = a + b;
            return { text: `${a} + ${b}`, answer };
        } else {
            const a = Math.floor(Math.random() * 900) + 100;
            const b = Math.floor(Math.random() * a) + 1;
            const answer = a - b;
            return { text: `${a} - ${b}`, answer };
        }
    }

    generateDivision3() {
        // Adição, Subtração, Multiplicação
        const type = Math.floor(Math.random() * 3);
        
        if (type === 0) { // Adição
            const a = Math.floor(Math.random() * 988) + 1;
            const b = Math.floor(Math.random() * (999 - a)) + 1;
            const answer = a + b;
            return { text: `${a} + ${b}`, answer };
        } else if (type === 1) { // Subtração
            const a = Math.floor(Math.random() * 900) + 100;
            const b = Math.floor(Math.random() * a) + 1;
            const answer = a - b;
            return { text: `${a} - ${b}`, answer };
        } else { // Multiplicação
            const a = Math.floor(Math.random() * 20) + 2;
            const b = Math.floor(Math.random() * 20) + 2;
            const answer = a * b;
            return { text: `${a} × ${b}`, answer };
        }
    }

    generateDivision2() {
        // Adição, Subtração, Multiplicação, Divisão
        const type = Math.floor(Math.random() * 4);
        
        if (type === 0) { // Adição
            const a = Math.floor(Math.random() * 988) + 1;
            const b = Math.floor(Math.random() * (999 - a)) + 1;
            const answer = a + b;
            return { text: `${a} + ${b}`, answer };
        } else if (type === 1) { // Subtração
            const a = Math.floor(Math.random() * 900) + 100;
            const b = Math.floor(Math.random() * a) + 1;
            const answer = a - b;
            return { text: `${a} - ${b}`, answer };
        } else if (type === 2) { // Multiplicação
            const a = Math.floor(Math.random() * 20) + 2;
            const b = Math.floor(Math.random() * 20) + 2;
            const answer = a * b;
            return { text: `${a} × ${b}`, answer };
        } else { // Divisão
            const divisor = Math.floor(Math.random() * 12) + 2;
            const answer = Math.floor(Math.random() * 20) + 1;
            const dividend = divisor * answer;
            return { text: `${dividend} ÷ ${divisor}`, answer };
        }
    }

    generateDivision1() {
        // Adição, Subtração, Multiplicação, Divisão, Exponentiation
        const type = Math.floor(Math.random() * 5);
        
        if (type === 0) { // Adição
            const a = Math.floor(Math.random() * 988) + 1;
            const b = Math.floor(Math.random() * (999 - a)) + 1;
            const answer = a + b;
            return { text: `${a} + ${b}`, answer };
        } else if (type === 1) { // Subtração
            const a = Math.floor(Math.random() * 900) + 100;
            const b = Math.floor(Math.random() * a) + 1;
            const answer = a - b;
            return { text: `${a} - ${b}`, answer };
        } else if (type === 2) { // Multiplicação
            const a = Math.floor(Math.random() * 20) + 2;
            const b = Math.floor(Math.random() * 20) + 2;
            const answer = a * b;
            return { text: `${a} × ${b}`, answer };
        } else if (type === 3) { // Divisão
            const divisor = Math.floor(Math.random() * 12) + 2;
            const answer = Math.floor(Math.random() * 20) + 1;
            const dividend = divisor * answer;
            return { text: `${dividend} ÷ ${divisor}`, answer };
        } else { // Exponentiation
            const bases = [2, 3, 5, 10];
            const base = bases[Math.floor(Math.random() * bases.length)];
            const powers = base === 10 ? [2, 3] : [2, 3, 4, 5];
            const power = powers[Math.floor(Math.random() * powers.length)];
            const answer = Math.pow(base, power);
            return { text: `${base}${power}`, answer };
        }
    }

    simulatePenaltyShootout(playerChallenge, opponent) {
        let playerScore = 0;
        let opponentScore = 0;
        let round = 0;
        const maxInitialRounds = 5;

        return {
            playerScore,
            opponentScore,
            round,
            maxInitialRounds,
            playerChallenge,
            opponent
        };
    }
}

const matchSystem = new MatchSystem();