# Math League Empire ⚽📊

## Visão Geral

**Math League Empire** é um jogo de gerenciamento de clubes de futebol combinado com desafios matemáticos. O jogador cria um clube, começa na Divisão 5 e tenta subir até a Divisão 1, enquanto constrói um legado duradouro.

## Características Principais

### 🏆 Sistema de Ligas
- **5 Divisões** com 10 clubes cada (50 clubes no total)
- Promoção automática para os 3 primeiros colocados
- Rebaixamento automático para os 3 últimos colocados
- Divisão 5 sem rebaixamento, Divisão 1 sem promoção

### ⚽ Sistema de Partidas
- Inspirado em **pênaltis no futebol**
- Cada partida tem até 5 rodadas iniciais
- Se empatar após 5 rodadas, continua em rodadas extras
- Primeiro a sair da igualdade vence
- Cada pergunta matemática é uma "cobrança de pênalti"

### 📊 Desafios Matemáticos
Dificuldade progressiva por divisão:

- **Divisão 5:** Adição
- **Divisão 4:** Adição e Subtração
- **Divisão 3:** Adição, Subtração e Multiplicação
- **Divisão 2:** Adição, Subtração, Multiplicação e Divisão
- **Divisão 1:** Adição, Subtração, Multiplicação, Divisão e Exponenciação

Tempo limite varia de 3 a 25 segundos dependendo da divisão e força do oponente.

### 🏛️ Museu do Clube
- Exibe todos os **troféus conquistados**
- Histórico completo de todas as **temporadas**
- Registra **promoções e rebaixamentos**
- Armazena **recordes históricos**
- Persiste para sempre no save do jogo

### 🎖️ Sistema de Conquistas
- Primeira Vitória
- Primeira Promoção
- Primeiro Título
- 100 Gols
- 500 Gols
- 100 Vitórias
- Campeão Nacional
- Campeão da Divisão 1
- 10 Temporadas
- 50 Temporadas

### 📈 Estatísticas
- Partidas jogadas
- Vitórias e Derrotas
- Gols marcados
- Taxa de vitória
- Promoções e Rebaixamentos
- Títulos conquistados

### 💾 Sistema de Save
- **Auto-save** automático a cada ação importante
- Salva no **LocalStorage** do navegador
- Persiste ao fechar e reabrir
- Suporta **infinitas temporadas**

## Como Jogar

### Começar
1. Acesse o jogo
2. Digite o nome do seu clube
3. Clique em "Começar Novo Jogo"

### Partida
1. Você verá uma pergunta matemática
2. Você tem um tempo limite (mostrado no cronômetro)
3. Digite sua resposta e clique "Confirmar" (ou pressione Enter)
4. Acertou = gol! Errou ou tempo esgotou = defesa do oponente
5. O oponente também tenta uma pergunta
6. Quem marcar mais gols em 5 rodadas vence

### Classificação
- **Vitória = 3 pontos**
- **Derrota = 0 pontos**
- Desempate por: Vitórias → Diferença de Gols → Sorteio

## Estrutura Técnica

### Arquivos
- `index.html` - Estrutura HTML principal
- `style.css` - Estilos e layout responsivo
- `data/clubs.js` - Base de dados com 50 clubes
- `js/gameEngine.js` - Lógica principal do jogo
- `js/matchSystem.js` - Sistema de geradores de desafios
- `js/uiManager.js` - Interface do usuário
- `js/saveManager.js` - Persistência de dados
- `js/main.js` - Inicialização

### Tecnologias
- HTML5
- CSS3 (com Grid e Flexbox)
- JavaScript Vanilla (sem dependências)
- LocalStorage API

## Como Instalar

1. Clone o repositório
2. Abra `index.html` em um navegador
3. Pronto! Não requer servidor

## Progresso Esperado

### Curto Prazo (1-5 Temporadas)
- Aprender a dinâmica das partidas
- Ganhar primeiras vitórias e promoções
- Atingir Divisão 4

### Médio Prazo (5-20 Temporadas)
- Chegar à Divisão 2
- Conquistar títulos de divisão
- Construir um histórico sólido

### Longo Prazo (20+ Temporadas)
- Tentar atingir Divisão 1
- Acumular recordes
- Destravar todas as conquistas
- Construir um legado permanente

## Conceito Principal

**O jogador é o atleta. O clube representa sua jornada matemática.**

Cada vitória, cada promoção, cada título fica registrado para sempre no museu do seu clube. O objetivo é construir um legado que persista ao longo de 50, 100 ou até 1000 temporadas.

## Melhorias Futuras

- Copa Nacional com 50 times
- Sistema de lendas (melhores momentos)
- Comparação com outros jogadores
- Temas visuais diferentes
- Sons e efeitos
- Modo multijogador

---

**Math League Empire** © 2026 - Jogo de Gerenciamento + Matemática
