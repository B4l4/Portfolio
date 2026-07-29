/* ==========================================================================
   Game 1: Tic-Tac-Toe AI (Easy, Medium, Hard Modes)
   ========================================================================== */
function initTicTacToe() {
  const cells = document.querySelectorAll('.ttt-cell');
  const statusBadge = document.getElementById('ttt-status');
  const restartBtn = document.getElementById('ttt-restart-btn');
  const difficultySelect = document.getElementById('ttt-difficulty');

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

    if (checkWin(board, 'X')) {
      statusBadge.textContent = ' You Beat the Bot!';
      statusBadge.style.borderColor = 'var(--neon-cyan)';
      isGameActive = false;
      return;
    }

    if (isBoardFull(board)) {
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

    const difficulty = difficultySelect ? difficultySelect.value : 'hard';
    let bestMove = null;

    if (difficulty === 'easy') {
      bestMove = getRandomMove();
    } else if (difficulty === 'medium') {
      // 50% chance of making a smart move, 50% chance of random
      if (Math.random() < 0.5) {
        bestMove = getRandomMove();
      } else {
        bestMove = findBestMove(board);
      }
    } else {
      // Hard mode: Full strategic + minimax intelligence
      bestMove = findBestMove(board);
    }

    if (bestMove !== null) {
      makeMove(bestMove, 'O');

      if (checkWin(board, 'O')) {
        statusBadge.textContent = ' Bot Wins!';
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
