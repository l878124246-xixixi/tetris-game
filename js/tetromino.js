/**
 * Tetromino - 俄罗斯方块类
 * 定义7种经典方块及其旋转逻辑
 */

// 方块形状定义（使用SRS - Super Rotation System）
const TETROMINOS = {
    'I': {
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        color: '#00F0F0' // 青色
    },
    'O': {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: '#F0F000' // 黄色
    },
    'T': {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#A000F0' // 紫色
    },
    'S': {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: '#00F000' // 绿色
    },
    'Z': {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: '#F00000' // 红色
    },
    'J': {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#0000F0' // 蓝色
    },
    'L': {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: '#F0A000' // 橙色
    }
};

class Tetromino {
    constructor(type) {
        this.type = type || this.getRandomType();
        this.shape = JSON.parse(JSON.stringify(TETROMINOS[this.type].shape)); // 深拷贝
        this.color = TETROMINOS[this.type].color;
        this.x = 3; // 初始X位置（居中）
        this.y = 0; // 初始Y位置（顶部）
    }

    /**
     * 随机生成方块类型
     */
    getRandomType() {
        const types = Object.keys(TETROMINOS);
        return types[Math.floor(Math.random() * types.length)];
    }

    /**
     * 旋转方块（顺时针90度）
     */
    rotate() {
        const newShape = this.getRotatedShape();
        return newShape;
    }

    /**
     * 获取旋转后的形状（不改变当前形状）
     */
    getRotatedShape() {
        // O型方块不需要旋转
        if (this.type === 'O') {
            return this.shape;
        }

        const N = this.shape.length;
        const rotated = Array.from({ length: N }, () => Array(N).fill(0));
        
        // 顺时针旋转90度的算法：新矩阵[i][j] = 原矩阵[N-1-j][i]
        for (let i = 0; i < N; i++) {
            for (let j = 0; j < N; j++) {
                rotated[i][j] = this.shape[N - 1 - j][i];
            }
        }
        
        return rotated;
    }

    /**
     * 应用旋转
     */
    applyRotation(newShape) {
        this.shape = newShape;
    }

    /**
     * 向左移动
     */
    moveLeft() {
        this.x--;
    }

    /**
     * 向右移动
     */
    moveRight() {
        this.x++;
    }

    /**
     * 向下移动
     */
    moveDown() {
        this.y++;
    }

    /**
     * 撤销左移
     */
    undoMoveLeft() {
        this.x++;
    }

    /**
     * 撤销右移
     */
    undoMoveRight() {
        this.x--;
    }

    /**
     * 撤销下移
     */
    undoMoveDown() {
        this.y--;
    }

    /**
     * 绘制方块
     */
    draw(ctx, cellSize, offsetX = 0, offsetY = 0) {
        ctx.fillStyle = this.color;
        
        for (let y = 0; y < this.shape.length; y++) {
            for (let x = 0; x < this.shape[y].length; x++) {
                if (this.shape[y][x] !== 0) {
                    const drawX = (this.x + x + offsetX) * cellSize;
                    const drawY = (this.y + y + offsetY) * cellSize;
                    
                    // 绘制方块
                    ctx.fillRect(
                        drawX + 1,
                        drawY + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                    
                    // 添加高光效果
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(
                        drawX + 1,
                        drawY + 1,
                        cellSize - 2,
                        cellSize / 3
                    );
                    
                    // 恢复颜色
                    ctx.fillStyle = this.color;
                }
            }
        }
    }

    /**
     * 绘制幽灵方块（显示落点）
     */
    drawGhost(ctx, cellSize, ghostY) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        
        for (let y = 0; y < this.shape.length; y++) {
            for (let x = 0; x < this.shape[y].length; x++) {
                if (this.shape[y][x] !== 0) {
                    const drawX = (this.x + x) * cellSize;
                    const drawY = (ghostY + y) * cellSize;
                    
                    ctx.fillRect(
                        drawX + 1,
                        drawY + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                    ctx.strokeRect(
                        drawX + 2,
                        drawY + 2,
                        cellSize - 4,
                        cellSize - 4
                    );
                }
            }
        }
    }

    /**
     * 在预览区域绘制方块（居中）
     */
    drawPreview(ctx, canvasWidth, canvasHeight, cellSize) {
        const shapeWidth = this.shape[0].length * cellSize;
        const shapeHeight = this.shape.length * cellSize;
        const offsetX = (canvasWidth - shapeWidth) / 2;
        const offsetY = (canvasHeight - shapeHeight) / 2;
        
        ctx.fillStyle = this.color;
        
        for (let y = 0; y < this.shape.length; y++) {
            for (let x = 0; x < this.shape[y].length; x++) {
                if (this.shape[y][x] !== 0) {
                    const drawX = offsetX + x * cellSize;
                    const drawY = offsetY + y * cellSize;
                    
                    // 绘制方块
                    ctx.fillRect(
                        drawX + 1,
                        drawY + 1,
                        cellSize - 2,
                        cellSize - 2
                    );
                    
                    // 添加高光效果
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(
                        drawX + 1,
                        drawY + 1,
                        cellSize - 2,
                        cellSize / 3
                    );
                    
                    // 恢复颜色
                    ctx.fillStyle = this.color;
                }
            }
        }
    }

    /**
     * 复制当前方块
     */
    clone() {
        const clone = new Tetromino(this.type);
        clone.x = this.x;
        clone.y = this.y;
        clone.shape = JSON.parse(JSON.stringify(this.shape));
        return clone;
    }
}
