import { _decorator, Component, Node, Label, Button, UITransform, tween, Vec3 } from 'cc';
import { GameManager } from './GameManager';

const { ccclass, property } = _decorator;

@ccclass('UIManager')
export class UIManager extends Component {
    @property(Label)
    counterLabel: Label = null;

    @property(Node)
    winMessageNode: Node = null;

    @property(Button)
    restartButton: Button = null;

    @property(Button)
    startGameButton: Button = null;

    @property(Label)
    timeLabel: Label = null;

    @property(Button)
    debugModeButton: Button = null;

    @property(Button)
    savePositionsButton: Button = null;

    @property(Label)
    catNameLabel: Label = null; // 显示猫咪名字的Label

    private catNameHideTimer: any = null; // 存储隐藏名字的定时器

    onLoad() {
        if (this.restartButton) {
            this.restartButton.node.on(Button.EventType.CLICK, this.onRestartClicked, this);
        }
        if (this.startGameButton) {
            this.startGameButton.node.on(Button.EventType.CLICK, this.onStartGameClicked, this);
        }
        if (this.debugModeButton) {
            this.debugModeButton.node.on(Button.EventType.CLICK, this.onDebugModeClicked, this);
        }
        if (this.savePositionsButton) {
            this.savePositionsButton.node.on(Button.EventType.CLICK, this.onSavePositionsClicked, this);
            this.savePositionsButton.node.active = false; // 初始隐藏
        }
        if (this.winMessageNode) {
            this.winMessageNode.active = false;
        }
        if (this.catNameLabel) {
            this.catNameLabel.node.active = false; // 初始隐藏
        }
    }

    updateCounter(found: number, total: number) {
        console.log(`=== UIManager.updateCounter方法开始 ===`);
        console.log(`更新计数器，found: ${found}，total: ${total}`);
        
        if (this.counterLabel) {
            console.log(`counterLabel存在，更新文本为: 已找到: ${found}/${total}`);
            this.counterLabel.string = `已找到: ${found}/${total}`;
        } else {
            console.error(`counterLabel不存在，无法更新计数器`);
        }
        
        console.log(`=== UIManager.updateCounter方法结束 ===`);
    }

    showWinMessage() {
        if (this.winMessageNode) {
            this.winMessageNode.active = true;
        }
    }

    hideWinMessage() {
        if (this.winMessageNode) {
            this.winMessageNode.active = false;
        }
    }

    updateTime(seconds: number) {
        if (this.timeLabel) {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            const secondsStr = remainingSeconds < 10 ? '0' + remainingSeconds : remainingSeconds.toString();
            this.timeLabel.string = `时间: ${minutes}:${secondsStr}`;
        }
    }

    onStartGameClicked() {
        const gameManager = this.node.parent.getComponent(GameManager);
        if (gameManager) {
            gameManager.initGame();
            if (this.startGameButton) {
                this.startGameButton.node.active = false;
            }
        }
    }

    onRestartClicked() {
        const gameManager = this.node.parent.getComponent(GameManager);
        if (gameManager) {
            gameManager.restartGame();
        }
        this.hideWinMessage();
        if (this.startGameButton) {
            this.startGameButton.node.active = true;
        }
    }

    onDebugModeClicked() {
        const gameManager = this.node.parent.getComponent(GameManager);
        if (gameManager) {
            if (gameManager.getDebugMode()) {
                gameManager.exitDebugMode();
            } else {
                gameManager.enterDebugMode();
            }
        }
    }

    onSavePositionsClicked() {
        const gameManager = this.node.parent.getComponent(GameManager);
        if (gameManager) {
            gameManager.saveCatPositions();
            alert('猫咪位置已保存！');
        }
    }

    onDebugModeChanged(isDebugMode: boolean) {
        // 更新调试模式按钮文本
        if (this.debugModeButton) {
            const label = this.debugModeButton.node.getComponentInChildren(Label);
            if (label) {
                label.string = isDebugMode ? '退出调试' : '调试模式';
            }
        }

        // 显示/隐藏保存位置按钮
        if (this.savePositionsButton) {
            this.savePositionsButton.node.active = isDebugMode;
        }

        // 调试模式下隐藏开始游戏按钮
        if (this.startGameButton) {
            this.startGameButton.node.active = !isDebugMode;
        }
    }

    // 显示猫咪名字
    showCatName(name: string, screenX: number, screenY: number) {
        console.log(`=== UIManager.showCatName方法开始 ===`);
        console.log(`猫咪名字: ${name}, 屏幕点击位置: (${screenX}, ${screenY})`);
        
        if (!this.catNameLabel) {
            console.error('catNameLabel未设置，无法显示猫咪名字');
            console.error('请在编辑器中将Canvas/UI下的CatNameLabel节点的Label组件关联到UIManager的catNameLabel属性');
            return;
        }
        
        console.log(`catNameLabel存在`);
        
        // 取消之前的定时器
        if (this.catNameHideTimer) {
            this.unschedule(this.catNameHideTimer);
            this.catNameHideTimer = null;
            console.log('取消了之前的隐藏定时器');
        }
        
        // 停止之前的所有tween动画
        tween(this.catNameLabel.node).stop();
        console.log('停止了之前的所有动画');
        
        // 设置文本
        this.catNameLabel.string = name;
        
        // 获取Canvas尺寸
        const canvas = this.node.parent;
        const canvasTransform = canvas.getComponent(UITransform);
        const canvasWidth = canvasTransform.width;
        const canvasHeight = canvasTransform.height;
        
        // 将屏幕坐标转换为UI坐标（Canvas中心为原点）
        // 屏幕坐标：左下角为(0,0)，右上角为(canvasWidth, canvasHeight)
        // UI坐标：中心为(0,0)，左下角为(-canvasWidth/2, -canvasHeight/2)
        const uiX = screenX - canvasWidth / 2;
        const uiY = screenY - canvasHeight / 2;
        
        console.log(`转换后的UI坐标: (${uiX}, ${uiY})`);
        
        // 获取Label尺寸
        const labelTransform = this.catNameLabel.node.getComponent(UITransform);
        const labelWidth = labelTransform.contentSize.width;
        const labelHeight = labelTransform.contentSize.height;
        
        // 计算名字显示位置（在点击位置上方，避免遮挡猫咪）
        let finalX = uiX;
        let finalY = uiY + 80; // 在点击位置上方80像素
        
        // 边界检测和调整
        const margin = 20; // 距离边缘的最小距离
        
        // 左右边界检测
        if (finalX - labelWidth / 2 < -canvasWidth / 2 + margin) {
            // 太靠左，调整到左边界内
            finalX = -canvasWidth / 2 + margin + labelWidth / 2;
        } else if (finalX + labelWidth / 2 > canvasWidth / 2 - margin) {
            // 太靠右，调整到右边界内
            finalX = canvasWidth / 2 - margin - labelWidth / 2;
        }
        
        // 上下边界检测
        if (finalY + labelHeight / 2 > canvasHeight / 2 - margin) {
            // 太靠上，显示在点击位置下方
            finalY = uiY - 80;
            console.log('名字太靠上，改为显示在点击位置下方');
        }
        
        if (finalY - labelHeight / 2 < -canvasHeight / 2 + margin) {
            // 太靠下，调整到下边界内
            finalY = -canvasHeight / 2 + margin + labelHeight / 2;
        }
        
        // 设置位置（相对于UI节点，UI节点在Canvas中心）
        this.catNameLabel.node.setPosition(finalX, finalY, 0);
        console.log(`设置catNameLabel位置: (${finalX}, ${finalY})`);
        console.log(`Canvas尺寸: ${canvasWidth}x${canvasHeight}, Label尺寸: ${labelWidth}x${labelHeight}`);
        
        // 显示并播放淡入动画
        this.catNameLabel.node.active = true;
        this.catNameLabel.node.setScale(0, 0, 1); // 从0开始
        console.log(`catNameLabel已激活显示，开始淡入动画`);
        
        tween(this.catNameLabel.node)
            .to(0.2, { scale: new Vec3(1.2, 1.2, 1) })
            .to(0.1, { scale: new Vec3(1, 1, 1) })
            .start();

        // 创建隐藏函数
        const hideNameLabel = () => {
            if (this.catNameLabel && this.catNameLabel.node.active) {
                console.log('开始淡出动画');
                tween(this.catNameLabel.node)
                    .to(0.3, { scale: new Vec3(0, 0, 1) })
                    .call(() => {
                        if (this.catNameLabel) {
                            this.catNameLabel.node.active = false;
                            this.catNameHideTimer = null; // 清除定时器引用
                            console.log('catNameLabel已隐藏');
                        }
                    })
                    .start();
            }
        };

        // 3秒后淡出并隐藏
        this.catNameHideTimer = hideNameLabel;
        this.scheduleOnce(this.catNameHideTimer, 3);
        console.log('已设置3秒后隐藏的定时器');
        
        console.log(`=== UIManager.showCatName方法结束 ===`);
    }
}