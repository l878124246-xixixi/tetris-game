/**
 * Game - 游戏主逻辑类
 * 管理游戏循环、碰撞检测、消行逻辑等
 */
class Game {
    constructor() {
        // Canvas设置
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        // 游戏状态
        this.board = new Board(20, 10);
        this.currentTetromino = null;
        this.nextTetromino = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.gameOver = false;
        
        // 游戏数据
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000; // 初始下落间隔（毫秒）
        this.lastDropTime = 0;
        
        // 控制系统
        this.controls = new Controls(this);
        
        // 初始化UI
        this.initUI();
        
        // 设置全局引用（用于调试）
        window.game = this;
    }

    /**
     * 初始化UI元素
     */
    initUI() {
        // 开始按钮
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });
        
        // 重新开始按钮
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restart();
        });
        
        // 暂停按钮
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
    }

    /**
     * 开始游戏
     */
    start() {
        if (this.isPlaying) return;
        
        this.reset();
        this.isPlaying = true;
        this.isPaused = false;
        this.gameOver = false;
        
        // 生成第一个和下一个方块
        this.currentTetromino = new Tetromino();
        this.nextTetromino = new Tetromino();
        
        // 隐藏开始按钮
        document.getElementById('startBtn').style.display = 'none';
        
        // 隐藏游戏结束界面
        document.getElementById('gameOver').classList.add('hidden');
        
        // 开始游戏循环
        this.lastDropTime = Date.now();
        this.gameLoop();
    }

    /**
     * 重置游戏
     */
    reset() {
        this.board.reset();
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        this.updateUI();
    }

    /**
     * 重新开始游戏
     */
    restart() {
        this.start();
    }

    /**
     * 切换暂停状态
     */
    togglePause() {
        if (!this.isPlaying || this.gameOver) return;
        
        this.isPaused = !this.isPaused;
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.textContent = this.isPaused ? '继续' : '暂停';
        
        if (!this.isPaused) {
            this.lastDropTime = Date.now();
            this.gameLoop();
        }
    }

    /**
     * 游戏循环
     */
    gameLoop() {
        if (!this.isPlaying || this.isPaused) return;
        
        const now = Date.now();
        const deltaTime = now - this.lastDropTime;
        
        // 自动下落
        if (deltaTime > this.dropInterval) {
            this.moveDown();
            this.lastDropTime = now;
        }
        
        // 渲染
        this.render();
        
        // 继续循环
        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * 渲染游戏画面
     */
    render() {
        // 清空主画布
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制游戏面板
        this.board.draw(this.ctx);
        
        // 绘制幽灵方块（显示落点）
        if (this.currentTetromino) {
            const ghostY = this.board.getGhostPosition(this.currentTetromino);
            if (ghostY !== this.currentTetromino.y) {
                this.currentTetromino.drawGhost(this.ctx, this.board.cellSize, ghostY);
            }
        }
        
        // 绘制当前方块
        if (this.currentTetromino) {
            this.currentTetromino.draw(this.ctx, this.board.cellSize);
        }
        
        // 清空预览画布
        this.nextCtx.fillStyle = '#000000';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        // 绘制下一个方块
        if (this.nextTetromino) {
            this.nextTetromino.drawPreview(
                this.nextCtx,
                this.nextCanvas.width,
                this.nextCanvas.height,
                25
            );
        }
    }

    /**
     * 向左移动
     */
    moveLeft() {
        if (!this.currentTetromino) return;
        
        this.currentTetromino.moveLeft();
        if (!this.board.canPlaceShape(this.currentTetromino.shape, this.currentTetromino.x, this.currentTetromino.y)) {
            this.currentTetromino.undoMoveLeft();
        }
    }

    /**
     * 向右移动
     */
    moveRight() {
        if (!this.currentTetromino) return;
        
        this.currentTetromino.moveRight();
        if (!this.board.canPlaceShape(this.currentTetromino.shape, this.currentTetromino.x, this.currentTetromino.y)) {
            this.currentTetromino.undoMoveRight();
        }
    }

    /**
     * 向下移动
     */
    moveDown() {
        if (!this.currentTetromino) return;
        
        this.currentTetromino.moveDown();
        if (!this.board.canPlaceShape(this.currentTetromino.shape, this.currentTetromino.x, this.currentTetromino.y)) {
            this.currentTetromino.undoMoveDown();
            this.lockTetromino();
        }
    }

    /**
     * 旋转方块
     */
    rotate() {
        if (!this.currentTetromino) return;
        
        const originalShape = this.currentTetromino.shape;
        const rotatedShape = this.currentTetromino.rotate();
        
        // 尝试旋转
        this.currentTetromino.applyRotation(rotatedShape);
        
        // 如果旋转后位置无效，尝试Wall Kick
        if (!this.board.canPlaceShape(this.currentTetromino.shape, this.currentTetromino.x, this.currentTetromino.y)) {
            // 尝试向左、向右各移动1格
            const kicks = [
                { x: 1, y: 0 },
                { x: -1, y: 0 },
                { x: 2, y: 0 },
                { x: -2, y: 0 },
                { x: 0, y: -1 }
            ];
            
            let success = false;
            for (const kick of kicks) {
                if (this.board.canPlaceShape(
                    this.currentTetromino.shape,
                    this.currentTetromino.x + kick.x,
                    this.currentTetromino.y + kick.y
                )) {
                    this.currentTetromino.x += kick.x;
                    this.currentTetromino.y += kick.y;
                    success = true;
                    break;
                }
            }
            
            // 如果Wall Kick也失败，恢复原始形状
            if (!success) {
                this.currentTetromino.shape = originalShape;
            }
        }
    }

    /**
     * 硬降落（直接落到底部）
     */
    hardDrop() {
        if (!this.currentTetromino) return;
        
        let dropDistance = 0;
        while (this.board.canPlaceShape(
            this.currentTetromino.shape,
            this.currentTetromino.x,
            this.currentTetromino.y + 1
        )) {
            this.currentTetromino.moveDown();
            dropDistance++;
        }
        
        // 硬降落额外得分
        this.score += dropDistance * 2;
        this.updateUI();
        
        this.lockTetromino();
    }

    /**
     * 锁定方块到面板
     */
    lockTetromino() {
        // 将方块固定到面板
        this.board.placeShape(
            this.currentTetromino.shape,
            this.currentTetromino.x,
            this.currentTetromino.y,
            this.currentTetromino.color
        );
        
        // 检查并清除完整的行
        const linesCleared = this.board.clearLines();
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.addScore(linesCleared);
            this.updateLevel();
        }
        
        // 生成新方块
        this.currentTetromino = this.nextTetromino;
        this.nextTetromino = new Tetromino();
        
        // 检查游戏是否结束
        if (!this.board.canPlaceShape(
            this.currentTetromino.shape,
            this.currentTetromino.x,
            this.currentTetromino.y
        )) {
            this.endGame();
        }
    }

    /**
     * 添加得分
     */
    addScore(linesCleared) {
        const scores = {
            1: 100,
            2: 300,
            3: 500,
            4: 800
        };
        
        this.score += (scores[linesCleared] || 0) * this.level;
        this.updateUI();
    }

    /**
     * 更新等级
     */
    updateLevel() {
        const newLevel = Math.floor(this.lines / 10) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            // 每升一级，速度提高10%
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
        }
    }

    /**
     * 更新UI显示
     */
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }

    /**
     * 游戏结束
     */
    endGame() {
        this.isPlaying = false;
        this.gameOver = true;
        
        // 显示游戏结束界面
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
        
        // 保存最高分
        const highScore = localStorage.getItem('tetris-highscore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tetris-highscore', this.score);
        }
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
