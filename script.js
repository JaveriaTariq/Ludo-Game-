
const players = [
    { color: "red", bgClass: "bg-red-500", pieces: [], completed: 0, startPos: 0 },
    { color: "green", bgClass: "bg-green-500", pieces: [], completed: 0, startPos: 13 },
    { color: "yellow", bgClass: "bg-yellow-400", pieces: [], completed: 0, startPos: 26 },
    { color: "blue", bgClass: "bg-blue-500", pieces: [], completed: 0, startPos: 39 }
];

let currentPlayer = 0;
let diceValue = 0;
let gameStarted = false;
let activePlayerCount = 4;

const safeZones = [1, 8, 13, 21, 26, 34, 39, 48];
const pathOrder = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    12, 13, 14, 15, 16, 17,
    18, 19, 20, 21, 22, 23,
    24, 25, 26, 27, 28, 29,
    30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
    40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51
];

function initGame() {
    activePlayerCount = parseInt(document.getElementById('playerCount').value);

    players.forEach((player, idx) => {
        player.completed = 0;
        player.pieces = [];
        if (idx < activePlayerCount) {
            for (let i = 0; i < 4; i++) {
                player.pieces.push({
                    position: 'home',
                    cell: null,
                    element: null,
                    id: `${player.color}-${i}`
                });
            }
        }
    });

    currentPlayer = 0;
    diceValue = 0;
    gameStarted = true;

    createBoard();
    updateUI();
    updatePlayerProgress();
}

function createBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    board.style.display = 'grid';
    board.style.gridTemplateColumns = 'repeat(15, 40px)';
    board.style.gridTemplateRows = 'repeat(15, 40px)';

    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell border border-gray-300';
            cell.dataset.row = row;
            cell.dataset.col = col;
            if ((row < 6 && col < 6) || (row < 6 && col > 8) || (row > 8 && col < 6) || (row > 8 && col > 8)) {
                const isRed = row < 6 && col < 6;
                const isGreen = row < 6 && col > 8;
                const isYellow = row > 8 && col > 8;
                const isBlue = row > 8 && col < 6;

                if (isRed) {
                    cell.className += ' bg-red-100';
                    if (row === 2 && col === 2) {
                        cell.className += ' home-area';
                        cell.style.borderColor = 'rgb(239, 68, 68)';
                        cell.id = 'red-home';
                        createHomePieces(cell, 'red');
                    }
                } else if (isGreen) {
                    cell.className += ' bg-green-100';
                    if (row === 2 && col === 12) {
                        cell.className += ' home-area';
                        cell.style.borderColor = 'rgb(34, 197, 94)';
                        cell.id = 'green-home';
                        createHomePieces(cell, 'green');
                    }

                } else if (isYellow) {
                    cell.className += ' bg-yellow-100';
                    if (row === 12 && col === 12) {
                        cell.className += ' home-area';
                        cell.style.borderColor = 'rgb(250, 204, 21)';
                        cell.id = 'yellow-home';
                        createHomePieces(cell, 'yellow');
                    }
                } else if (isBlue) {
                    cell.className += ' bg-blue-100';
                    if (row === 12 && col === 2) {
                        cell.className += ' home-area';
                        cell.style.borderColor = 'rgb(59, 130, 246)';
                        cell.id = 'blue-home';
                        createHomePieces(cell, 'blue');
                    }
                }
            }
            else {

                if (col === 7 && row >= 1 && row < 7) {
                    cell.className += ' bg-green-300';
                    const homeIndex = 6 - row;
                    cell.dataset.homePath = 'green';
                    cell.dataset.homeIndex = homeIndex;
                    if (row === 6) cell.className += ' bg-gradient-to-br from-red-200 via-yellow-200 to-green-200';
                }


                else if (row === 7 && col >= 1 && col < 7) {
                    cell.className += ' bg-red-300';
                    const homeIndex = 6 - col;
                    cell.dataset.homePath = 'red';
                    cell.dataset.homeIndex = homeIndex;
                    if (col === 6) cell.className += ' bg-gradient-to-br from-red-200 via-yellow-200 to-green-200';

                }


                else if (row === 7 && col >= 8 && col < 14) {
                    cell.className += ' bg-yellow-300';
                    const homeIndex = col - 8;
                    cell.dataset.homePath = 'yellow';
                    cell.dataset.homeIndex = homeIndex;
                    if (col === 8) cell.className += ' bg-gradient-to-br from-red-200 via-yellow-200 to-green-200';

                }


                else if (col === 7 && row >= 8 && row < 14) {
                    cell.className += ' bg-blue-300';
                    const homeIndex = row - 8;
                    cell.dataset.homePath = 'blue';
                    cell.dataset.homeIndex = homeIndex;
                    if (row === 8) cell.className += ' bg-gradient-to-br from-red-200 via-yellow-200 to-green-200';

                }

                else if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
                    cell.className += ' bg-gradient-to-br from-red-200 via-yellow-200 to-green-200';


                    if (row === 7 && col === 7) {
                        cell.id = 'center-home';
                        cell.innerHTML = '<div class="text-2xl text-center">🏠</div>';
                    }
                }



                else if (

                    (row === 2 && col === 6) ||
                    (row === 1 && col === 8)
                ) {
                    cell.className += ' safe-cell bg-green-200';
                }

                else if (

                    (row === 6 && col === 1) ||
                    (row === 8 && col === 2)
                ) {
                    cell.className += ' safe-cell bg-red-200';
                }

                else if (

                    (row === 12 && col === 8) ||
                    (row === 13 && col === 6)
                ) {
                    cell.className += ' safe-cell bg-blue-200';
                }

                else if (

                    (row === 8 && col === 13) ||
                    (row === 6 && col === 12)
                ) {
                    cell.className += ' safe-cell bg-yellow-200';
                }



                else {
                    cell.className += ' bg-gray-100';
                }
            }


            board.appendChild(cell);
            if (cell.dataset.pathIndex !== undefined) {
                console.log("Path index:", cell.dataset.pathIndex, "Row:", row, "Col:", col);
            }

        }
    }
    assignPathIndices();
}

function assignPathIndices() {
    const pathCoords = [

        // Start from Red
        { r: 6, c: 1 }, { r: 6, c: 2 }, { r: 6, c: 3 }, { r: 6, c: 4 }, { r: 6, c: 5 },

        { r: 5, c: 6 }, { r: 4, c: 6 }, { r: 3, c: 6 }, { r: 2, c: 6 }, { r: 1, c: 6 }, { r: 0, c: 6 }, { r: 0, c: 7 }, { r: 0, c: 8 },

        //Green start area
        { r: 1, c: 8 }, { r: 2, c: 8 }, { r: 3, c: 8 }, { r: 4, c: 8 }, { r: 5, c: 8 },

        { r: 6, c: 9 }, { r: 6, c: 10 }, { r: 6, c: 11 }, { r: 6, c: 12 }, { r: 6, c: 13 }, { r: 6, c: 14 }, { r: 7, c: 14 },
        { r: 8, c: 14 },

        // Yellow start area

        { r: 8, c: 13 }, { r: 8, c: 12 }, { r: 8, c: 11 }, { r: 8, c: 10 }, { r: 8, c: 9 },

        { r: 9, c: 8 }, { r: 10, c: 8 }, { r: 11, c: 8 }, { r: 12, c: 8 }, { r: 13, c: 8 }, { r: 14, c: 8 },
        { r: 14, c: 7 }, { r: 14, c: 6 },


        // Blue start area
        { r: 13, c: 6 }, { r: 12, c: 6 }, { r: 11, c: 6 }, { r: 10, c: 6 }, { r: 9, c: 6 },
        { r: 8, c: 5 }, { r: 8, c: 4 }, { r: 8, c: 3 }, { r: 8, c: 2 }, { r: 8, c: 1 }, { r: 8, c: 0 },
        { r: 7, c: 0 }, { r: 6, c: 0 },



    ];

    pathCoords.forEach((p, i) => {
        const cell = document.querySelector(`[data-row="${p.r}"][data-col="${p.c}"]`);
        if (cell) cell.dataset.pathIndex = i;
    });


}



function createHomePieces(homeCell, color) {
    const player = players.find(p => p.color === color);
    if (!player || player.pieces.length === 0) return;

    homeCell.innerHTML = '<div class="piece-stack"></div>';
    const stack = homeCell.querySelector('.piece-stack');

    player.pieces.forEach((piece, idx) => {
        const pieceEl = document.createElement('div');
        pieceEl.className = `piece ${player.bgClass}`;
        pieceEl.dataset.color = color;
        pieceEl.dataset.index = idx;
        pieceEl.onclick = () => handlePieceClick(color, idx);
        piece.element = pieceEl;
        stack.appendChild(pieceEl);
    });
}

function rollDice() {
    if (!gameStarted) return;

    const dice = document.getElementById('dice');
    const rollBtn = document.getElementById('rollBtn');

    rollBtn.disabled = true;
    dice.className = 'dice mx-auto mb-4 rolling';

    let counter = 0;
    const interval = setInterval(() => {
        dice.textContent = Math.floor(Math.random() * 6) + 1;
        counter++;
        if (counter > 10) {
            clearInterval(interval);
            diceValue = Math.floor(Math.random() * 6) + 1;
            dice.textContent = diceValue;
            dice.className = 'dice mx-auto mb-4';
            handleDiceRoll();
        }
    }, 50);
}

function handleDiceRoll() {
    const player = players[currentPlayer];
    const gameInfo = document.getElementById('gameInfo');
    const validMoves = getValidMoves(player);

    if (validMoves.length === 0) {
        if (diceValue === 6) {
            gameInfo.innerHTML = `<p class="text-yellow-600">Rolled 6 but no valid moves! Roll again!</p>`;
            setTimeout(() => {
                document.getElementById('rollBtn').disabled = false;
                diceValue = 0;
                updateUI();
            }, 1500);
        } else {
            gameInfo.innerHTML = `<p class="text-red-600">No valid moves! Turn passes to next player.</p>`;
            setTimeout(() => {
                nextTurn();
            }, 1500);
        }
        return;
    }

    highlightMoves(player, validMoves);
    gameInfo.innerHTML = `<p class="text-green-600">Select a piece to move ${diceValue} steps</p>`;
}

function getValidMoves(player) {
    const validMoves = [];

    player.pieces.forEach((piece, idx) => {
        if (piece.position === 'completed') return;
        console.log("valid mooves", idx)

        if (piece.position === 'home' && diceValue === 6) {
            validMoves.push(idx);
        } else if (piece.position === 'path' || piece.position === 'homePath') {
            if (canMovePiece(player, piece, diceValue)) {
                validMoves.push(idx);
            }
        }
    });

    return validMoves;
}

function canMovePiece(player, piece, steps) {
    if (piece.position === 'path') {
        const entryPoint = getHomePathEntry(player.color);

        if (piece.cell < entryPoint && piece.cell + steps >= entryPoint) {
            const stepsIntoHome = (piece.cell + steps) - entryPoint;
            return stepsIntoHome <= 5;
        }
        return true;
    } else if (piece.position === 'homePath') {
        return piece.cell + steps <= 5;
    }
    return false;
}

function getHomePathEntry(color) {
    switch (color) {
        case 'red': return 50;
        case 'green': return 11;
        case 'yellow': return 24;
        case 'blue': return 37;
    }
}

function highlightMoves(player, validMoves) {
    console.log("highlight moves called", player, validMoves)
    document.querySelectorAll('.piece.selectable').forEach(el => {
        el.classList.remove('selectable');
    });

    validMoves.forEach(idx => {
        const piece = player.pieces[idx];
        if (piece.element) {
            piece.element.classList.add('selectable');
        }
    });
}

function handlePieceClick(color, pieceIndex) {
    const player = players.find(p => p.color === color);
    if (player !== players[currentPlayer]) return;
    if (!diceValue) return;

    const piece = player.pieces[pieceIndex];
    if (!piece.element.classList.contains('selectable')) return;

    movePiece(player, pieceIndex);
}

function movePiece(player, pieceIdx) {
    console.log("player", player, "piece idx", pieceIdx)
    const piece = player.pieces[pieceIdx];
    let earnedExtraTurn = false;

    if (piece.position === 'home') {
        moveToStart(player, piece);
    } else if (piece.position === 'path') {
        earnedExtraTurn = moveOnPath(player, piece, diceValue);
    } else if (piece.position === 'homePath') {
        earnedExtraTurn = moveOnHomePath(player, piece, diceValue);
    }

    clearHighlights();

    if (diceValue === 6 || earnedExtraTurn) {
        const gameInfo = document.getElementById('gameInfo');
        gameInfo.innerHTML = `<p class="text-yellow-600 font-bold">🎉 ${diceValue === 6 ? 'Rolled a 6' : 'Captured piece'}! Roll again!</p>`;

        setTimeout(() => {
            diceValue = 0;
            document.getElementById('rollBtn').disabled = false;
            updateUI();
        }, 1000);
    } else {
        setTimeout(() => {
            nextTurn();
        }, 1000);
    }
}

function clearHighlights() {
    document.querySelectorAll('.piece.selectable').forEach(el => {
        el.classList.remove('selectable');
    });
}

function moveToStart(player, piece) {

    const startPos = player.startPos;
    const cell = document.querySelector(`[data-path-index="${startPos}"]`);

    if (cell) {
        if (piece.element && piece.element.parentNode) {
            piece.element.parentNode.removeChild(piece.element);
        }

        piece.position = 'path';
        piece.cell = startPos;
        cell.appendChild(piece.element);

        checkCapture(cell, player);
    }

    updatePlayerProgress();
}

function moveOnPath(player, piece, steps) {
    const currentPos = piece.cell;
    const entryPoint = getHomePathEntry(player.color);
    console.log('moveOnPath ->', player.color, 'currentPos=', currentPos, 'steps=', steps, 'entryPoint=', entryPoint);
    const currentIndex = pathOrder.indexOf(currentPos); const newIndex = (currentIndex + steps) % pathOrder.length;
    const newPos = pathOrder[newIndex]; let captured = false;
    if (currentPos < entryPoint && newPos >= entryPoint) {
        const stepsIntoHome = newPos - entryPoint;
        if (stepsIntoHome <= 5) {
            moveToHomePath(player, piece, stepsIntoHome);
            return false;
        }
    }
    const newCell = document.querySelector(`[data-path-index="${newPos}"]`);

    if (newCell) {
        if (piece.element && piece.element.parentNode) {
            piece.element.parentNode.removeChild(piece.element);
        }
        piece.cell = newPos;
        newCell.appendChild(piece.element);
        captured = checkCapture(newCell, player);
    }
    return captured;
}

function moveToHomePath(player, piece, homeIndex) {
    const homeCell = document.querySelector(
        `[data-home-path="${player.color}"][data-home-index="${homeIndex}"]`
    );
    if (piece.element && piece.element.parentNode) { piece.element.parentNode.removeChild(piece.element); }
    piece.position = 'homePath';
    piece.cell = homeIndex;
    homeCell.appendChild(piece.element);
}

function moveOnHomePath(player, piece, steps) {
    console.log("moveOnHomePath", player, piece, steps)
    const newIndex = piece.cell + steps; if (newIndex === 6) {
        if (piece.element && piece.element.parentNode) {
            piece.element.parentNode.removeChild(piece.element);
        }
        piece.position = 'completed';
        piece.cell = null;
        player.completed++;
        updatePlayerProgress();
        if (player.completed === 4) {
            showWinner(player);
            return false;
        } return true;
    }
    else if (newIndex < 6) {
        const homeCell = document.querySelector(`[data-home-path="${player.color}"][data-home-index="${newIndex}"]`);
        if (homeCell) {
            if (piece.element && piece.element.parentNode) {
                piece.element.parentNode.removeChild(piece.element);
            } piece.cell = newIndex; homeCell.appendChild(piece.element);
        }
    } return false;
}
function checkCapture(cell, currentPlayer) {
    const pathIndex = cell.dataset.pathIndex;

    if (safeZones.includes(parseInt(pathIndex))) {
        return false;
    }

    const pieces = cell.querySelectorAll('.piece');
    let captured = false;

    pieces.forEach(pieceEl => {
        const pieceColor = pieceEl.dataset.color;
        if (pieceColor !== currentPlayer.color) {
            const opponentPlayer = players.find(p => p.color === pieceColor);
            const pieceIdx = parseInt(pieceEl.dataset.index);
            const opponentPiece = opponentPlayer.pieces[pieceIdx];

            pieceEl.parentNode.removeChild(pieceEl);

            opponentPiece.position = 'home';
            opponentPiece.cell = null;

            const homeCell = document.getElementById(`${pieceColor}-home`);
            const stack = homeCell.querySelector('.piece-stack');
            stack.appendChild(pieceEl);

            captured = true;

            const gameInfo = document.getElementById('gameInfo');
            gameInfo.innerHTML = `<p class="text-orange-600 font-bold">💥 Captured ${pieceColor} piece!</p>`;
        }
    });

    return captured;
}

function nextTurn() {
    do {
        currentPlayer = (currentPlayer + 1) % activePlayerCount;
    } while (players[currentPlayer].completed === 4);

    diceValue = 0;
    document.getElementById('rollBtn').disabled = false;
    updateUI();
    updateCurrentTurnDisplay(players[currentPlayer].color);
}
function updateCurrentTurnDisplay(color) {
    const display = document.getElementById("currentPlayerDisplay");
    const text = document.getElementById("playerTurnText");

    text.textContent = color.charAt(0).toUpperCase() + color.slice(1);
    display.className = "flex items-center justify-center gap-2 mb-2 p-4 rounded-lg transition-colors duration-300";

    switch (color) {
        case "red":
            display.classList.add("bg-red-300", "text-white");
            break;
        case "blue":
            display.classList.add("bg-blue-300", "text-white");
            break;
        case "green":
            display.classList.add("bg-green-300", "text-white");
            break;
        case "yellow":
            display.classList.add("bg-yellow-300", "text-black");
            break;
    }
}


function updateUI() {
    const player = players[currentPlayer];
    const playerDisplay = document.getElementById('currentPlayerDisplay');
    const playerText = document.getElementById('playerTurnText');
    const gameInfo = document.getElementById('gameInfo');

    playerText.textContent = player.color.charAt(0).toUpperCase() + player.color.slice(1);

    if (diceValue === 0) {
        gameInfo.innerHTML = `<p>Click "Roll Dice" to begin your turn</p>`;
    }
}

function updatePlayerProgress() {
    players.forEach(player => {
        const progressEl = document.getElementById(`${player.color}-progress`);
        if (progressEl) {
            progressEl.textContent = `${player.completed}/4`;
        }
    });
}

function showWinner(player) {
    const modal = document.getElementById('winModal');
    const winnerText = document.getElementById('winnerText');

    winnerText.textContent = `🎉 ${player.color.charAt(0).toUpperCase() + player.color.slice(1)} Wins! 🎉`;

    modal.classList.remove('hidden');
    createConfetti();
}

function createConfetti() {
    const colors = ['bg-red-500', 'bg-green-500', 'bg-yellow-400', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500'];

    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = `confetti ${colors[Math.floor(Math.random() * colors.length)]}`;
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }, i * 50);
    }
}

document.getElementById('rollBtn').addEventListener('click', rollDice);
document.getElementById('restartBtn').addEventListener('click', initGame);
document.getElementById('playAgainBtn').addEventListener('click', () => {
    document.getElementById('winModal').classList.add('hidden');
    initGame();
});

initGame();
