/**
 * Board - 游戏面板类
 * 管理10x20的游戏网格
 */
class Board {
    constructor(rows = 20, cols = 10) {
        this.rows = rows;
        this.cols = cols;
        this.grid = this.createEmptyGrid();
        this.cellSize = 30; // 每个格子的像素大小
    }

    /**
     * 创建空网格
     */
    createEmptyGrid() {
        return Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    }

    /**
     * 重置游戏面板
     */
    reset() {
        this.grid = this.createEmptyGrid();
    }

    /**
     * 检查指定位置是否有效（在边界内且没有方块）
     */
    isValidPosition(x, y) {
        return (
            x >= 0 &&
            x < this.cols &&
            y >= 0 &&
            y < this.rows &&
            this.grid[y][x] === 0
        );
    }

    /**
     * 检查方块的形状是否可以放置在指定位置
     */
    canPlaceShape(shape, offsetX, offsetY) {
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 0) {
                    const newX = offsetX + x;
                    const newY = offsetY + y;
                    
                    // 检查是否超出边界
                    if (newX < 0 || newX >= this.cols || newY < 0 || newY >= this.rows) {
                        return false;
                    }
                    
                    // 检查是否与已有方块冲突
                    if (this.grid[newY][newX] !== 0) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    /**
     * 将方块固定到面板上
     */
    placeShape(shape, offsetX, offsetY, color) {
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 0) {
                    const newX = offsetX + x;
                    const newY = offsetY + y;
                    if (newY >= 0 && newY < this.rows && newX >= 0 && newX < this.cols) {
                        this.grid[newY][newX] = color;
                    }
                }
            }
        }
    }

    /**
     * 检查并清除完整的行
     * @returns 清除的行数
     */
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.rows - 1; y >= 0; y--) {
            // 检查这一行是否完整
            if (this.grid[y].every(cell => cell !== 0)) {
                // 移除这一行
                this.grid.splice(y, 1);
                // 在顶部添加一个新的空行
                this.grid.unshift(Array(this.cols).fill(0));
                linesCleared++;
                y++; // 重新检查当前行（因为上面的行下移了）
            }
        }
        
        return linesCleared;
    }

    /**
     * 绘制游戏面板
     */
    draw(ctx) {
        // 绘制背景网格
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1;
        
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                // 绘制网格线
                ctx.strokeRect(
                    x * this.cellSize,
                    y * this.cellSize,
                    this.cellSize,
                    this.cellSize
                );
                
                // 如果格子有方块，绘制方块
                if (this.grid[y][x] !== 0) {
                    ctx.fillStyle = this.grid[y][x];
                    ctx.fillRect(
                        x * this.cellSize + 1,
                        y * this.cellSize + 1,
                        this.cellSize - 2,
                        this.cellSize - 2
                    );
                    
                    // 添加高光效果
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(
                        x * this.cellSize + 1,
                        y * this.cellSize + 1,
                        this.cellSize - 2,
                        this.cellSize / 3
                    );
                }
            }
        }
    }

    /**
     * 获取幽灵方块的位置（显示落点）
     */
    getGhostPosition(tetromino) {
        let ghostY = tetromino.y;
        while (this.canPlaceShape(tetromino.shape, tetromino.x, ghostY + 1)) {
            ghostY++;
        }
        return ghostY;
    }
}
