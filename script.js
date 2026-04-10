const emojis = [
    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮",
    "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🐴", "🦄", "🐝", "🐠", "🐟", "🐙",
    "🍎", "🍕", "🚗", "⚽", "🎈", "🎸", "💎", "⭐", "❤️", "💙", "🌈", "🔥",
    "🎨", "📚", "🎵", "🏆", "🌟", "🎪", "🎭", "🎯", "🎲", "🎮"
];

let numberOfCards;
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let timerSeconds = 0;
let timerInterval = null;
let gameActive = false;

// DOM элементы
const board = document.getElementById('board');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const startButton = document.getElementById('start-button');
const movesDisplay = document.getElementById('moves-count');
const timerDisplay = document.getElementById('timer');
const victoryOverlay = document.getElementById('victoryOverlay');
const finalMovesSpan = document.getElementById('finalMoves');
const finalTimeSpan = document.getElementById('finalTime');
const playAgainBtn = document.getElementById('playAgainBtn');

function isOutOfRange(val, minVal, maxVal) {
    return val < minVal || val > maxVal;
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function startTimer() {
    stopTimer();
    timerSeconds = 0;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        if (gameActive && !lockBoard) {
            timerSeconds++;
            updateTimerDisplay();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function incrementMoves() {
    moves++;
    movesDisplay.textContent = moves;
}

function resetGameState() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    movesDisplay.textContent = '0';
    stopTimer();
    if (gameActive) {
        startTimer();
    }
}

function reset() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function checkForMatch() {
    const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;
    
    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    
    // Убеждаемся, что эмодзи видимы
    const firstSpan = firstCard.querySelector('span');
    const secondSpan = secondCard.querySelector('span');
    if (firstSpan) firstSpan.style.visibility = 'visible';
    if (secondSpan) secondSpan.style.visibility = 'visible';
    
    const adjustedTotal = numberOfCards % 2 === 0 ? numberOfCards : numberOfCards - 1;
    const matchedCards = document.querySelectorAll('.card.matched').length;
    
    if (matchedCards === adjustedTotal && adjustedTotal > 0) {
        gameActive = false;
        stopTimer();
        setTimeout(() => {
            finalMovesSpan.textContent = moves;
            finalTimeSpan.textContent = timerDisplay.textContent;
            victoryOverlay.classList.add('active');
        }, 300);
    }
    
    reset();
}

function unflipCards() {
    lockBoard = true;
    setTimeout(() => {
        if (firstCard && secondCard) {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            
            const firstSpan = firstCard.querySelector('span');
            const secondSpan = secondCard.querySelector('span');
            if (firstSpan) firstSpan.style.visibility = 'hidden';
            if (secondSpan) secondSpan.style.visibility = 'hidden';
        }
        reset();
        lockBoard = false;
    }, 800);
}

function flipCard(card, emojiElement) {
    if (lockBoard) return;
    if (!gameActive) return;
    if (card === firstCard) return;
    if (card.classList.contains('matched')) return;
    if (card.classList.contains('flipped')) return;
    
    card.classList.add('flipped');
    emojiElement.style.visibility = 'visible';
    
    if (firstCard === null) {
        firstCard = card;
    } else if (secondCard === null) {
        secondCard = card;
        incrementMoves();
        checkForMatch();
    }
}

function setupBoard(width, height) {
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${width}, minmax(70px, 120px))`;
    
    numberOfCards = width * height;
    
    // Выбираем нужное количество уникальных эмодзи
    const neededPairs = Math.floor(numberOfCards / 2);
    let selectedEmojis = shuffleArray([...emojis]).slice(0, neededPairs);
    
    // Создаём пары
    let gameCards = [];
    selectedEmojis.forEach(emoji => {
        gameCards.push(emoji, emoji);
    });
    
    // Если нечётное количество карт (не должно быть, но на всякий случай)
    if (numberOfCards % 2 === 1) {
        gameCards.push('🎴');
    }
    
    gameCards = shuffleArray(gameCards);
    
    gameCards.forEach(emoji => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.emoji = emoji;
        
        const emojiElement = document.createElement('span');
        emojiElement.textContent = emoji;
        emojiElement.style.visibility = 'hidden';
        card.appendChild(emojiElement);
        
        card.addEventListener('click', () => flipCard(card, emojiElement));
        board.appendChild(card);
    });
}

function startGame() {
    const width = parseInt(widthInput.value);
    const height = parseInt(heightInput.value);
    
    if (isOutOfRange(width, 4, 11)) {
        alert("Ширина должна быть от 4 до 11");
        return;
    }
    
    if (isOutOfRange(height, 3, 6)) {
        alert("Высота должна быть от 3 до 6");
        return;
    }
    
    victoryOverlay.classList.remove('active');
    gameActive = true;
    resetGameState();
    setupBoard(width, height);
}

startButton.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', () => {
    victoryOverlay.classList.remove('active');
    startGame();
});

// Инициализация при загрузке
startGame();