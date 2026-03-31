// 五子棋游戏兼容版：支持直接打开 HTML 文件运行

class AI {
    constructor() {
        this.difficulty = 'medium';
        this.maxDepth = 4;
        this.boardSize = 15;
    }

    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        switch (difficulty) {
            case 'easy':
                this.maxDepth = 2;
                break;
            case 'medium':
                this.maxDepth = 4;
                break;
            case 'hard':
                this.maxDepth = 6;
                break;
        }
    }

    getBestMove(board, player) {
        if (this.difficulty === 'easy') {
            return this.getSimpleMove(board, player);
        }

        const startTime = Date.now();

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = player;
                    if (this.checkWin(board, row, col, player)) {
                        board[row][col] = 0;
                        return { row, col };
                    }
                    board[row][col] = 0;
                }
            }
        }

        const opponent = player === 1 ? 2 : 1;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = opponent;
                    if (this.checkWin(board, row, col, opponent)) {
                        board[row][col] = 0;
                        return { row, col };
                    }
                    board[row][col] = 0;
                }
            }
        }

        const moves = this.getPossibleMoves(board);
        if (moves.length === 0) {
            return this.getRandomMove(board);
        }

        let bestMove = moves[0];
        let bestScore = -Infinity;

        for (const move of moves) {
            const score = this.evaluatePosition(board, move.row, move.col, player);
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        console.log(`AI思考时间: ${Date.now() - startTime}ms, 难度: ${this.difficulty}`);
        return bestMove || this.getRandomMove(board);
    }

    getHint(board, player) {
        const result = this.minimax(board, 3, player, true);
        return result.move;
    }

    minimax(board, depth, player, isMaximizing) {
        if (depth === 0) {
            return {
                score: this.evaluateBoard(board, player),
                move: null
            };
        }

        const moves = this.getPossibleMoves(board);
        if (moves.length === 0) {
            return {
                score: this.evaluateBoard(board, player),
                move: null
            };
        }

        let bestMove = null;
        let bestScore = isMaximizing ? -Infinity : Infinity;

        for (const move of moves) {
            board[move.row][move.col] = isMaximizing ? player : (player === 1 ? 2 : 1);
            const result = this.minimax(board, depth - 1, player, !isMaximizing);
            board[move.row][move.col] = 0;

            if (isMaximizing) {
                if (result.score > bestScore) {
                    bestScore = result.score;
                    bestMove = move;
                }
            } else if (result.score < bestScore) {
                bestScore = result.score;
                bestMove = move;
            }
        }

        return {
            score: bestScore,
            move: bestMove
        };
    }

    getPossibleMoves(board) {
        const moves = [];
        const visited = Array(this.boardSize).fill(null).map(() =>
            Array(this.boardSize).fill(false)
        );

        const existingStones = [];
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] !== 0) {
                    existingStones.push({ row, col });
                }
            }
        }

        if (existingStones.length === 0) {
            return [{ row: 7, col: 7 }];
        }

        for (const stone of existingStones) {
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const row = stone.row + dr;
                    const col = stone.col + dc;

                    if (this.isValidPosition(row, col) && board[row][col] === 0 && !visited[row][col]) {
                        moves.push({ row, col });
                        visited[row][col] = true;
                    }
                }
            }
        }

        moves.sort((a, b) => {
            const scoreA = this.evaluatePosition(board, a.row, a.col, 2);
            const scoreB = this.evaluatePosition(board, b.row, b.col, 2);
            return scoreB - scoreA;
        });

        return moves.slice(0, Math.min(moves.length, 20));
    }

    evaluateBoard(board, player) {
        let score = 0;

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] !== 0) {
                    const stonePlayer = board[row][col];
                    const positionScore = this.evaluatePosition(board, row, col, stonePlayer);
                    score += stonePlayer === player ? positionScore : -positionScore;
                }
            }
        }

        return score;
    }

    evaluatePosition(board, row, col, player) {
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];

        let totalScore = 0;
        for (const [dx, dy] of directions) {
            totalScore += this.evaluateLine(board, row, col, dx, dy, player);
        }

        return totalScore;
    }

    evaluateLine(board, row, col, dx, dy, player) {
        const line = this.getLine(board, row, col, dx, dy, player);
        return this.scoreLine(line);
    }

    getLine(board, row, col, dx, dy, player) {
        const line = [];

        for (let i = -4; i <= 4; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;

            if (this.isValidPosition(newRow, newCol)) {
                const cell = board[newRow][newCol];
                if (cell === 0) {
                    line.push(0);
                } else if (cell === player) {
                    line.push(1);
                } else {
                    line.push(-1);
                }
            } else {
                line.push(-2);
            }
        }

        return line;
    }

    scoreLine(line) {
        let score = 0;
        const lineStr = line.join('');

        const patterns = {
            '11111': 100000,
            '011110': 10000,
            '11110': 1000,
            '01110': 1000,
            '11100': 100,
            '0110': 100,
            '1100': 10,
            '010': 10
        };

        for (const [pattern, points] of Object.entries(patterns)) {
            if (lineStr.includes(pattern)) {
                score += points;
            }
        }

        const opponentPatterns = {
            '-1-1-1-1-1': 50000,
            '0-1-1-1-10': 5000,
            '-1-1-1-10': 500,
            '0-1-1-10': 500
        };

        for (const [pattern, points] of Object.entries(opponentPatterns)) {
            if (lineStr.includes(pattern)) {
                score += points;
            }
        }

        return score;
    }

    getRandomMove(board) {
        const emptyCells = [];

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }

        if (emptyCells.length > 0) {
            const randomIndex = Math.floor(Math.random() * emptyCells.length);
            return emptyCells[randomIndex];
        }

        return null;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize;
    }

    getSimpleMove(board, player) {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = player;
                    if (this.checkWin(board, row, col, player)) {
                        board[row][col] = 0;
                        return { row, col };
                    }
                    board[row][col] = 0;
                }
            }
        }

        const opponent = player === 1 ? 2 : 1;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = opponent;
                    if (this.checkWin(board, row, col, opponent)) {
                        board[row][col] = 0;
                        return { row, col };
                    }
                    board[row][col] = 0;
                }
            }
        }

        const moves = this.getPossibleMoves(board);
        return moves.length > 0 ? moves[0] : this.getRandomMove(board);
    }

    checkWin(board, row, col, player) {
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];

        for (const [dx, dy] of directions) {
            let count = 1;

            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (this.isValidPosition(newRow, newCol) && board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (this.isValidPosition(newRow, newCol) && board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            if (count >= 5) {
                return true;
            }
        }

        return false;
    }
}

class UI {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.boardSize = 15;
        this.cellSize = 40;
        this.margin = 20;
        this.previewPosition = null;
        this.hintPosition = null;
        this.hintTimer = null;
        this.currentBoard = [];
        this.starPoints = [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]];
    }

    init(boardSize) {
        this.boardSize = boardSize;
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');

        this.setupCanvas();
        this.drawBoard();
        this.setupCoordinates();
    }

    setBoardState(board) {
        this.currentBoard = board || [];
    }

    setupCanvas() {
        const totalSize = this.boardSize * this.cellSize + this.margin * 2;
        this.canvas.width = totalSize;
        this.canvas.height = totalSize;
        this.ctx.lineWidth = 1;
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.fillStyle = '#DEB887';
    }

    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.boardSize; i++) {
            const pos = this.margin + i * this.cellSize;

            this.ctx.beginPath();
            this.ctx.moveTo(pos, this.margin);
            this.ctx.lineTo(pos, this.canvas.height - this.margin);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(this.margin, pos);
            this.ctx.lineTo(this.canvas.width - this.margin, pos);
            this.ctx.stroke();
        }

        this.drawStarPoints();
    }

    drawStarPoints() {
        this.starPoints.forEach(([row, col]) => this.drawSingleStarPoint(row, col));
    }

    drawSingleStarPoint(row, col) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;
        this.ctx.fillStyle = '#8B4513';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 3, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    isStarPoint(row, col) {
        return this.starPoints.some(([starRow, starCol]) => starRow === row && starCol === col);
    }

    drawStone(row, col, player) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;
        const radius = this.cellSize * 0.4;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(x + 2, y + 2, radius, 0, 2 * Math.PI);
        this.ctx.fill();

        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );

        if (player === 1) {
            gradient.addColorStop(0, '#666666');
            gradient.addColorStop(1, '#000000');
        } else {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#cccccc');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        this.ctx.fill();

        this.ctx.strokeStyle = player === 1 ? '#333333' : '#999999';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    showPreview(row, col, player) {
        if (
            this.previewPosition &&
            (this.previewPosition.row !== row || this.previewPosition.col !== col || this.previewPosition.player !== player)
        ) {
            this.redrawBoardSection(this.previewPosition.row, this.previewPosition.col, this.currentBoard);
        }

        this.previewPosition = { row, col, player };
        this.drawPreview(row, col, player);
    }

    drawPreview(row, col, player) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;
        const radius = this.cellSize * 0.4;

        this.ctx.save();
        this.ctx.globalAlpha = 0.5;

        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );

        if (player === 1) {
            gradient.addColorStop(0, '#666666');
            gradient.addColorStop(1, '#000000');
        } else {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#cccccc');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.restore();
    }

    hidePreview(board = this.currentBoard) {
        if (this.previewPosition) {
            this.redrawBoardSection(this.previewPosition.row, this.previewPosition.col, board);
            this.previewPosition = null;
        }
    }

    showHint(row, col) {
        this.hideHint(this.currentBoard);
        this.hintPosition = { row, col };
        this.drawHint(row, col);

        if (this.hintTimer) {
            clearTimeout(this.hintTimer);
        }

        this.hintTimer = setTimeout(() => {
            this.hideHint(this.currentBoard);
        }, 3000);
    }

    drawHint(row, col) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;

        this.ctx.strokeStyle = '#ff0000';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.cellSize * 0.3, 0, 2 * Math.PI);
        this.ctx.stroke();

        this.ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.cellSize * 0.2, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    hideHint(board = this.currentBoard) {
        if (this.hintPosition) {
            this.redrawBoardSection(this.hintPosition.row, this.hintPosition.col, board);
            this.hintPosition = null;
        }
    }

    redrawBoard(board = this.currentBoard) {
        this.setBoardState(board);
        this.drawBoard();

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row] && board[row][col] !== 0) {
                    this.drawStone(row, col, board[row][col]);
                }
            }
        }

        if (this.previewPosition) {
            this.drawPreview(this.previewPosition.row, this.previewPosition.col, this.previewPosition.player);
        }

        if (this.hintPosition) {
            this.drawHint(this.hintPosition.row, this.hintPosition.col);
        }
    }

    redrawBoardSection(row, col, board = this.currentBoard) {
        const x = this.margin + col * this.cellSize - this.cellSize / 2;
        const y = this.margin + row * this.cellSize - this.cellSize / 2;
        const size = this.cellSize;

        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(x, y, size, size);
        this.drawBoardLines(row, col);

        if (this.isStarPoint(row, col)) {
            this.drawSingleStarPoint(row, col);
        }

        if (board && board[row] && board[row][col] !== 0) {
            this.drawStone(row, col, board[row][col]);
        }
    }

    drawBoardLines(row, col) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;

        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(x - this.cellSize / 2, y);
        this.ctx.lineTo(x + this.cellSize / 2, y);
        this.ctx.moveTo(x, y - this.cellSize / 2);
        this.ctx.lineTo(x, y + this.cellSize / 2);
        this.ctx.stroke();
    }

    pixelToGrid(x, y) {
        const col = Math.round((x - this.margin) / this.cellSize);
        const row = Math.round((y - this.margin) / this.cellSize);
        return { row, col };
    }

    setupCoordinates() {
        const coordX = document.querySelector('.coord-x');
        const coordY = document.querySelector('.coord-y');
        if (!coordX || !coordY) return;

        coordX.innerHTML = '';
        coordY.innerHTML = '';

        for (let i = 0; i < this.boardSize; i++) {
            const letter = String.fromCharCode(65 + i);
            const coord = document.createElement('div');
            coord.className = 'coord-label';
            coord.textContent = letter;
            coordX.appendChild(coord);
        }

        for (let i = this.boardSize - 1; i >= 0; i--) {
            const coord = document.createElement('div');
            coord.className = 'coord-label';
            coord.textContent = i + 1;
            coordY.appendChild(coord);
        }
    }

    updateGameInfo(gameState) {
        const { currentPlayer, gameStatus, moveCount, gameMode } = gameState;
        const currentTurn = document.getElementById('currentTurn');
        if (currentTurn) {
            const playerName = currentPlayer === 1 ? '黑棋' : '白棋';
            currentTurn.innerHTML = `<i class="fas fa-hand-point-down"></i> ${playerName}回合`;
        }

        const blackStatus = document.getElementById('blackStatus');
        const whiteStatus = document.getElementById('whiteStatus');

        if (blackStatus && whiteStatus) {
            if (gameStatus === 'playing') {
                if (currentPlayer === 1) {
                    blackStatus.textContent = '思考中...';
                    blackStatus.className = 'player-status active';
                    whiteStatus.textContent = '等待中...';
                    whiteStatus.className = 'player-status';
                } else {
                    blackStatus.textContent = '等待中...';
                    blackStatus.className = 'player-status';
                    whiteStatus.textContent = gameMode === 'pve' ? 'AI思考中...' : '思考中...';
                    whiteStatus.className = 'player-status active';
                }
            } else {
                blackStatus.textContent = gameStatus === 'waiting' ? '等待开始' : '游戏结束';
                whiteStatus.textContent = gameStatus === 'waiting' ? '等待开始' : '游戏结束';
                blackStatus.className = 'player-status';
                whiteStatus.className = 'player-status';
            }
        }

        const moveCountElement = document.getElementById('moveCount');
        if (moveCountElement) {
            moveCountElement.textContent = moveCount;
        }
    }

    updateHistory(moveHistory) {
        const historyList = document.getElementById('historyList');
        if (!historyList) return;

        if (moveHistory.length === 0) {
            historyList.innerHTML = '<div class="history-empty">暂无棋步记录</div>';
            return;
        }

        let historyHTML = '';
        moveHistory.forEach((move, index) => {
            const moveNumber = Math.floor(index / 2) + 1;
            const playerName = move.player === 1 ? '黑' : '白';
            const coords = `${String.fromCharCode(65 + move.col)}${move.row + 1}`;

            historyHTML += `
                <div class="history-item">
                    <span class="move-number">${moveNumber}</span>
                    <span class="move-player ${move.player === 1 ? 'black' : 'white'}">
                        ${playerName}
                    </span>
                    <span class="move-coords">${coords}</span>
                </div>
            `;
        });

        historyList.innerHTML = historyHTML;
    }

    updateControls(controls) {
        const { canUndo, gameActive } = controls;
        const undoBtn = document.getElementById('undoBtn');
        const hintBtn = document.getElementById('hintBtn');

        if (undoBtn) {
            undoBtn.disabled = !canUndo;
        }

        if (hintBtn) {
            hintBtn.disabled = !gameActive;
        }
    }
}

class Game {
    constructor(ui) {
        this.ui = ui;
        this.board = [];
        this.currentPlayer = 1;
        this.gameMode = 'pvp';
        this.gameStatus = 'waiting';
        this.moveHistory = [];
        this.boardSize = 15;
        this.winCondition = 5;
        this.initBoard();
    }

    init() {
        this.ui.init(this.boardSize);
        this.ui.setBoardState(this.board);
        this.bindBoardEvents();
        this.start();
    }

    initBoard() {
        this.board = Array(this.boardSize).fill(null).map(() => Array(this.boardSize).fill(0));
    }

    bindBoardEvents() {
        const canvas = document.getElementById('gameBoard');
        if (!canvas) return;

        canvas.addEventListener('click', (e) => this.handleBoardClick(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
    }

    handleBoardClick(e) {
        if (this.gameStatus !== 'playing') return;
        if (this.gameMode === 'pve' && this.currentPlayer === 2) return;

        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const { row, col } = this.ui.pixelToGrid(x, y);

        if (this.isValidMove(row, col)) {
            this.makeMove(row, col);
        }
    }

    handleMouseMove(e) {
        if (this.gameStatus !== 'playing') {
            this.ui.hidePreview(this.board);
            return;
        }

        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const { row, col } = this.ui.pixelToGrid(x, y);

        if (this.isValidMove(row, col)) {
            this.ui.showPreview(row, col, this.currentPlayer);
        } else {
            this.ui.hidePreview(this.board);
        }
    }

    handleMouseLeave() {
        this.ui.hidePreview(this.board);
    }

    isValidMove(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize && this.board[row][col] === 0;
    }

    makeMove(row, col) {
        this.board[row][col] = this.currentPlayer;
        this.ui.setBoardState(this.board);
        this.moveHistory.push({ row, col, player: this.currentPlayer });

        this.ui.drawStone(row, col, this.currentPlayer);
        this.ui.hidePreview(this.board);

        if (this.checkWin(row, col)) {
            this.endGame(this.currentPlayer);
            return;
        }

        if (this.checkDraw()) {
            this.endGame(0);
            return;
        }

        this.switchPlayer();
        this.updateUI();

        if (this.gameMode === 'pve' && this.currentPlayer === 2) {
            setTimeout(() => this.makeAIMove(), 300);
        }
    }

    makeAIMove() {
        if (this.gameStatus !== 'playing') return;

        const ai = window.GameState && window.GameState.currentAI;
        if (!ai) return;

        const move = ai.getBestMove(this.board, this.currentPlayer);
        if (move) {
            this.makeMove(move.row, move.col);
        }
    }

    checkWin(row, col) {
        const player = this.board[row][col];
        const directions = [
            [0, 1],
            [1, 0],
            [1, 1],
            [1, -1]
        ];

        for (const [dx, dy] of directions) {
            let count = 1;

            for (let i = 1; i < this.winCondition; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (this.isValidPosition(newRow, newCol) && this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            for (let i = 1; i < this.winCondition; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (this.isValidPosition(newRow, newCol) && this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            if (count >= this.winCondition) {
                return true;
            }
        }

        return false;
    }

    checkDraw() {
        return this.moveHistory.length === this.boardSize * this.boardSize;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize;
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }

    endGame(winner) {
        this.gameStatus = 'ended';
        const title = '游戏结束';
        let content = '';

        if (winner === 0) {
            content = '<div class="game-draw"><i class="fas fa-balance-scale"></i><p>平局！</p></div>';
        } else {
            const winnerName = winner === 1 ? '黑棋' : '白棋';
            const winnerColor = winner === 1 ? 'black' : 'white';
            content = `
                <div class="game-winner">
                    <div class="winner-stone ${winnerColor}"></div>
                    <p>${winnerName}获胜！</p>
                </div>
            `;
        }

        if (window.GameState) {
            window.GameState.showModal(title, content);
        }

        this.updateUI();
    }

    undo() {
        if (this.moveHistory.length === 0) return;

        const stepsToUndo = this.gameMode === 'pve' ? Math.min(2, this.moveHistory.length) : 1;

        for (let i = 0; i < stepsToUndo; i++) {
            const lastMove = this.moveHistory.pop();
            this.board[lastMove.row][lastMove.col] = 0;
        }

        this.currentPlayer = 1;
        if (this.moveHistory.length > 0) {
            const lastPlayer = this.moveHistory[this.moveHistory.length - 1].player;
            this.currentPlayer = lastPlayer === 1 ? 2 : 1;
        }

        this.gameStatus = 'playing';
        this.ui.setBoardState(this.board);
        this.ui.redrawBoard(this.board);
        this.updateUI();
    }

    reset() {
        this.initBoard();
        this.currentPlayer = 1;
        this.gameStatus = 'waiting';
        this.moveHistory = [];

        if (this.ui) {
            this.ui.setBoardState(this.board);
            this.ui.redrawBoard(this.board);
            this.updateUI();
        }
    }

    start() {
        this.gameStatus = 'playing';
        this.updateUI();
    }

    setGameMode(mode) {
        this.gameMode = mode;
        this.reset();
        this.start();
    }

    updateUI() {
        if (!this.ui) return;

        this.ui.updateGameInfo({
            currentPlayer: this.currentPlayer,
            gameStatus: this.gameStatus,
            moveCount: this.moveHistory.length,
            gameMode: this.gameMode
        });

        this.ui.updateHistory(this.moveHistory);
        this.ui.updateControls({
            canUndo: this.moveHistory.length > 0 && this.gameStatus === 'playing',
            gameActive: this.gameStatus === 'playing'
        });
    }
}

const GameState = {
    currentGame: null,
    currentUI: null,
    currentAI: null,

    init() {
        try {
            this.currentUI = new UI();
            this.currentAI = new AI();
            this.currentGame = new Game(this.currentUI);

            this.bindEvents();
            this.currentGame.init();

            document.body.dataset.gameReady = 'true';
            console.log('游戏初始化完成');
        } catch (error) {
            document.body.dataset.gameReady = 'false';
            console.error('游戏初始化失败:', error);
            alert(`游戏初始化失败：${error.message}`);
        }
    },

    bindEvents() {
        const bindClick = (id, handler) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('click', handler);
            }
        };

        bindClick('newGameBtn', () => this.startNewGame());
        bindClick('resetBtn', () => this.resetGame());
        bindClick('undoBtn', () => this.handleUndo());
        bindClick('hintBtn', () => this.handleHint());
        bindClick('playAgainBtn', () => {
            this.closeModal();
            this.startNewGame();
        });
        bindClick('closeModalBtn', () => this.closeModal());
        bindClick('modalClose', () => this.closeModal());

        const modalOverlay = document.querySelector('.modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => this.closeModal());
        }

        document.querySelectorAll('input[name="gameMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.handleGameModeChange(e.target.value));
        });

        const difficultySelect = document.getElementById('difficulty');
        if (difficultySelect) {
            difficultySelect.addEventListener('change', (e) => this.handleDifficultyChange(e.target.value));
        }
    },

    startNewGame() {
        if (this.currentGame) {
            this.currentGame.reset();
            this.currentGame.start();
        }
    },

    resetGame() {
        if (this.currentGame && confirm('确定要重置游戏吗？')) {
            this.currentGame.reset();
            this.currentGame.start();
        }
    },

    handleGameModeChange(mode) {
        const difficultySelect = document.getElementById('difficulty');
        const whitePlayerType = document.getElementById('whitePlayerType');

        if (mode === 'pve') {
            if (difficultySelect) difficultySelect.disabled = false;
            if (whitePlayerType) whitePlayerType.textContent = '电脑';
        } else {
            if (difficultySelect) difficultySelect.disabled = true;
            if (whitePlayerType) whitePlayerType.textContent = '玩家';
        }

        if (this.currentGame) {
            this.currentGame.setGameMode(mode);
        }
    },

    handleDifficultyChange(difficulty) {
        if (this.currentAI) {
            this.currentAI.setDifficulty(difficulty);
        }
    },

    handleUndo() {
        if (this.currentGame) {
            this.currentGame.undo();
        }
    },

    handleHint() {
        if (
            this.currentGame &&
            this.currentAI &&
            this.currentUI &&
            this.currentGame.gameStatus === 'playing'
        ) {
            const boardCopy = this.currentGame.board.map(row => [...row]);
            const hint = this.currentAI.getHint(boardCopy, this.currentGame.currentPlayer);
            if (hint) {
                this.currentUI.showHint(hint.row, hint.col);
            }
        }
    },

    showModal(title, content) {
        const modal = document.getElementById('gameModal');
        const modalTitle = document.getElementById('modalTitle');
        const gameResult = document.getElementById('gameResult');

        if (modalTitle) modalTitle.textContent = title;
        if (gameResult) gameResult.innerHTML = content;
        if (modal) modal.classList.add('active');
    },

    closeModal() {
        const modal = document.getElementById('gameModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }
};

window.AI = AI;
window.UI = UI;
window.Game = Game;
window.GameState = GameState;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GameState.init());
} else {
    GameState.init();
}
