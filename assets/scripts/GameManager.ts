import { _decorator, Component, Node, Sprite, UITransform, SpriteFrame } from 'cc';
import { UIManager } from './UIManager';
import { AudioManager } from './AudioManager';
import { CatController } from './CatController';
import { testCatsData } from './CatData';

const { ccclass, property } = _decorator;

interface CatData {
    id: number;
    name: string;
    imagePath: string;
    x: number;
    y: number;
    found: boolean;
}

@ccclass('GameManager')
export class GameManager extends Component {
    @property(Node)
    backgroundNode: Node = null;

    @property(Node)
    catsContainer: Node = null;

    @property(UIManager)
    uiManager: UIManager = null;

    @property(AudioManager)
    audioManager: AudioManager = null;

    private data: CatData[] = [];
    private foundCats: number = 0;
    private totalCats: number = 10;
    private gameStartTime: number = 0;
    private isGameActive: boolean = false;
    private isDebugMode: boolean = false;
    private catControllers: CatController[] = [];
    private gameTimer = null;

    onLoad() {
        // 初始化但不自动开始游戏
        this.resetGameState();
    
        // 如果有UI管理器，更新开始界面
        if (this.uiManager) {
            this.uiManager.updateCounter(0, this.totalCats);
        }
    }
    
    private resetGameState() {
        this.foundCats = 0;
        this.isGameActive = false;
        this.gameStartTime = 0;
        
        // 重置猫咪数据
        this.loadCatsData();
    }

    initGame() {
        console.log('=== 游戏初始化开始 ===');
        this.loadCatsData();
        console.log(`加载了 ${this.data.length} 只猫咪的数据`);
        
        this.createCats();
        console.log(`创建了 ${this.catControllers.length} 只猫咪节点`);
        
        this.updateUI();
        this.gameStartTime = Date.now();
        this.isGameActive = true;
        
        // 启动游戏计时器
        if (this.gameTimer) clearInterval(this.gameTimer);
        this.gameTimer = setInterval(() => this.updateGameTime(), 1000);
    
        // 播放背景音乐并重置音效池
        if (this.audioManager) {
            this.audioManager.playBackgroundMusic();
            this.audioManager.resetSoundPool();
        }

        // 隐藏所有猫咪，等待玩家点击找到
        this.catControllers.forEach(controller => {
            if (controller && controller.node) {
                controller.node.active = true; // 节点激活，但猫咪本身是透明的
                controller.hideCat(); // 隐藏猫咪
                console.log(`激活猫咪节点: ${controller.node.name}，位置: (${controller.node.position.x}, ${controller.node.position.y})`);
            }
        });
        
        console.log('=== 游戏初始化完成，猫咪已隐藏 ===');
    }

    loadCatsData() {
        // 使用测试数据的深拷贝，避免修改原始数据
        this.data = JSON.parse(JSON.stringify(testCatsData));
        this.totalCats = this.data.length;
        
        // 尝试加载保存的位置
        this.loadSavedPositions();
    }

    createCats() {
        // 清除现有的猫咪
        if (this.catsContainer) {
            this.catsContainer.removeAllChildren();
        }
        
        this.catControllers = [];
        const bgNode = this.backgroundNode;
        const bgSize = bgNode.getComponent(UITransform);
        const bgPosition = bgNode.position;
        
        console.log(`背景节点位置: (${bgPosition.x}, ${bgPosition.y})`);
        console.log(`背景节点尺寸: ${bgSize.width} x ${bgSize.height}`);
        
        this.data.forEach(catData => {
            const catNode = new Node(`Cat_${catData.id}`);
            catNode.parent = this.catsContainer;
            
            // 添加Sprite组件
            const sprite = catNode.addComponent(Sprite);
            
            // 添加CatController组件
            const catController = catNode.addComponent(CatController);
            catController.catSprite = sprite;
            catController.init(catData, this);
            
            // 计算猫咪位置：考虑背景图片的实际位置和尺寸
            // 背景图片的左上角在 (bgPosition.x, bgPosition.y)
            // 相对坐标 (0,0) 对应背景图片的左上角
            // 相对坐标 (1,1) 对应背景图片的右下角
            const x = bgPosition.x + (catData.x * bgSize.width);
            const y = bgPosition.y + (catData.y * bgSize.height);
            
            catNode.setPosition(x, y, 0);
            
            console.log(`创建猫咪 ${catData.name} 在位置: (${x}, ${y}) - 相对坐标: (${catData.x}, ${catData.y})`);
            
            this.catControllers.push(catController);
        });
    }

    onCatFound(catId: number, worldPosition?: { x: number, y: number }) {
        console.log(`=== GameManager.onCatFound方法开始 ===`);
        console.log(`尝试找到猫咪ID: ${catId}`);
        console.log(`当前foundCats: ${this.foundCats}，totalCats: ${this.totalCats}`);
        
        const catData = this.data.find(cat => cat.id === catId);
        console.log(`找到的猫咪数据: ${JSON.stringify(catData)}`);
        
        if (catData && !catData.found) {
            catData.found = true;
            this.foundCats++;
            console.log(`成功找到猫咪 ${catData.name}，当前进度: ${this.foundCats}/${this.totalCats}`);
            
            // 显示猫咪名字
            if (worldPosition) {
                this.showCatName(catData.name, worldPosition.x, worldPosition.y);
            }
            
            if (this.audioManager) {
                console.log(`调用audioManager.playMeow()`);
                this.audioManager.playMeow();
            }
            
            console.log(`调用updateUI()`);
            this.updateUI();
            
            if (this.foundCats >= this.totalCats) {
                console.log(`找到所有猫咪，调用gameWin()`);
                this.gameWin();
            }
        } else if (catData && catData.found) {
            console.log(`猫咪 ${catData.name} 已经被找到了`);
        } else {
            console.log(`未找到ID为 ${catId} 的猫咪数据`);
        }
        
        console.log(`=== GameManager.onCatFound方法结束 ===`);
    }

    private showCatName(name: string, x: number, y: number) {
        // 通过UIManager显示猫咪名字
        if (this.uiManager) {
            this.uiManager.showCatName(name, x, y);
        } else {
            console.error('UIManager未设置，无法显示猫咪名字');
        }
    }

    updateUI() {
        if (this.uiManager) {
            this.uiManager.updateCounter(this.foundCats, this.totalCats);
        }
    }

    gameWin() {
        this.isGameActive = false;
        // 停止游戏计时器
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        
        // 停止背景音乐并播放胜利音效
        if (this.audioManager) {
            this.audioManager.stopBackgroundMusic();
            this.audioManager.playWinSound();
        }
        
        if (this.uiManager) {
            this.uiManager.showWinMessage();
        }
        console.log('=== 游戏胜利！找到所有猫咪 ===');
    }

    restartGame() {
        // 停止当前计时器
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        
        // 停止背景音乐
        if (this.audioManager) {
            this.audioManager.stopBackgroundMusic();
        }
        
        this.foundCats = 0;
        this.data.forEach(cat => cat.found = false);
        this.catControllers.forEach(controller => {
            if (controller) {
                controller.reset();
            }
        });
        this.resetGameState();
    }

    getGameTime(): number {
        if (!this.isGameActive) return 0;
        return Math.floor((Date.now() - this.gameStartTime) / 1000);
    }

    private updateGameTime() {
        if (!this.isGameActive) return;
        const elapsedTime = this.getGameTime();
        if (this.uiManager) {
            this.uiManager.updateTime(elapsedTime);
        }
    }

    // 测试方法：手动触发找到猫咪（用于调试）
    public testFindCat(catId: number) {
        console.log(`测试：手动触发找到猫咪ID: ${catId}`);
        this.onCatFound(catId);
    }

    // 测试方法：显示所有猫咪（用于调试）
    public testShowAllCats() {
        console.log('测试：显示所有猫咪');
        this.catControllers.forEach(controller => {
            if (controller) {
                controller.showCat();
            }
        });
    }

    // 测试方法：隐藏所有猫咪（用于调试）
    public testHideAllCats() {
        console.log('测试：隐藏所有猫咪');
        this.catControllers.forEach(controller => {
            if (controller) {
                controller.hideCat();
            }
        });
    }

    // 调试方法：显示所有猫咪的位置信息
    public debugCatPositions() {
        console.log('=== 猫咪位置调试信息 ===');
        this.catControllers.forEach((controller, index) => {
            if (controller && controller.node) {
                const pos = controller.node.position;
                const catData = controller.getCatData();
                console.log(`猫咪 ${index + 1}: ${catData.name} - 位置: (${pos.x}, ${pos.y}) - 相对坐标: (${catData.x}, ${catData.y})`);
            }
        });
    }

    // 进入调试模式
    public enterDebugMode() {
        if (this.isGameActive) {
            console.log('游戏进行中，无法进入调试模式');
            return;
        }

        console.log('=== 进入调试模式 ===');
        this.isDebugMode = true;

        // 如果还没有创建猫咪，先创建
        if (this.catControllers.length === 0) {
            this.loadCatsData();
            this.createCats();
        }

        // 显示所有猫咪并启用拖动
        this.catControllers.forEach(controller => {
            if (controller && controller.node) {
                controller.node.active = true;
                controller.showCat(); // 显示猫咪
                controller.enableDrag(); // 启用拖动
            }
        });

        // 通知UI管理器更新按钮状态
        if (this.uiManager) {
            this.uiManager.onDebugModeChanged(true);
        }
    }

    // 退出调试模式
    public exitDebugMode() {
        console.log('=== 退出调试模式 ===');
        this.isDebugMode = false;

        // 禁用所有猫咪的拖动并隐藏
        this.catControllers.forEach(controller => {
            if (controller && controller.node) {
                controller.disableDrag(); // 禁用拖动
                controller.hideCat(); // 隐藏猫咪
            }
        });

        // 通知UI管理器更新按钮状态
        if (this.uiManager) {
            this.uiManager.onDebugModeChanged(false);
        }
    }

    // 保存猫咪位置
    public saveCatPositions() {
        if (!this.isDebugMode) {
            console.log('只能在调试模式下保存位置');
            return;
        }

        console.log('=== 保存猫咪位置 ===');
        const bgNode = this.backgroundNode;
        const bgSize = bgNode.getComponent(UITransform);
        const bgPosition = bgNode.position;

        // 更新每只猫咪的相对坐标
        this.catControllers.forEach(controller => {
            if (controller && controller.node) {
                const pos = controller.node.position;
                const catData = controller.getCatData();
                
                // 计算相对坐标
                const relativeX = (pos.x - bgPosition.x) / bgSize.width;
                const relativeY = (pos.y - bgPosition.y) / bgSize.height;
                
                // 更新数据
                catData.x = relativeX;
                catData.y = relativeY;
                
                console.log(`保存猫咪 ${catData.name}: 位置(${pos.x}, ${pos.y}) -> 相对坐标(${relativeX.toFixed(4)}, ${relativeY.toFixed(4)})`);
            }
        });

        // 保存到本地存储
        const positionsData = this.data.map(cat => ({
            id: cat.id,
            x: cat.x,
            y: cat.y
        }));

        const saveData = JSON.stringify(positionsData);
        localStorage.setItem('catPositions', saveData);
        
        console.log('猫咪位置已保存到localStorage');
        console.log('保存的数据:', saveData);
    }

    // 加载猫咪位置
    private loadSavedPositions() {
        const savedData = localStorage.getItem('catPositions');
        if (savedData) {
            try {
                const positions = JSON.parse(savedData);
                console.log('=== 加载保存的猫咪位置 ===');
                
                positions.forEach((pos: any) => {
                    const cat = this.data.find(c => c.id === pos.id);
                    if (cat) {
                        cat.x = pos.x;
                        cat.y = pos.y;
                        console.log(`加载猫咪 ${cat.name}: 相对坐标(${cat.x.toFixed(4)}, ${cat.y.toFixed(4)})`);
                    }
                });
                
                console.log('成功加载保存的猫咪位置');
            } catch (e) {
                console.error('加载猫咪位置失败:', e);
            }
        }
    }

    public getDebugMode(): boolean {
        return this.isDebugMode;
    }
}