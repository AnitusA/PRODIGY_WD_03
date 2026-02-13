const cells = Array.from(document.querySelectorAll(".cell"));
const statusText = document.getElementById("status");
const winnerTag = document.getElementById("winner-tag");
const restartButton = document.getElementById("restart");
const modeSelect = document.getElementById("mode");

const WIN_PATTERNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;

function updateStatus(message) {
  statusText.textContent = message;
}

function showWinnerTag(player) {
  winnerTag.textContent = `Winner: Player ${player}`;
  winnerTag.classList.remove("x", "o");
  winnerTag.classList.add(player.toLowerCase());
  winnerTag.hidden = false;
}

function hideWinnerTag() {
  winnerTag.textContent = "";
  winnerTag.classList.remove("x", "o");
  winnerTag.hidden = true;
}

function checkWinner(state, player) {
  return WIN_PATTERNS.some((pattern) =>
    pattern.every((index) => state[index] === player)
  );
}

function checkDraw(state) {
  return state.every((cell) => cell !== "");
}

function renderCell(index, player) {
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
  cells[index].disabled = true;
}

function endGame(message) {
  gameOver = true;
  updateStatus(message);
  cells.forEach((cell) => {
    cell.disabled = true;
  });
}

function switchPlayer() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus(`Player ${currentPlayer}'s turn`);
}

function makeMove(index, player) {
  board[index] = player;
  renderCell(index, player);

  if (checkWinner(board, player)) {
    showWinnerTag(player);
    endGame(`Player ${player} wins!`);
    return;
  }

  if (checkDraw(board)) {
    hideWinnerTag();
    endGame("It's a draw!");
    return;
  }
}

function emptyIndexes(state) {
  return state
    .map((value, index) => (value === "" ? index : null))
    .filter((value) => value !== null);
}

function chooseAiMove() {
  const open = emptyIndexes(board);
  for (const index of open) {
    const next = [...board];
    next[index] = "O";
    if (checkWinner(next, "O")) {
      return index;
    }
  }

  for (const index of open) {
    const next = [...board];
    next[index] = "X";
    if (checkWinner(next, "X")) {
      return index;
    }
  }

  if (board[4] === "") {
    return 4;
  }

  const corners = [0, 2, 6, 8].filter((index) => board[index] === "");
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  return open[Math.floor(Math.random() * open.length)];
}

function handlePlayerTurn(index) {
  if (gameOver || board[index] !== "") {
    return;
  }

  makeMove(index, currentPlayer);
  if (gameOver) {
    return;
  }

  if (modeSelect.value === "ai" && currentPlayer === "X") {
    currentPlayer = "O";
    updateStatus("AI is thinking...");
    window.setTimeout(() => {
      const aiMove = chooseAiMove();
      makeMove(aiMove, "O");
      if (!gameOver) {
        currentPlayer = "X";
        updateStatus("Player X's turn");
      }
    }, 300);
    return;
  }

  switchPlayer();
}

function resetGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  hideWinnerTag();

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("x", "o");
  });

  updateStatus("Player X's turn");
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => handlePlayerTurn(index));
});

restartButton.addEventListener("click", resetGame);
modeSelect.addEventListener("change", resetGame);
