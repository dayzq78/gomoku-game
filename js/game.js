// 五子棋游戏核心逻辑
export class Game {
    constructor(ui) {
        this.ui = ui;
        this.board = [];
        this.currentPlayer = 1; // 1: 黑棋, 2: 白棋
        this.gameMode = 'pvp'; // 'pvp': 双人对战, 'pve': 人机对战
        this.gameStatus = 'waiting'; // 'waiting', 'playing', 'ended'
        this.moveHistory = [];
        this.boardSize = 15;
        this.winCondition = 5;

        this.initBoard();
    }

    init() {
        this.ui.init(this.boardSize);
        this.bindBoardEvents();
        this.updateUI();
    }

    initBoard() {
        this.board = Array(this.boardSize).fill(null).map(() =>
            Array(this.boardSize).fill(0)
        );
    }

    bindBoardEvents() {
        const canvas = document.getElementById('gameBoard');
        canvas.addEventListener('click', (e) => this.handleBoardClick(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
    }

    handleBoardClick(e) {
        if (this.gameStatus !== 'playing') return;

        // 如果是人机模式且当前是白棋回合，则忽略点击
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
        if (this.gameStatus !== 'playing') return;

        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const { row, col } = this.ui.pixelToGrid(x, y);

        if (this.isValidMove(row, col)) {
            this.ui.showPreview(row, col, this.currentPlayer);
        } else {
            this.ui.hidePreview();
        }
    }

    handleMouseLeave() {
        this.ui.hidePreview(this.board);
    }

    isValidMove(row, col) {
        return row >= 0 && row < this.boardSize &&
               col >= 0 && col < this.boardSize &&
               this.board[row][col] === 0;
    }

    makeMove(row, col) {
        // 落子
        this.board[row][col] = this.currentPlayer;

        // 记录历史
        this.moveHistory.push({ row, col, player: this.currentPlayer });

        // 更新UI
        this.ui.drawStone(row, col, this.currentPlayer);
        this.ui.hidePreview(this.board);

        // 检查游戏是否结束
        if (this.checkWin(row, col)) {
            this.endGame(this.currentPlayer);
            return;
        }

        // 检查是否平局
        if (this.checkDraw()) {
            this.endGame(0);
            return;
        }

        // 切换玩家
        this.switchPlayer();

        // 如果是人机模式且轮到AI，则AI下棋
        if (this.gameMode === 'pve' && this.currentPlayer === 2) {
            setTimeout(() => {
                this.makeAIMove();
            }, 500);
        }

        this.updateUI();
    }

    makeAIMove() {
        if (this.gameStatus !== 'playing') return;

        const ai = window.GameState.currentAI;
        const move = ai.getBestMove(this.board, this.currentPlayer);

        if (move) {
            this.makeMove(move.row, move.col);
        }
    }

    checkWin(row, col) {
        const player = this.board[row][col];
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];

        for (const [dx, dy] of directions) {
            let count = 1;

            // 向一个方向检查
            for (let i = 1; i < this.winCondition; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (this.isValidPosition(newRow, newCol) &&
                    this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            // 向相反方向检查
            for (let i = 1; i < this.winCondition; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (this.isValidPosition(newRow, newCol) &&
                    this.board[newRow][newCol] === player) {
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
        return row >= 0 && row < this.boardSize &&
               col >= 0 && col < this.boardSize;
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }

    endGame(winner) {
        this.gameStatus = 'ended';

        let title = '游戏结束';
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

        window.GameState.showModal(title, content);
        this.updateUI();
    }

    undo() {
        if (this.moveHistory.length === 0 || this.gameStatus !== 'playing') return;

        // 如果是人机模式，需要撤销两步（玩家和AI各一步）
        const stepsToUndo = this.gameMode === 'pve' ? 2 : 1;

        for (let i = 0; i < stepsToUndo && this.moveHistory.length > 0; i++) {
            const lastMove = this.moveHistory.pop();
            this.board[lastMove.row][lastMove.col] = 0;
        }

        // 重新绘制棋盘
        this.ui.redrawBoard(this.board);

        // 切换回正确的玩家
        this.currentPlayer = 1;
        if (this.moveHistory.length > 0) {
            const lastPlayer = this.moveHistory[this.moveHistory.length - 1].player;
            this.currentPlayer = lastPlayer === 1 ? 2 : 1;
        }

        this.updateUI();
    }

    reset() {
        this.initBoard();
        this.currentPlayer = 1;
        this.gameStatus = 'waiting';
        this.moveHistory = [];

        this.ui.redrawBoard(this.board);
        this.updateUI();
    }

    start() {
        this.gameStatus = 'playing';
        this.updateUI();
    }

    setGameMode(mode) {
        this.gameMode = mode;
        this.reset();
    }

    updateUI() {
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