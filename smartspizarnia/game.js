// ==================== HYBRID GAME: CATCH & SORT ====================
// Combines food catching and category sorting mechanics

let gameState = {
    isRunning: false,
    isPaused: false,
    difficulty: 'normal',
    score: 0,
    saved: 0,
    misses: 0,
    timeLeft: 0,
    totalTime: 0,
    level: 1,
    combo: 0,
    maxCombo: 0,
    gamePhase: 'catching',
    basketPosition: 50,
};

let gameData = {
    falling: [],
    nextId: 0,
};

let gameIntervals = {
    loop: null,
    spawn: null,
};

// ==================== GAME CONFIGURATION ====================
const DIFFICULTY_SETTINGS = {
    easy: {
        timeLimit: 60,
        spawnRate: 1500,
        fallSpeed: 2,
        basketSpeed: 8,
        scoreMultiplier: 1,
        description: 'Wolne produkty, więcej czasu'
    },
    normal: {
        timeLimit: 45,
        spawnRate: 1200,
        fallSpeed: 3.5,
        basketSpeed: 10,
        scoreMultiplier: 1.5,
        description: 'Standardowa prędkość'
    },
    hard: {
        timeLimit: 35,
        spawnRate: 900,
        fallSpeed: 5,
        basketSpeed: 12,
        scoreMultiplier: 2,
        description: 'Szybkie produkty, chaos!'
    },
    extreme: {
        timeLimit: 25,
        spawnRate: 600,
        fallSpeed: 7,
        basketSpeed: 14,
        scoreMultiplier: 3,
        description: 'Dla hazardzistów!'
    }
};

const FOOD_ITEMS = [
    { name: 'Pomidory', icon: '🍅', category: 'Warzywa', points: 10, freshness: 95 },
    { name: 'Marchewka', icon: '🥕', category: 'Warzywa', points: 10, freshness: 90 },
    { name: 'Sałata', icon: '🥬', category: 'Warzywa', points: 8, freshness: 80 },
    { name: 'Jabłko', icon: '🍎', category: 'Owoce', points: 10, freshness: 85 },
    { name: 'Banan', icon: '🍌', category: 'Owoce', points: 8, freshness: 75 },
    { name: 'Truskawka', icon: '🍓', category: 'Owoce', points: 12, freshness: 70 },
    { name: 'Mleko', icon: '🥛', category: 'Nabiał', points: 15, freshness: 85 },
    { name: 'Ser', icon: '🧀', category: 'Nabiał', points: 12, freshness: 80 },
    { name: 'Kurczak', icon: '🍗', category: 'Mięso', points: 20, freshness: 85 },
    { name: 'Wołowina', icon: '🥩', category: 'Mięso', points: 18, freshness: 80 },
    { name: 'Ryba', icon: '🐟', category: 'Rybę', points: 22, freshness: 75 },
    { name: 'Chleb', icon: '🍞', category: 'Piekarskie', points: 10, freshness: 65 },
    { name: 'Soda', icon: '🧃', category: 'Napoje', points: 8, freshness: 90 },
    { name: 'Woda', icon: '💧', category: 'Napoje', points: 5, freshness: 100 },
];

// ==================== GAME START ====================
function startGame(difficulty) {
    const gameScreen = document.getElementById('gameScreen');
    const gamesTab = document.getElementById('games');
    
    if (!gameScreen) {
        console.error('Game screen element not found!');
        return;
    }
    
    gameState.difficulty = difficulty;
    gameState.isRunning = true;
    gameState.isPaused = false;
    gameState.score = 0;
    gameState.saved = 0;
    gameState.misses = 0;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.level = 1;
    gameState.basketPosition = 50;
    
    const settings = DIFFICULTY_SETTINGS[difficulty];
    gameState.timeLeft = settings.timeLimit;
    gameState.totalTime = settings.timeLimit;
    
    gameData.falling = [];
    gameData.nextId = 0;
    
    // Hide games selection, show game screen
    if (gamesTab) gamesTab.style.display = 'none';
    gameScreen.style.display = 'flex';
    
    // Initialize game
    initializeGameUI();
    startGameLoop();
    setupMouseControl();
    
    // Update UI immediately
    updateGameUI();
}

function initializeGameUI() {
    const gameCanvas = document.getElementById('gameCanvas');
    if (!gameCanvas) return;
    
    // Clear canvas
    gameCanvas.innerHTML = '';
    gameCanvas.style.position = 'relative';
    gameCanvas.style.width = '100%';
    gameCanvas.style.height = '500px';
    gameCanvas.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(6, 182, 212, 0.1))';
    gameCanvas.style.borderRadius = '1rem';
    gameCanvas.style.border = '2px solid var(--glass-border)';
    gameCanvas.style.overflow = 'hidden';
    gameCanvas.style.boxShadow = '0 10px 40px rgba(59, 130, 246, 0.2)';
    
    // Initialize basket
    const basket = document.getElementById('basket');
    if (basket) {
        basket.style.position = 'absolute';
        basket.style.bottom = '20px';
        basket.style.left = 'calc(50% - 20px)';
        basket.style.width = '40px';
        basket.style.height = '40px';
        basket.style.fontSize = '2rem';
        basket.style.display = 'flex';
        basket.style.alignItems = 'center';
        basket.style.justifyContent = 'center';
        basket.style.zIndex = '50';
        basket.style.cursor = 'pointer';
        basket.style.filter = 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3))';
        basket.textContent = '🗑️';
    }
}

// ==================== GAME LOOP ====================
function startGameLoop() {
    // Clear previous intervals
    if (gameIntervals.loop) clearInterval(gameIntervals.loop);
    if (gameIntervals.spawn) clearInterval(gameIntervals.spawn);
    
    const settings = DIFFICULTY_SETTINGS[gameState.difficulty];
    
    // Spawn food items
    gameIntervals.spawn = setInterval(() => {
        if (gameState.isRunning && !gameState.isPaused) {
            spawnFood();
        }
    }, settings.spawnRate);
    
    // Main game loop
    gameIntervals.loop = setInterval(() => {
        if (gameState.isRunning && !gameState.isPaused) {
            updateGameState();
            renderGame();
        }
    }, 1000 / 60);
}

function spawnFood() {
    const randomFood = FOOD_ITEMS[Math.floor(Math.random() * FOOD_ITEMS.length)];
    const settings = DIFFICULTY_SETTINGS[gameState.difficulty];
    
    const food = {
        id: gameData.nextId++,
        ...randomFood,
        x: Math.random() * 90 + 5,
        y: -5,
        width: 8,
        height: 8,
        isExpiring: Math.random() > 0.7,
    };
    
    gameData.falling.push(food);
}

function updateGameState() {
    const settings = DIFFICULTY_SETTINGS[gameState.difficulty];
    const gameCanvas = document.getElementById('gameCanvas');
    
    if (!gameCanvas) return;
    
    const basketElement = document.getElementById('basket');
    
    // Update falling food
    gameData.falling = gameData.falling.filter(food => {
        food.y += settings.fallSpeed / 10;
        
        // Food fell without being caught
        if (food.y > 95) {
            gameState.misses++;
            gameState.combo = 0;
            gameState.score = Math.max(0, gameState.score - 15);
            return false;
        }
        
        // Check if caught by basket
        if (basketElement && food.y > 82 && food.y < 95) {
            const basketRect = basketElement.getBoundingClientRect();
            const canvasRect = gameCanvas.getBoundingClientRect();
            
            const basketLeft = (basketRect.left - canvasRect.left) / canvasRect.width * 100;
            const basketRight = basketLeft + 4;
            const foodLeft = food.x;
            const foodRight = food.x + food.width;
            
            if (!(foodRight < basketLeft || foodLeft > basketRight)) {
                catchFood(food);
                return false;
            }
        }
        
        return true;
    });
    
    // Update timer
    gameState.timeLeft -= 1 / 60;
    
    if (gameState.timeLeft <= 0) {
        endGame();
    }
    
    updateGameUI();
}

function catchFood(food) {
    gameState.saved++;
    gameState.combo++;
    
    let points = Math.round(food.points * DIFFICULTY_SETTINGS[gameState.difficulty].scoreMultiplier);
    
    // Bonus for expiring food
    if (food.isExpiring) {
        points += 25;
    }
    
    // Combo bonus
    if (gameState.combo > 1) {
        points += gameState.combo * 5;
    }
    
    gameState.maxCombo = Math.max(gameState.maxCombo, gameState.combo);
    gameState.score += points;
    
    // Show floating text
    showFloatingText(food, points);
}

function showFloatingText(food, points) {
    const gameCanvas = document.getElementById('gameCanvas');
    if (!gameCanvas) return;
    
    const floatingText = document.createElement('div');
    floatingText.textContent = `+${points}`;
    floatingText.style.cssText = `
        position: absolute;
        left: ${food.x}%;
        top: ${food.y}%;
        color: #10b981;
        font-weight: 700;
        font-size: 1.25rem;
        pointer-events: none;
        animation: gameParticleFloat 1s ease-out forwards;
        z-index: 10;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    `;
    
    gameCanvas.appendChild(floatingText);
    
    setTimeout(() => floatingText.remove(), 1000);
}

function renderGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    if (!gameCanvas) return;
    
    // Remove old items
    const items = gameCanvas.querySelectorAll('.game-item');
    items.forEach(item => item.remove());
    
    // Render falling food
    gameData.falling.forEach(food => {
        const foodElement = document.createElement('div');
        foodElement.className = 'game-item';
        foodElement.textContent = food.icon;
        foodElement.style.cssText = `
            position: absolute;
            left: ${food.x}%;
            top: ${food.y}%;
            font-size: 2rem;
            transform: translate(-50%, -50%);
            z-index: 5;
            opacity: ${food.isExpiring ? 0.6 : 1};
            filter: ${food.isExpiring ? 'brightness(0.7)' : 'none'};
            user-select: none;
            line-height: 1;
        `;
        
        if (food.isExpiring) {
            foodElement.style.animation = 'gamePulse 0.5s infinite';
        }
        
        gameCanvas.appendChild(foodElement);
    });
}

function updateGameUI() {
    const timerEl = document.getElementById('gameTimer');
    const savedEl = document.getElementById('gameSaved');
    const missesEl = document.getElementById('gameMisses');
    const scoreEl = document.getElementById('gameScore');
    
    if (timerEl) timerEl.textContent = Math.max(0, Math.ceil(gameState.timeLeft));
    if (savedEl) savedEl.textContent = gameState.saved;
    if (missesEl) missesEl.textContent = gameState.misses;
    if (scoreEl) scoreEl.textContent = gameState.score.toLocaleString();
}

// ==================== MOUSE CONTROL ====================
function setupMouseControl() {
    const gameCanvas = document.getElementById('gameCanvas');
    const basket = document.getElementById('basket');
    
    if (!gameCanvas || !basket) return;
    
    function moveBasket(e) {
        if (!gameState.isRunning) return;
        
        const rect = gameCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const basketWidth = 40;
        
        // Calculate position as percentage
        gameState.basketPosition = Math.max(0, Math.min(100 - 4, (x / rect.width) * 100));
        
        // Update basket position
        basket.style.left = `${gameState.basketPosition}%`;
        basket.style.transform = 'translateX(-50%)';
    }
    
    gameCanvas.addEventListener('mousemove', moveBasket);
    
    // Touch support for mobile
    gameCanvas.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        gameCanvas.dispatchEvent(mouseEvent);
    });
}

// ==================== GAME CONTROLS ====================
function toggleGamePause() {
    if (!gameState.isRunning) return;
    
    gameState.isPaused = !gameState.isPaused;
    const pauseBtn = document.querySelector('.btn-pause');
    
    if (gameState.isPaused) {
        pauseBtn.textContent = '▶️ Wznów';
        pauseBtn.style.background = 'linear-gradient(135deg, var(--success), #059669)';
    } else {
        pauseBtn.textContent = '⏸️ Pauza';
        pauseBtn.style.background = 'linear-gradient(135deg, var(--accent), #06b6d4)';
    }
}

function quitGame() {
    endGame();
}

function endGame() {
    gameState.isRunning = false;
    
    // Clear intervals
    if (gameIntervals.loop) clearInterval(gameIntervals.loop);
    if (gameIntervals.spawn) clearInterval(gameIntervals.spawn);
    
    // Hide game screen
    const gameScreen = document.getElementById('gameScreen');
    const gamesTab = document.getElementById('games');
    
    if (gameScreen) gameScreen.style.display = 'none';
    if (gamesTab) gamesTab.style.display = 'block';
    
    // Show results
    showGameResults();
    
    // Add points to user stats
    if (typeof addPoints === 'function') {
        addPoints(gameState.score);
    }
}

function showGameResults() {
    const modalHTML = `
        <div class="game-results-modal">
            <div class="results-container">
                <div class="results-header">
                    <h2>🎮 Koniec Gry!</h2>
                    <p>Trudność: <strong>${gameState.difficulty.toUpperCase()}</strong></p>
                </div>
                
                <div class="results-stats">
                    <div class="result-stat">
                        <div class="result-label">📊 Wynik</div>
                        <div class="result-value">${gameState.score.toLocaleString()}</div>
                        <div class="result-unit">punktów</div>
                    </div>
                    
                    <div class="result-stat">
                        <div class="result-label">🧊 Uratowane</div>
                        <div class="result-value">${gameState.saved}</div>
                        <div class="result-unit">produktów</div>
                    </div>
                    
                    <div class="result-stat">
                        <div class="result-label">❌ Błędy</div>
                        <div class="result-value">${gameState.misses}</div>
                        <div class="result-unit">porzuconych</div>
                    </div>
                    
                    <div class="result-stat">
                        <div class="result-label">🔥 Max Combo</div>
                        <div class="result-value">${gameState.maxCombo}</div>
                        <div class="result-unit">łapań z rzędu</div>
                    </div>
                </div>
                
                <div class="results-achievements">
                    ${gameState.saved >= 30 ? '<div class="achievement-badge">🏆 Mistrz Łowca!</div>' : ''}
                    ${gameState.score >= 1000 ? '<div class="achievement-badge">⭐ Superwynik!</div>' : ''}
                    ${gameState.maxCombo >= 10 ? '<div class="achievement-badge">🔥 Combo Expert!</div>' : ''}
                    ${gameState.misses <= 5 ? '<div class="achievement-badge">💯 Idealna Precyzja!</div>' : ''}
                </div>
                
                <div class="results-message">
                    <strong>+ ${gameState.score} ekopoints</strong> dodane do Twojego konta!
                </div>
                
                <div class="results-buttons">
                    <button class="btn-result" onclick="playAgain()">
                        <span>🎮</span> Zagraj Ponownie
                    </button>
                    <button class="btn-result secondary" onclick="backToGames()">
                        <span>🏠</span> Powrót do Menu
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existing = document.querySelector('.game-results-modal');
    if (existing) existing.remove();
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.innerHTML = modalHTML;
    document.body.appendChild(modal);
}

function playAgain() {
    const modal = document.querySelector('.game-results-modal');
    if (modal) modal.remove();
    
    const gamesTab = document.getElementById('games');
    if (gamesTab) {
        gamesTab.style.display = 'block';
        setTimeout(() => {
            gamesTab.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }
}

function backToGames() {
    playAgain();
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    const basket = document.getElementById('basket');
    if (basket) {
        basket.textContent = '🗑️';
    }
    
    console.log('✅ Games Module Loaded Successfully!');
});

console.log('✅ Games Module: Catch & Sort Game Ready!');