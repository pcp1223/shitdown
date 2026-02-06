document.addEventListener('DOMContentLoaded', () => {
    const gameContainer = document.getElementById('game-container');
    const player = document.getElementById('player');
    const scoreBoard = document.getElementById('score-board');
    const gameOverMessage = document.getElementById('game-over-message');
    const restartButton = document.getElementById('restart-button');

    // Game state variables
    let playerPosition;
    let score;
    let isGameOver;
    let animationFrameId;

    // Difficulty and timing variables
    const playerSpeed = 10;
    let currentFallingSpeed;
    let currentCreationInterval;
    let shitSchedulerTimeout;
    let speedIncreaseInterval;
    let densityIncreaseInterval;

    const keysPressed = { ArrowLeft: false, ArrowRight: false };

    function setupGameDimensions() {
        const gameWidth = gameContainer.offsetWidth;
        const playerWidth = player.offsetWidth;
        playerPosition = (gameWidth / 2) - (playerWidth / 2);
        player.style.left = playerPosition + 'px';
    }

    function handleKeyDown(event) {
        if (keysPressed.hasOwnProperty(event.key)) keysPressed[event.key] = true;
    }

    function handleKeyUp(event) {
        if (keysPressed.hasOwnProperty(event.key)) keysPressed[event.key] = false;
    }

    function updatePlayerPosition() {
        if (isGameOver) return;
        const gameWidth = gameContainer.offsetWidth;
        const playerWidth = player.offsetWidth;

        if (keysPressed.ArrowLeft) playerPosition -= playerSpeed;
        if (keysPressed.ArrowRight) playerPosition += playerSpeed;

        if (playerPosition < 0) playerPosition = 0;
        if (playerPosition > gameWidth - playerWidth) playerPosition = gameWidth - playerWidth;
        
        player.style.left = playerPosition + 'px';
    }

    function createShit() {
        if (isGameOver) return;
        const shit = document.createElement('div');
        shit.classList.add('shit');
        const gameWidth = gameContainer.offsetWidth;
        const size = Math.random() * 80 + 40;
        shit.style.width = size + 'px';
        shit.style.height = size + 'px';
        shit.style.left = Math.random() * (gameWidth - size) + 'px';
        gameContainer.appendChild(shit);
    }
    
    function shitScheduler() {
        if (isGameOver) return;
        createShit();
        shitSchedulerTimeout = setTimeout(shitScheduler, currentCreationInterval);
    }

    function leaveShitMark(shitElement) {
        const shitMark = document.createElement('div');
        shitMark.classList.add('shit-mark');
        shitMark.style.width = shitElement.style.width;
        shitMark.style.height = shitElement.style.height;
        shitMark.style.left = shitElement.style.left;
        gameContainer.appendChild(shitMark);
        shitElement.remove();
    }

    function gameLoop() {
        if (isGameOver) return;
        updatePlayerPosition();
        
        document.querySelectorAll('.shit').forEach(shit => {
            const currentTop = parseInt(window.getComputedStyle(shit).getPropertyValue('top'));
            const newTop = currentTop + currentFallingSpeed; // Use dynamic speed
            shit.style.top = newTop + 'px';

            if (isColliding(player, shit)) {
                endGame();
            }

            if (newTop > gameContainer.offsetHeight - player.offsetHeight / 2) {
                leaveShitMark(shit);
                if (!isGameOver) {
                    score++;
                    updateScore();
                }
            }
        });
        animationFrameId = requestAnimationFrame(gameLoop);
    }
    
    function isColliding(element1, element2) {
        const playerRect = element1.getBoundingClientRect();
        const shitRect = element2.getBoundingClientRect();
        const playerHitbox = { left: playerRect.left + playerRect.width*0.3, right: playerRect.right - playerRect.width*0.3, top: playerRect.top + 20, bottom: playerRect.bottom };
        const shitHitbox = { left: shitRect.left + shitRect.width*0.1, right: shitRect.right - shitRect.width*0.1, top: shitRect.top, bottom: shitRect.bottom - shitRect.height*0.1 };
        return !(playerHitbox.right < shitHitbox.left || playerHitbox.left > shitHitbox.right || playerHitbox.bottom < shitHitbox.top || playerHitbox.top > shitHitbox.bottom);
    }

    function updateScore() {
        scoreBoard.textContent = `Score: ${score}`;
    }

    function startGame() {
        isGameOver = false;
        score = 0;
        updateScore();
        gameOverMessage.classList.add('hidden');
        player.classList.remove('player-game-over');
        
        document.querySelectorAll('.shit').forEach(s => s.remove());

        // Reset difficulty
        currentFallingSpeed = 4;
        currentCreationInterval = 1200;

        setupGameDimensions();

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        
        // Clear old timers and start new ones
        clearTimeout(shitSchedulerTimeout);
        clearInterval(speedIncreaseInterval);
        clearInterval(densityIncreaseInterval);

        shitScheduler(); // Start the dynamic scheduler

        speedIncreaseInterval = setInterval(() => {
            if (!isGameOver && currentFallingSpeed < 15) currentFallingSpeed += 0.5;
        }, 5000); // Increase speed every 5 seconds

        densityIncreaseInterval = setInterval(() => {
            if (!isGameOver && currentCreationInterval > 300) currentCreationInterval -= 50;
        }, 2000); // Increase density every 2 seconds

        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function endGame() {
        isGameOver = true;
        player.classList.add('player-game-over');
        
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
        keysPressed.ArrowLeft = false;
        keysPressed.ArrowRight = false;
        
        // Clear all game-related timers
        clearTimeout(shitSchedulerTimeout);
        clearInterval(speedIncreaseInterval);
        clearInterval(densityIncreaseInterval);
        cancelAnimationFrame(animationFrameId);
        
        gameOverMessage.classList.remove('hidden');
    }

    restartButton.addEventListener('click', startGame);

    startGame();
});