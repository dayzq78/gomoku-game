// 五子棋游戏主入口
import { Game } from './game.js';
import { UI } from './ui.js';
import { AI } from './ai.js';

// 游戏状态管理
const GameState = {
    currentGame: null,
    currentUI: null,
    currentAI: null,

    init() {
        this.currentUI = new UI();
        this.currentGame = new Game(this.currentUI);
        this.currentAI = new AI();

        this.bindEvents();
        this.currentGame.init();
    },

    bindEvents() {
        // 新游戏按钮
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.startNewGame();
        });

        // 重置按钮
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });

        // 游戏模式切换
        document.querySelectorAll('input[name="gameMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.handleGameModeChange(e.target.value);
            });
        });

        // AI难度选择
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.handleDifficultyChange(e.target.value);
        });

        // 悔棋按钮
        document.getElementById('undoBtn').addEventListener('click', () => {
            this.handleUndo();
        });

        // 提示按钮
        document.getElementById('hintBtn').addEventListener('click', () => {
            this.handleHint();
        });

        // 模态框按钮
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.closeModal();
            this.startNewGame();
        });

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal();
        });

        // 模态框背景点击关闭
        document.querySelector('.modal-overlay').addEventListener('click', () => {
            this.closeModal();
        });
    },

    startNewGame() {
        this.currentGame.reset();
        this.currentGame.start();
    },

    resetGame() {
        if (confirm('确定要重置游戏吗？')) {
            this.currentGame.reset();
        }
    },

    handleGameModeChange(mode) {
        const difficultySelect = document.getElementById('difficulty');
        const whitePlayerType = document.getElementById('whitePlayerType');

        if (mode === 'pve') {
            difficultySelect.disabled = false;
            whitePlayerType.textContent = '电脑';
            this.currentGame.setGameMode('pve');
        } else {
            difficultySelect.disabled = true;
            whitePlayerType.textContent = '玩家';
            this.currentGame.setGameMode('pvp');
        }
    },

    handleDifficultyChange(difficulty) {
        this.currentAI.setDifficulty(difficulty);
    },

    handleUndo() {
        this.currentGame.undo();
    },

    handleHint() {
        if (this.currentGame && this.currentGame.board && this.currentGame.currentPlayer) {
            const hint = this.currentAI.getHint(this.currentGame.board, this.currentGame.currentPlayer);
            if (hint) {
                this.currentUI.showHint(hint.row, hint.col);
            }
        }
    },

    showModal(title, content) {
        const modal = document.getElementById('gameModal');
        const modalTitle = document.getElementById('modalTitle');
        const gameResult = document.getElementById('gameResult');

        modalTitle.textContent = title;
        gameResult.innerHTML = content;
        modal.classList.add('active');
    },

    closeModal() {
        const modal = document.getElementById('gameModal');
        modal.classList.remove('active');
    }
};

// 游戏初始化
document.addEventListener('DOMContentLoaded', () => {
    GameState.init();
});

// 导出全局对象供调试使用
window.GameState = GameState;