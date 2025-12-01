/*
 * @FilePath: \TestCat\assets\scripts\CatController.ts
 */
import { _decorator, Component, Node, Sprite, EventTouch, tween, resources, SpriteFrame, UITransform, Button, Vec3, UIOpacity, Color, assetManager, Texture2D } from 'cc';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;

interface CatData {
    id: number;
    name: string;
    imagePath: string;
    x: number;
    y: number;
    found: boolean;
}

@ccclass('CatController')
export class CatController extends Component {
    @property(Sprite)
    catSprite: Sprite = null;

    private catData: CatData = null;
    private gameManager: GameManager = null;
    private isFound: boolean = false;
    private uiOpacity: UIOpacity = null;
    private isDraggable: boolean = false;
    private isDragging: boolean = false;

    public init(catData: CatData, gameManager: GameManager) {
        this.catData = catData;
        this.gameManager = gameManager;
        this.isFound = false;
        
        // 确保节点有UITransform组件
        let uiTransform = this.node.getComponent(UITransform);
        if (!uiTransform) {
            uiTransform = this.node.addComponent(UITransform);
        }
        
        // 设置点击区域大小 - 根据猫咪图片大小调整
        uiTransform.setContentSize(80, 80); // 默认80x80的点击区域
        
        // 添加UIOpacity组件
        this.uiOpacity = this.node.getComponent(UIOpacity);
        if (!this.uiOpacity) {
            this.uiOpacity = this.node.addComponent(UIOpacity);
        }
        
        // 确保节点能够响应触摸事件
        this.node.active = true;
        
        // 使用触摸事件来处理点击，确保点击事件被正确触发
        this.node.on(Node.EventType.TOUCH_END, this.onCatClicked, this);
        
        this.loadCatImage();
        // 初始时隐藏猫咪
        this.hideCat();
    }

    private loadCatImage() {
        // 简化图片加载逻辑，直接使用Sprite组件
        if (this.catSprite) {
            console.log(`尝试加载猫咪 ${this.catData.name} 的图片`);
            
            // 调用图片加载方法
            this.tryLoadImage();
        }
    }
    
    private tryLoadImage() {
        // 从resources目录加载猫咪图片
        // imagePath格式为 "cat1", "cat2" 等
        const imagePath = `images/${this.catData.imagePath}`;
        console.log(`开始加载猫咪 ${this.catData.name} 的图片: ${imagePath}`);
        
        resources.load(imagePath + '/spriteFrame', SpriteFrame, (err, spriteFrame) => {
            if (err) {
                console.error(`加载猫咪图片失败: ${imagePath}`, err);
                // 使用白色方块作为占位符
                this.catSprite.color = new Color(255, 255, 255, 255);
                
                // 设置默认点击区域
                const uiTransform = this.node.getComponent(UITransform);
                if (uiTransform) {
                    uiTransform.setContentSize(80, 80);
                    console.log(`使用默认点击区域: 80x80`);
                }
            } else {
                console.log(`成功加载猫咪 ${this.catData.name} 的图片`);
                this.catSprite.spriteFrame = spriteFrame;
                
                // 根据图片实际大小设置点击区域
                const uiTransform = this.node.getComponent(UITransform);
                if (uiTransform && spriteFrame) {
                    const rect = spriteFrame.rect;
                    uiTransform.setContentSize(rect.width, rect.height);
                    console.log(`设置猫咪 ${this.catData.name} 点击区域为: ${rect.width}x${rect.height}`);
                }
            }
        });
    }

    private onCatClicked(event: EventTouch) {
        // 如果在拖动模式下，不触发找到猫咪的逻辑
        if (this.isDraggable || this.isDragging) {
            return;
        }

        console.log(`=== 猫咪点击事件开始 ===`);
        console.log(`猫咪被点击: ${this.catData.name}，ID: ${this.catData.id}`);
        console.log(`当前isFound状态: ${this.isFound}`);
        
        if (this.isFound) {
            console.log(`猫咪已经被找到，跳过处理`);
            return;
        }
        
        console.log(`调用playFoundAnimation方法`);
        this.playFoundAnimation();
        
        if (this.gameManager) {
            console.log(`调用gameManager.onCatFound方法，传递ID: ${this.catData.id}`);
            
            // 获取鼠标点击的UI坐标位置
            const uiLocation = event.getUILocation();
            console.log(`鼠标点击位置: (${uiLocation.x}, ${uiLocation.y})`);
            
            this.gameManager.onCatFound(this.catData.id, { x: uiLocation.x, y: uiLocation.y });
        } else {
            console.error(`gameManager不存在，无法调用onCatFound方法`);
        }
        
        console.log(`=== 猫咪点击事件结束 ===`);
    }

    private onDragStart(event: EventTouch) {
        if (!this.isDraggable) return;
        this.isDragging = true;
        console.log(`开始拖动猫咪: ${this.catData.name}`);
    }

    private onDragMove(event: EventTouch) {
        if (!this.isDraggable || !this.isDragging) return;
        
        // 获取触摸点的世界坐标
        const delta = event.getUIDelta();
        const currentPos = this.node.position;
        this.node.setPosition(currentPos.x + delta.x, currentPos.y + delta.y, 0);
    }

    private onDragEnd(event: EventTouch) {
        if (!this.isDraggable) return;
        this.isDragging = false;
        console.log(`结束拖动猫咪: ${this.catData.name}，位置: (${this.node.position.x}, ${this.node.position.y})`);
    }

    private playFoundAnimation() {
        this.isFound = true;
        // 显示猫咪
        this.showCat();
        
        // 猫咪变颜色效果
        if (this.catSprite) {
            if (!this.catSprite.spriteFrame) {
                // 如果没有加载图片（使用白色方块占位符），从白色变为黄色
                tween(this.catSprite)
                    .to(0.3, { color: new Color(255, 255, 0, 255) })
                    .start();
            } else {
                // 如果已经加载了图片，添加一个闪烁效果来表示找到
                tween(this.catSprite)
                    .to(0.1, { color: new Color(255, 255, 150, 255) }) // 稍微变亮
                    .to(0.1, { color: new Color(255, 255, 255, 255) }) // 恢复原色
                    .start();
            }
        }
        
        // 添加缩放动画
        tween(this.node)
            .to(0.1, { scale: new Vec3(1.2, 1.2, 1) })
            .to(0.1, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    // 隐藏猫咪
    public hideCat() {
        this.uiOpacity.opacity = 0;
    }

    // 显示猫咪
    public showCat() {
        this.uiOpacity.opacity = 255;
    }

    public reset() {
        this.isFound = false;
        // 重置时隐藏
        this.hideCat();
        this.node.setScale(1, 1, 1);
    }

    public getCatData(): CatData {
        return this.catData;
    }

    // 启用拖动
    public enableDrag() {
        this.isDraggable = true;
        // 添加拖动事件监听
        this.node.on(Node.EventType.TOUCH_START, this.onDragStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onDragMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onDragEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onDragEnd, this);
        console.log(`启用猫咪 ${this.catData.name} 的拖动功能`);
    }

    // 禁用拖动
    public disableDrag() {
        this.isDraggable = false;
        this.isDragging = false;
        // 移除拖动事件监听
        this.node.off(Node.EventType.TOUCH_START, this.onDragStart, this);
        this.node.off(Node.EventType.TOUCH_MOVE, this.onDragMove, this);
        this.node.off(Node.EventType.TOUCH_END, this.onDragEnd, this);
        this.node.off(Node.EventType.TOUCH_CANCEL, this.onDragEnd, this);
        console.log(`禁用猫咪 ${this.catData.name} 的拖动功能`);
    }
} 