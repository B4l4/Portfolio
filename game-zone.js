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
   GAME 1: Tic-Tac-Toe AI (Easy, Medium, Hard Modes)
   ========================================================================== */
function initTicTacToe() {
  const cells = document.querySelectorAll('.ttt-cell');
  const statusBadge = document.getElementById('ttt-status');
  const restartBtn = document.getElementById('ttt-restart-btn');
  const difficultySelect = document.getElementById('ttt-difficulty');

  let board = ['', '', '', '', '', '', '', '', ''];
  let isGameActive = true;
  let isBotThinking = false;
  let turn = 'X';
  const modeSelect = document.getElementById('ttt-mode');
  const diffWrap = document.getElementById('ttt-diff-wrap');

  const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  cells.forEach(cell => {
    cell.addEventListener('click', () => handleCellClick(cell));
  });

  restartBtn.addEventListener('click', resetBoard);
  restartBtn.addEventListener('click', syncStatus);
  if (modeSelect) modeSelect.addEventListener('change', () => {
    if (diffWrap) diffWrap.style.display = modeSelect.value === '2p' ? 'none' : '';
    resetBoard(); syncStatus();
  });

  function handleCellClick(cell) {
    const index = parseInt(cell.getAttribute('data-index'));
    if (board[index] !== '' || !isGameActive || isBotThinking) return;
    const twoP = modeSelect && modeSelect.value === '2p';
    const sym = twoP ? turn : 'X';
    makeMove(index, sym);

    if (checkWin(board, sym)) {
      statusBadge.textContent = twoP ? `Player ${sym} Wins!` : 'You Beat the Bot!';
      statusBadge.style.borderColor = 'var(--neon-cyan)';
      markWin(sym);
      isGameActive = false;
      return;
    }
    if (isBoardFull(board)) {
      statusBadge.textContent = 'Game Draw!';
      statusBadge.style.borderColor = 'var(--text-muted)';
      isGameActive = false;
      return;
    }
    if (twoP) {
      turn = sym === 'X' ? 'O' : 'X';
      statusBadge.textContent = `Player ${turn}'s turn`;
      return;
    }
    isBotThinking = true;
    statusBadge.textContent = 'Bot thinking...';
    statusBadge.style.borderColor = 'var(--primary-red)';
    setTimeout(() => { botMove(); }, 400);
  }

  function markWin(sym) {
    const line = winConditions.find(c => c.every(i => board[i] === sym));
    if (line) line.forEach(i => cells[i].classList.add('win'));
  }

  function syncStatus() {
    const twoP = modeSelect && modeSelect.value === '2p';
    statusBadge.textContent = twoP ? "Player X's turn" : 'Your turn (Player X)';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
  }

  function botMove() {
    if (!isGameActive || !isBotThinking) return;

    const difficulty = difficultySelect ? difficultySelect.value : 'hard';
    let bestMove = null;

    if (difficulty === 'easy') {
      bestMove = getRandomMove();
    } else if (difficulty === 'medium') {
      // 50% chance of optimal move, 50% random move
      if (Math.random() < 0.5) {
        bestMove = getRandomMove();
      } else {
        bestMove = findBestMove(board);
      }
    } else {
      // Hard mode: Full strategic threat checks + Minimax algorithm
      bestMove = findBestMove(board);
    }

    if (bestMove !== null) {
      makeMove(bestMove, 'O');

      if (checkWin(board, 'O')) {
        statusBadge.textContent = 'Bot Wins!';
        markWin('O');
        statusBadge.style.borderColor = 'var(--primary-red)';
        isGameActive = false;
      } else if (isBoardFull(board)) {
        statusBadge.textContent = 'Game Draw!';
        statusBadge.style.borderColor = 'var(--text-muted)';
        isGameActive = false;
      } else {
        statusBadge.textContent = 'Your turn (Player X)';
        statusBadge.style.borderColor = 'var(--neon-cyan)';
      }
    }
    isBotThinking = false;
  }

  function getRandomMove() {
    const emptyIndices = board
      .map((val, idx) => (val === '' ? idx : null))
      .filter(val => val !== null);

    if (emptyIndices.length > 0) {
      return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }
    return null;
  }

  // --- Hard AI Logic (Minimax + Heuristics) ---
  function findBestMove(currentBoard) {
    // 1. Check if Bot can win in the next move
    for (let i = 0; i < currentBoard.length; i++) {
      if (currentBoard[i] === '') {
        currentBoard[i] = 'O';
        if (checkWin(currentBoard, 'O')) {
          currentBoard[i] = '';
          return i;
        }
        currentBoard[i] = '';
      }
    }

    // 2. Check if Player is about to win, and block them
    for (let i = 0; i < currentBoard.length; i++) {
      if (currentBoard[i] === '') {
        currentBoard[i] = 'X';
        if (checkWin(currentBoard, 'X')) {
          currentBoard[i] = '';
          return i;
        }
        currentBoard[i] = '';
      }
    }

    // 3. Take Center if available
    if (currentBoard[4] === '') return 4;

    // 4. Use Minimax for optimal remaining moves
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < currentBoard.length; i++) {
      if (currentBoard[i] === '') {
        currentBoard[i] = 'O';
        let score = minimax(currentBoard, 0, false);
        currentBoard[i] = '';
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function minimax(newBoard, depth, isMaximizing) {
    if (checkWin(newBoard, 'O')) return 10 - depth;
    if (checkWin(newBoard, 'X')) return depth - 10;
    if (isBoardFull(newBoard)) return 0;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < newBoard.length; i++) {
        if (newBoard[i] === '') {
          newBoard[i] = 'O';
          let evaluation = minimax(newBoard, depth + 1, false);
          newBoard[i] = '';
          maxEval = Math.max(maxEval, evaluation);
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < newBoard.length; i++) {
        if (newBoard[i] === '') {
          newBoard[i] = 'X';
          let evaluation = minimax(newBoard, depth + 1, true);
          newBoard[i] = '';
          minEval = Math.min(minEval, evaluation);
        }
      }
      return minEval;
    }
  }

  function makeMove(index, symbol) {
    board[index] = symbol;
    cells[index].textContent = symbol;
    cells[index].classList.add(symbol.toLowerCase());
  }

  function checkWin(currentBoard, player) {
    return winConditions.some(condition => {
      return condition.every(index => currentBoard[index] === player);
    });
  }

  function isBoardFull(currentBoard) {
    return currentBoard.every(cell => cell !== '');
  }

  function resetBoard() {
    turn = 'X';
    board = ['', '', '', '', '', '', '', '', ''];
    isGameActive = true;
    isBotThinking = false;
    statusBadge.textContent = 'Your turn (Player X)';
    statusBadge.style.borderColor = 'var(--neon-cyan)';
    cells.forEach(cell => {
      cell.textContent = '';
      cell.classList.remove('x', 'o', 'win');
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

  input.addEventListener('keydown', (e) => {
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
