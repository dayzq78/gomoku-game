// 五子棋游戏主入口 - 修复版本（不使用ES模块）

// 游戏状态管理
const GameState = {
    currentGame: null,
    currentUI: null,
    currentAI: null,

    init() {
        try {
            this.currentUI = new UI();
            this.currentGame = new Game(this.currentUI);
            this.currentAI = new AI();

            this.bindEvents();
            this.currentGame.init();
            console.log('游戏初始化完成');
        } catch (error) {
            console.error('游戏初始化失败:', error);
            alert('游戏初始化失败，请刷新页面重试');
        }
    },

    bindEvents() {
        // 新游戏按钮
        const newGameBtn = document.getElementById('newGameBtn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => {
                this.startNewGame();
            });
        }

        // 重置按钮
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetGame();
            });
        }

        // 游戏模式切换
        const gameModeRadios = document.querySelectorAll('input[name="gameMode"]');
        gameModeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.handleGameModeChange(e.target.value);
            });
        });

        // AI难度选择
        const difficultySelect = document.getElementById('difficulty');
        if (difficultySelect) {
            difficultySelect.addEventListener('change', (e) => {
                this.handleDifficultyChange(e.target.value);
            });
        }

        // 悔棋按钮
        const undoBtn = document.getElementById('undoBtn');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                this.handleUndo();
            });
        }

        // 提示按钮
        const hintBtn = document.getElementById('hintBtn');
        if (hintBtn) {
            hintBtn.addEventListener('click', () => {
                this.handleHint();
            });
        }

        // 模态框按钮
        const playAgainBtn = document.getElementById('playAgainBtn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.closeModal();
                this.startNewGame();
            });
        }

        const closeModalBtn = document.getElementById('closeModalBtn');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }

        const modalClose = document.getElementById('modalClose');
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // 模态框背景点击关闭
        const modalOverlay = document.querySelector('.modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => {
                this.closeModal();
            });
        }
    },

    startNewGame() {
        if (this.currentGame) {
            this.currentGame.reset();
            this.currentGame.start();
        }
    },

    resetGame() {
        if (confirm('确定要重置游戏吗？')) {
            if (this.currentGame) {
                this.currentGame.reset();
            }
        }
    },

    handleGameModeChange(mode) {
        const difficultySelect = document.getElementById('difficulty');
        const whitePlayerType = document.getElementById('whitePlayerType');

        if (mode === 'pve') {
            if (difficultySelect) difficultySelect.disabled = false;
            if (whitePlayerType) whitePlayerType.textContent = '电脑';
            if (this.currentGame) this.currentGame.setGameMode('pve');
        } else {
            if (difficultySelect) difficultySelect.disabled = true;
            if (whitePlayerType) whitePlayerType.textContent = '玩家';
            if (this.currentGame) this.currentGame.setGameMode('pvp');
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
        if (this.currentGame && this.currentGame.board && this.currentGame.currentPlayer && this.currentAI) {
            const hint = this.currentAI.getHint(this.currentGame.board, this.currentGame.currentPlayer);
            if (hint && this.currentUI) {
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
        if (modal) modal.classList.remove('active');
    }
};

// 游戏初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM加载完成，开始初始化游戏...');
    GameState.init();
});

// 导出全局对象供调试使用
window.GameState = GameState;