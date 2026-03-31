// 五子棋AI算法
export class AI {
    constructor() {
        this.difficulty = 'medium'; // 'easy', 'medium', 'hard'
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
        // 根据难度选择不同的策略
        if (this.difficulty === 'easy') {
            return this.getSimpleMove(board, player);
        }

        const startTime = Date.now();

        // 首先检查是否能直接获胜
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

        // 检查是否需要防守（对手即将获胜）
        const opponent = player === 1 ? 2 : 1;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = opponent;
                    if (this.checkWin(board, row, col, opponent)) {
                        board[row][col] = 0;
                        return { row, col }; // 防守
                    }
                    board[row][col] = 0;
                }
            }
        }

        // 使用简化的评估函数寻找最佳移动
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

        const endTime = Date.now();
        console.log(`AI思考时间: ${endTime - startTime}ms, 难度: ${this.difficulty}`);

        return bestMove || this.getRandomMove(board);
    }

    getHint(board, player) {
        // 获取提示（与AI算法相同，但只返回位置）
        const result = this.minimax(board, 3, player, true);
        return result.move;
    }

    minimax(board, depth, player, isMaximizing) {
        // 检查是否达到终止条件
        if (depth === 0) {
            return {
                score: this.evaluateBoard(board, player),
                move: null
            };
        }

        // 获取所有可能的移动
        const moves = this.getPossibleMoves(board);

        if (moves.length === 0) {
            return {
                score: this.evaluateBoard(board, player),
                move: null
            };
        }

        let bestMove = null;
        let bestScore = isMaximizing ? -Infinity : Infinity;

        // 对每个可能的移动进行评估
        for (const move of moves) {
            // 模拟移动
            board[move.row][move.col] = isMaximizing ? player : (player === 1 ? 2 : 1);

            // 递归评估
            const result = this.minimax(board, depth - 1, player, !isMaximizing);

            // 撤销移动
            board[move.row][move.col] = 0;

            // 更新最佳移动
            if (isMaximizing) {
                if (result.score > bestScore) {
                    bestScore = result.score;
                    bestMove = move;
                }
            } else {
                if (result.score < bestScore) {
                    bestScore = result.score;
                    bestMove = move;
                }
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

        // 找到所有已有棋子的位置
        const existingStones = [];
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] !== 0) {
                    existingStones.push({ row, col });
                }
            }
        }

        // 如果没有棋子，返回中心位置
        if (existingStones.length === 0) {
            return [{ row: 7, col: 7 }];
        }

        // 在已有棋子周围寻找空位
        for (const stone of existingStones) {
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const row = stone.row + dr;
                    const col = stone.col + dc;

                    if (this.isValidPosition(row, col) &&
                        board[row][col] === 0 &&
                        !visited[row][col]) {
                        moves.push({ row, col });
                        visited[row][col] = true;
                    }
                }
            }
        }

        // 按优先级排序移动
        moves.sort((a, b) => {
            const scoreA = this.evaluatePosition(board, a.row, a.col, 2);
            const scoreB = this.evaluatePosition(board, b.row, b.col, 2);
            return scoreB - scoreA;
        });

        // 限制移动数量以提高性能
        return moves.slice(0, Math.min(moves.length, 20));
    }

    evaluateBoard(board, player) {
        let score = 0;

        // 评估所有位置
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] !== 0) {
                    const stonePlayer = board[row][col];
                    const positionScore = this.evaluatePosition(board, row, col, stonePlayer);

                    if (stonePlayer === player) {
                        score += positionScore;
                    } else {
                        score -= positionScore;
                    }
                }
            }
        }

        return score;
    }

    evaluatePosition(board, row, col, player) {
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];

        let totalScore = 0;

        for (const [dx, dy] of directions) {
            const lineScore = this.evaluateLine(board, row, col, dx, dy, player);
            totalScore += lineScore;
        }

        return totalScore;
    }

    evaluateLine(board, row, col, dx, dy, player) {
        const line = this.getLine(board, row, col, dx, dy, player);
        return this.scoreLine(line);
    }

    getLine(board, row, col, dx, dy, player) {
        const line = [];

        // 获取一条线上的棋子状态（包括空位）
        for (let i = -4; i <= 4; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;

            if (this.isValidPosition(newRow, newCol)) {
                const cell = board[newRow][newCol];
                if (cell === 0) {
                    line.push(0); // 空位
                } else if (cell === player) {
                    line.push(1); // 当前玩家
                } else {
                    line.push(-1); // 对手
                }
            } else {
                line.push(-2); // 边界
            }
        }

        return line;
    }

    scoreLine(line) {
        let score = 0;
        const lineStr = line.join('');

        // 定义各种棋型的分数
        const patterns = {
            '11111': 100000,  // 五连
            '011110': 10000,  // 活四
            '11110': 1000,    // 冲四
            '01110': 1000,    // 活三
            '11100': 100,     // 眠三
            '0110': 100,      // 活二
            '1100': 10,       // 眠二
            '010': 10,        // 活一
        };

        // 检查各种棋型
        for (const [pattern, points] of Object.entries(patterns)) {
            if (lineStr.includes(pattern)) {
                score += points;
            }
        }

        // 检查对手棋型（防守）
        const opponentPatterns = {
            '-1-1-1-1-1': 50000,  // 对手五连（必须防守）
            '0-1-1-1-10': 5000,   // 对手活四（必须防守）
            '-1-1-1-10': 500,     // 对手冲四（需要防守）
            '0-1-1-10': 500,      // 对手活三（需要防守）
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
        return row >= 0 && row < this.boardSize &&
               col >= 0 && col < this.boardSize;
    }

    // 简化的AI版本（用于简单难度）
    getSimpleMove(board, player) {
        // 首先检查是否能直接获胜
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

        // 检查是否需要防守
        const opponent = player === 1 ? 2 : 1;
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (board[row][col] === 0) {
                    board[row][col] = opponent;
                    if (this.checkWin(board, row, col, opponent)) {
                        board[row][col] = 0;
                        return { row, col }; // 防守
                    }
                    board[row][col] = 0;
                }
            }
        }

        // 寻找好的位置
        const moves = this.getPossibleMoves(board);
        if (moves.length > 0) {
            return moves[0]; // 返回评分最高的位置
        }

        return this.getRandomMove(board);
    }

    checkWin(board, row, col, player) {
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];

        for (const [dx, dy] of directions) {
            let count = 1;

            // 向一个方向检查
            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (this.isValidPosition(newRow, newCol) &&
                    board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }

            // 向相反方向检查
            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (this.isValidPosition(newRow, newCol) &&
                    board[newRow][newCol] === player) {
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