/**
 * Developer Portfolio - Game Zone Logic
 * Interactive Mini-Games vs. Bot AI
 */

document.addEventListener('DOMContentLoaded', () => {
  initTicTacToe();
  initRPS();
  initGuessNumber();
});

/* ==========================================================================
   Tab Switcher Logic
   ========================================================================== */
function switchGame(gameId, targetBtn) {
  // Hide all game containers
  const containers = document.querySelectorAll('.game-container');
  containers.forEach(container => container.classList.remove('active'));

  // Deactivate all tabs
  const tabs = document.querySelectorAll('.gz-tab-btn');
  tabs.forEach(tab => tab.classList.remove('active'));

  // Activate selected game and tab
  document.getElementById(gameId).classList.add('active');
  targetBtn.classList.add('active');
}


/* ==========================================================================
   Game 1: Tic-Tac-Toe AI
   ========================================================================== */
function initTicTacToe() {
  const cells = document.querySelectorAll('.ttt-cell');
  const statusBadge = document.getElementById('ttt-status');
  const restartBtn = document.getElementById('ttt-restart-btn');

  let board = ['', '', '', '', '', '', '', '', ''];
  let isGameActive = true;
  let isBotThinking = false;

  const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  cells.forEach(cell => {
    cell.addEventListener('click', () => handleCellClick(cell));
  });

  restartBtn.addEventListener('click', resetBoard);

  function handleCellClick(cell) {
    const index = parseInt(cell.getAttribute('data-index'));

    if (board[index] !== '' || !isGameActive || isBotThinking) return;

    // Player Move (X)
    makeMove(index, 'X');

    if (checkWin('X')) {
      statusBadge.textContent = ' You Beat the Bot!';
      statusBadge.style.borderColor = 'var(--neon-cyan)';
      isGameActive = false;
      return;
    }

    if (isBoardFull()) {
      statusBadge.textContent = 'Game Draw!';
      statusBadge.style.borderColor = 'var(--text-muted)';
      isGameActive = false;
      return;
    }

    // Bot Move Trigger
    isBotThinking = true;
    statusBadge.textContent = 'Bot thinking...';
    statusBadge.style.borderColor = 'var(--primary-red)';

    setTimeout(() => {
      botMove();
    }, 400);
  }

 function botMove() {
  if (!isGameActive) return;

  let move = -1;

  // 1. Win if possible
  move = findWinningMove('O');

  // 2. Block player
  if (move === -1) {
    move = findWinningMove('X');
  }

  // 3. Take center
  if (move === -1 && board[4] === '') {
    move = 4;
  }

  // 4. Take a random corner
  if (move === -1) {
    const corners = [0, 2, 6, 8].filter(i => board[i] === '');
    if (corners.length > 0) {
      move = corners[Math.floor(Math.random() * corners.length)];
    }
  }

  // 5. End game → Play perfectly
  if (move === -1 && board.filter(c => c === '').length <= 4) {
    move = getBestMove();
  }

  // 6. Smart random move
  if (move === -1) {
    const empty = board
      .map((v, i) => v === '' ? i : null)
      .filter(v => v !== null);

    move = empty[Math.floor(Math.random() * empty.length)];
  }
   function initTicTacToe() {

  // Variables
  let board = [...];

  ...

  function handleCellClick(cell) {
    ...
  }

  // 1️⃣ Replace with the new Hard botMove()
  function botMove() {
    ...
  }

  // 2️⃣ Add this helper function here
  function findWinningMove(player) {
    ...
  }

  // 3️⃣ Add these if using Hard + Minimax
  function getBestMove() {
    ...
  }

  function minimax(tempBoard, depth, isMaximizing) {
    ...
  }

  function checkWinner(tempBoard) {
    ...
  }

  // Existing functions
  function makeMove(index, symbol) {
    ...
  }

  function checkWin(player) {
    ...
  }

  function isBoardFull() {
    ...
  }

  function resetBoard() {
    ...
  }
}

  makeMove(move, 'O');

  if (checkWin('O')) {
    statusBadge.textContent = '🤖 Bot Wins!';
    statusBadge.style.borderColor = 'var(--primary-red)';
    isGameActive = false;
  } else if (isBoardFull()) {
    statusBadge.textContent = 'Game Draw!';
    statusBadge.style.borderColor = 'var(--text-muted)';
    isGameActive = false;
  } else {
    statusBadge.textContent = 'Your turn (Player X)';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
  }

  isBotThinking = false;
}
  function makeMove(index, symbol) {
    board[index] = symbol;
    cells[index].textContent = symbol;
    cells[index].classList.add(symbol.toLowerCase());
  }

  function checkWin(player) {
    return winConditions.some(condition => {
      return condition.every(index => board[index] === player);
    });
  }

  function isBoardFull() {
    return board.every(cell => cell !== '');
  }

  function resetBoard() {
    board = ['', '', '', '', '', '', '', '', ''];
    isGameActive = true;
    isBotThinking = false;
    statusBadge.textContent = 'Your turn (Player X)';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
    cells.forEach(cell => {
      cell.textContent = '';
      cell.classList.remove('x', 'o');
    });
  }
}


/* ==========================================================================
   Game 2: Rock Paper Scissors AI
   ========================================================================== */
function initRPS() {
  const rpsButtons = document.querySelectorAll('.rps-btn');
  const userChoiceDisplay = document.getElementById('rps-user-choice');
  const botChoiceDisplay = document.getElementById('rps-bot-choice');
  const outcomeText = document.getElementById('rps-outcome-text');
  const statusBadge = document.getElementById('rps-status');
  const resetBtn = document.getElementById('rps-reset-btn');

  const choices = [
    { name: 'rock', emoji: '✊' },
    { name: 'paper', emoji: '✋' },
    { name: 'scissors', emoji: '✌️' }
  ];

  rpsButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const userSelection = btn.getAttribute('data-choice');
      playRound(userSelection);
    });
  });

  resetBtn.addEventListener('click', resetRPS);

  function playRound(userSelection) {
    const botRandom = choices[Math.floor(Math.random() * choices.length)];
    const userObj = choices.find(c => c.name === userSelection);

    userChoiceDisplay.textContent = userObj.emoji;
    botChoiceDisplay.textContent = botRandom.emoji;

    if (userSelection === botRandom.name) {
      outcomeText.textContent = "It's a Tie! Equivalent choices.";
      statusBadge.textContent = "Tie Round!";
      statusBadge.style.borderColor = "var(--text-muted)";
    } else if (
      (userSelection === 'rock' && botRandom.name === 'scissors') ||
      (userSelection === 'paper' && botRandom.name === 'rock') ||
      (userSelection === 'scissors' && botRandom.name === 'paper')
    ) {
      outcomeText.textContent = `You Win! ${userObj.name.toUpperCase()} beats ${botRandom.name.toUpperCase()}.`;
      statusBadge.textContent = "Point for You!";
      statusBadge.style.borderColor = "var(--neon-cyan)";
    } else {
      outcomeText.textContent = `Bot Wins! ${botRandom.name.toUpperCase()} beats ${userObj.name.toUpperCase()}.`;
      statusBadge.textContent = "Bot Point!";
      statusBadge.style.borderColor = "var(--primary-red)";
    }
  }

  function resetRPS() {
    userChoiceDisplay.textContent = '?';
    botChoiceDisplay.textContent = '?';
    outcomeText.textContent = 'First to move starts the round!';
    statusBadge.textContent = 'Choose your weapon!';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
  }
}


/* ==========================================================================
   Game 3: Guess Number AI
   ========================================================================== */
function initGuessNumber() {
  const input = document.getElementById('gn-input');
  const submitBtn = document.getElementById('gn-submit-btn');
  const feedback = document.getElementById('gn-feedback');
  const attemptsDisplay = document.querySelector('#gn-attempts span');
  const statusBadge = document.getElementById('gn-status');
  const newGameBtn = document.getElementById('gn-new-btn');

  let targetNumber = generateTarget();
  let attempts = 0;
  let isGameOver = false;

  function generateTarget() {
    return Math.floor(Math.random() * 50) + 1;
  }

  submitBtn.addEventListener('click', handleGuess);

  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleGuess();
  });

  newGameBtn.addEventListener('click', resetGuessGame);

  function handleGuess() {
    if (isGameOver) return;

    const val = parseInt(input.value);

    if (isNaN(val) || val < 1 || val > 50) {
      feedback.textContent = 'Please enter a valid number (1-50)';
      feedback.style.color = 'var(--primary-red)';
      return;
    }

    attempts++;
    attemptsDisplay.textContent = attempts;

    if (val === targetNumber) {
      feedback.textContent = ` Correct! The number was ${targetNumber}!`;
      feedback.style.color = 'var(--neon-cyan)';
      statusBadge.textContent = `Solved in ${attempts} attempt(s)!`;
      statusBadge.style.borderColor = 'var(--neon-cyan)';
      isGameOver = true;
    } else if (val < targetNumber) {
      feedback.textContent = 'Go HIGHER! 📈';
      feedback.style.color = '#ffbd2e';
    } else {
      feedback.textContent = 'Go LOWER! 📉';
      feedback.style.color = '#ffbd2e';
    }

    input.value = '';
    input.focus();
  }

  function resetGuessGame() {
    targetNumber = generateTarget();
    attempts = 0;
    isGameOver = false;
    attemptsDisplay.textContent = '0';
    feedback.textContent = 'Awaiting input...';
    feedback.style.color = 'var(--text-main)';
    statusBadge.textContent = 'Guess a number between 1 and 50';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
    input.value = '';
  }
}
