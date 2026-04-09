/**
 * Controls - 控制系统类
 * 处理键盘、触摸和虚拟按键输入
 */
class Controls {
    constructor(game) {
        this.game = game;
        this.keys = new Set();
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchMoveThreshold = 30; // 触摸移动阈值（像素）
        this.lastKeyTime = 0;
        this.keyRepeatDelay = 100; // 按键重复延迟（毫秒）
        
        this.initKeyboardControls();
        this.initTouchControls();
        this.initMobileButtons();
        this.detectMobile();
    }

    /**
     * 检测是否为移动设备
     */
    detectMobile() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
                      || window.innerWidth < 768;
        const mobileControls = document.getElementById('mobileControls');
        if (mobileControls) {
            mobileControls.style.display = isMobile ? 'flex' : 'none';
        }
    }

    /**
     * 初始化键盘控制
     */
    initKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.game.isPlaying || this.game.isPaused) {
                if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
                    this.game.togglePause();
                }
                return;
            }

            // 防止重复触发
            const now = Date.now();
            if (this.keys.has(e.key) && now - this.lastKeyTime < this.keyRepeatDelay) {
                e.preventDefault();
                return;
            }
            
            this.keys.add(e.key);
            this.lastKeyTime = now;
            
            switch (e.key) {
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.game.moveLeft();
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    this.game.moveRight();
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.game.moveDown();
                    e.preventDefault();
                    break;
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.game.rotate();
                    e.preventDefault();
                    break;
                case ' ':
                    this.game.hardDrop();
                    e.preventDefault();
                    break;
                case 'p':
                case 'P':
                case 'Escape':
                    this.game.togglePause();
                    e.preventDefault();
                    break;
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys.delete(e.key);
        });
    }

    /**
     * 初始化触摸控制（手势）
     */
    initTouchControls() {
        const canvas = document.getElementById('gameCanvas');
        
        canvas.addEventListener('touchstart', (e) => {
            if (!this.game.isPlaying || this.game.isPaused) return;
            
            e.preventDefault();
            const touch = e.touches[0];
            this.touchStartX = touch.clientX;
            this.touchStartY = touch.clientY;
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            if (!this.game.isPlaying || this.game.isPaused) return;
            
            e.preventDefault();
            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - this.touchStartX;
            const deltaY = touch.clientY - this.touchStartY;
            
            // 判断滑动方向
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // 水平滑动
                if (Math.abs(deltaX) > this.touchMoveThreshold) {
                    if (deltaX > 0) {
                        this.game.moveRight();
                    } else {
                        this.game.moveLeft();
                    }
                }
            } else {
                // 垂直滑动
                if (Math.abs(deltaY) > this.touchMoveThreshold) {
                    if (deltaY > 0) {
                        this.game.moveDown();
                    } else {
                        this.game.rotate();
                    }
                } else {
                    // 短点击 - 旋转
                    this.game.rotate();
                }
            }
        }, { passive: false });
    }

    /**
     * 初始化移动端虚拟按键
     */
    initMobileButtons() {
        const buttons = {
            'btnLeft': () => this.game.moveLeft(),
            'btnRight': () => this.game.moveRight(),
            'btnDown': () => this.game.moveDown(),
            'btnRotate': () => this.game.rotate(),
            'btnDrop': () => this.game.hardDrop()
        };

        Object.entries(buttons).forEach(([id, action]) => {
            const btn = document.getElementById(id);
            if (btn) {
                // 触摸事件
                btn.addEventListener('touchstart', (e) => {
                    if (!this.game.isPlaying || this.game.isPaused) return;
                    e.preventDefault();
                    btn.classList.add('active');
                    action();
                }, { passive: false });

                btn.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    btn.classList.remove('active');
                }, { passive: false });

                // 鼠标事件（用于调试）
                btn.addEventListener('mousedown', (e) => {
                    if (!this.game.isPlaying || this.game.isPaused) return;
                    e.preventDefault();
                    btn.classList.add('active');
                    action();
                });

                btn.addEventListener('mouseup', (e) => {
                    e.preventDefault();
                    btn.classList.remove('active');
                });

                btn.addEventListener('mouseleave', (e) => {
                    btn.classList.remove('active');
                });
            }
        });
    }

    /**
     * 窗口大小改变时重新检测移动设备
     */
    handleResize() {
        this.detectMobile();
    }
}

// 监听窗口大小改变
window.addEventListener('resize', () => {
    if (window.game && window.game.controls) {
        window.game.controls.handleResize();
    }
});
