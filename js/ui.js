// 五子棋游戏UI管理
export class UI {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.boardSize = 15;
        this.cellSize = 40;
        this.margin = 20;
        this.previewPosition = null;
        this.hintPosition = null;
    }

    init(boardSize) {
        this.boardSize = boardSize;
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');

        this.setupCanvas();
        this.drawBoard();
        this.setupCoordinates();
    }

    setupCanvas() {
        const totalSize = this.boardSize * this.cellSize + this.margin * 2;
        this.canvas.width = totalSize;
        this.canvas.height = totalSize;

        // 设置画布样式
        this.ctx.lineWidth = 1;
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.fillStyle = '#DEB887';
    }

    drawBoard() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制棋盘背景
        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.boardSize; i++) {
            const pos = this.margin + i * this.cellSize;

            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(pos, this.margin);
            this.ctx.lineTo(pos, this.canvas.height - this.margin);
            this.ctx.stroke();

            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(this.margin, pos);
            this.ctx.lineTo(this.canvas.width - this.margin, pos);
            this.ctx.stroke();
        }

        // 绘制天元和星位
        this.drawStarPoints();
    }

    drawStarPoints() {
        const starPoints = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];

        this.ctx.fillStyle = '#8B4513';

        starPoints.forEach(([row, col]) => {
            const x = this.margin + col * this.cellSize;
            const y = this.margin + row * this.cellSize;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, 2 * Math.PI);
            this.ctx.fill();
        });
    }

    drawStone(row, col, player) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;
        const radius = this.cellSize * 0.4;

        // 绘制棋子阴影
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(x + 2, y + 2, radius, 0, 2 * Math.PI);
        this.ctx.fill();

        // 绘制棋子
        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );

        if (player === 1) {
            // 黑棋
            gradient.addColorStop(0, '#666666');
            gradient.addColorStop(1, '#000000');
        } else {
            // 白棋
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#cccccc');
        }

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        this.ctx.fill();

        // 绘制棋子边框
        this.ctx.strokeStyle = player === 1 ? '#333333' : '#999999';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    showPreview(row, col, player) {
        this.previewPosition = { row, col, player };
        this.drawPreview(row, col, player);
    }

    drawPreview(row, col, player) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;
        const radius = this.cellSize * 0.4;

        // 绘制预览棋子（半透明）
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

    hidePreview(board) {
        if (this.previewPosition) {
            this.redrawBoardSection(this.previewPosition.row, this.previewPosition.col, board);
            this.previewPosition = null;
        }
    }

    showHint(row, col) {
        this.hintPosition = { row, col };
        this.drawHint(row, col);

        // 3秒后自动隐藏提示
        setTimeout(() => {
            this.hideHint();
        }, 3000);
    }

    drawHint(row, col) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;

        // 绘制提示标记
        this.ctx.strokeStyle = '#ff0000';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.cellSize * 0.3, 0, 2 * Math.PI);
        this.ctx.stroke();

        // 绘制闪烁效果
        this.ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.cellSize * 0.2, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    hideHint(board) {
        if (this.hintPosition) {
            this.redrawBoardSection(this.hintPosition.row, this.hintPosition.col, board);
            this.hintPosition = null;
        }
    }

    redrawBoard(board) {
        this.drawBoard();

        // 重新绘制所有棋子
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] !== 0) {
                    this.drawStone(row, col, board[row][col]);
                }
            }
        }

        // 重新绘制预览和提示
        if (this.previewPosition) {
            this.drawPreview(this.previewPosition.row, this.previewPosition.col, this.previewPosition.player);
        }

        if (this.hintPosition) {
            this.drawHint(this.hintPosition.row, this.hintPosition.col);
        }
    }

    redrawBoardSection(row, col, board) {
        // 重绘指定位置的棋盘部分
        const x = this.margin + col * this.cellSize - this.cellSize / 2;
        const y = this.margin + row * this.cellSize - this.cellSize / 2;
        const size = this.cellSize;

        // 重绘背景
        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(x, y, size, size);

        // 重绘网格线
        this.drawBoardLines(row, col);

        // 如果有棋子，重绘棋子
        if (board && board[row] && board[row][col] !== 0) {
            this.drawStone(row, col, board[row][col]);
        }
    }

    drawBoardLines(row, col) {
        const x = this.margin + col * this.cellSize;
        const y = this.margin + row * this.cellSize;

        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 1;

        // 绘制十字线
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

        // 清空现有坐标
        coordX.innerHTML = '';
        coordY.innerHTML = '';

        // 生成X轴坐标（A-O）
        for (let i = 0; i < this.boardSize; i++) {
            const letter = String.fromCharCode(65 + i); // A, B, C...
            const coord = document.createElement('div');
            coord.className = 'coord-label';
            coord.textContent = letter;
            coordX.appendChild(coord);
        }

        // 生成Y轴坐标（1-15）
        for (let i = this.boardSize - 1; i >= 0; i--) {
            const coord = document.createElement('div');
            coord.className = 'coord-label';
            coord.textContent = i + 1;
            coordY.appendChild(coord);
        }
    }

    updateGameInfo(gameState) {
        const { currentPlayer, gameStatus, moveCount, gameMode } = gameState;

        // 更新当前回合显示
        const currentTurn = document.getElementById('currentTurn');
        const playerName = currentPlayer === 1 ? '黑棋' : '白棋';
        currentTurn.innerHTML = `<i class="fas fa-hand-point-down"></i> ${playerName}回合`;

        // 更新玩家状态
        const blackStatus = document.getElementById('blackStatus');
        const whiteStatus = document.getElementById('whiteStatus');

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

        // 更新步数
        document.getElementById('moveCount').textContent = moveCount;
    }

    updateHistory(moveHistory) {
        const historyList = document.getElementById('historyList');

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

        // 更新悔棋按钮状态
        const undoBtn = document.getElementById('undoBtn');
        undoBtn.disabled = !canUndo;

        // 更新其他控制按钮状态
        const hintBtn = document.getElementById('hintBtn');
        hintBtn.disabled = !gameActive;
    }
}