# 找猫猫游戏 - 完整功能说明文档

## 📋 项目概述

这是一个基于Cocos Creator 3.8.7开发的2D寻找隐藏猫咪游戏。玩家需要在背景图片中找到隐藏的10只猫咪，点击找到的猫咪会显示出来，找到所有猫咪后游戏胜利。

### 版本信息
- **Cocos Creator版本**：3.8.7
- **开发语言**：TypeScript
- **项目类型**：2D休闲游戏

## 🎮 游戏功能

### 核心玩法
1. **开始游戏**：点击"开始游戏"按钮开始
2. **寻找猫咪**：在背景图中寻找隐藏的10只猫咪
3. **点击交互**：点击找到的猫咪位置
4. **显示反馈**：
   - 猫咪图片从透明变为可见
   - 显示猫咪名字（带淡入淡出动画）
   - 播放随机猫叫音效
   - 更新计数器
5. **游戏胜利**：找到所有10只猫咪后显示胜利界面

### 调试模式
1. **进入调试**：点击"调试模式"按钮
2. **拖动调整**：所有猫咪可见，可拖动调整位置
3. **保存位置**：点击"保存位置"保存到localStorage
4. **退出调试**：点击"退出调试"返回游戏

## 🎵 音频系统

### 背景音乐
- **文件**：`assets/resources/sounds/catmusic.MP3`
- **播放时机**：游戏开始时
- **停止时机**：游戏结束或重新开始
- **音量**：0.5
- **循环**：是

### 猫叫音效（随机不重复）
- **文件目录**：`assets/resources/sounds/100catsounds/`
- **文件数量**：100个（1.ogg ~ 100.ogg）
- **播放时机**：每次找到猫咪时
- **特点**：
  - 从100个音效中随机选择
  - 一局游戏内不重复（使用Set记录）
  - 10只猫都找到后自动重置音效池
- **音量**：0.8

### 胜利音效
- **文件**：`assets/resources/sounds/catwin.mp3`
- **播放时机**：找到所有猫咪时
- **特点**：播放前自动停止背景音乐

## 🎨 视觉效果

### 猫咪显示效果
1. **初始状态**：完全透明（opacity = 0）
2. **找到后**：
   - 透明度变为255（完全可见）
   - 如果有图片：显示闪烁效果（稍微变亮后恢复）
   - 如果无图片：从白色渐变到黄色
   - 缩放动画：1 → 1.2 → 1

### 猫咪名字显示
1. **位置**：鼠标点击位置上方80像素
2. **智能定位**：
   - 自动边界检测，确保不超出屏幕
   - 如果上方空间不足，自动显示在下方
   - 左右边界也会自动调整
3. **动画效果**：
   - 淡入：0.3秒（0 → 1.2 → 1）
   - 停留：3秒
   - 淡出：0.3秒（1 → 0）
   - 总时长：3.6秒
4. **稳定性**：
   - 连续点击时自动取消之前的定时器
   - 停止之前的动画
   - 确保每次显示都是完整的3.6秒

## 📁 项目结构

```
TestCat/
├── assets/
│   ├── resources/              # 动态加载资源
│   │   ├── images/            # 猫咪图片
│   │   │   ├── background.jpg
│   │   │   └── cat1.png ~ cat10.png
│   │   └── sounds/            # 音频文件
│   │       ├── catmusic.MP3
│   │       ├── catwin.mp3
│   │       └── 100catsounds/  # 100个猫叫音效
│   │           └── 1.ogg ~ 100.ogg
│   ├── scripts/               # 脚本文件
│   │   ├── GameManager.ts     # 游戏管理器
│   │   ├── CatController.ts   # 猫咪控制器
│   │   ├── UIManager.ts       # UI管理器
│   │   ├── AudioManager.ts    # 音频管理器
│   │   └── CatData.ts         # 猫咪数据
│   ├── sounds/                # 其他音频
│   └── GameScene.scene        # 主场景
└── README.md
```

## 🔧 核心脚本说明

### GameManager.ts
**职责**：游戏逻辑、猫咪管理、状态管理

**主要功能**：
- 游戏初始化和状态管理
- 创建和管理猫咪节点
- 处理猫咪被找到的逻辑
- 调试模式管理
- 保存/加载猫咪位置

**关键方法**：
- `initGame()` - 初始化游戏
- `onCatFound()` - 处理猫咪被找到
- `enterDebugMode()` - 进入调试模式
- `saveCatPositions()` - 保存猫咪位置

### CatController.ts
**职责**：单个猫咪的行为控制

**主要功能**：
- 加载猫咪图片
- 处理点击事件
- 播放找到动画
- 拖动功能（调试模式）

**关键方法**：
- `init()` - 初始化猫咪
- `onCatClicked()` - 处理点击
- `playFoundAnimation()` - 播放动画
- `enableDrag()` / `disableDrag()` - 拖动控制

### UIManager.ts
**职责**：所有UI显示、UI交互、UI动画

**主要功能**：
- 更新计数器
- 显示猫咪名字（带动画）
- 显示胜利消息
- 管理按钮状态

**关键方法**：
- `updateCounter()` - 更新计数
- `showCatName()` - 显示名字（智能定位+动画）
- `onDebugModeChanged()` - 调试模式切换

### AudioManager.ts
**职责**：音频播放管理

**主要功能**：
- 播放背景音乐
- 播放随机猫叫音效（不重复）
- 播放胜利音效
- 音效池管理

**关键方法**：
- `playBackgroundMusic()` - 播放BGM
- `playMeow()` - 播放随机猫叫
- `playWinSound()` - 播放胜利音效
- `resetSoundPool()` - 重置音效池

### CatData.ts
**职责**：猫咪数据定义

**数据结构**：
```typescript
interface CatData {
    id: number;        // 猫咪ID
    name: string;      // 猫咪名称
    imagePath: string; // 图片路径
    x: number;         // X坐标（相对坐标0-1）
    y: number;         // Y坐标（相对坐标0-1）
    found: boolean;    // 是否已找到
}
```

## 🎯 场景节点结构

```
Canvas
├── GameManager (GameManager组件)
├── MainCamera
├── BackGround (背景图)
├── CatsContainer (猫咪容器)
├── UI (UIManager组件)
│   ├── Counter (计数器Label)
│   ├── TimeLabel (时间Label)
│   ├── WinMessage (胜利消息)
│   │   ├── Label
│   │   └── RestartButton
│   ├── DebugButton (调试模式按钮)
│   ├── SaveButton (保存位置按钮)
│   ├── StartButton (开始游戏按钮)
│   └── CatNameLabel (猫咪名字Label)
└── AudioManager (AudioManager组件)
```

## ⚙️ 编辑器配置

### GameManager配置
- `backgroundNode` → Canvas/BackGround
- `catsContainer` → Canvas/CatsContainer
- `uiManager` → Canvas/UI (UIManager组件)
- `audioManager` → Canvas/AudioManager (AudioManager组件)

### UIManager配置
- `counterLabel` → Canvas/UI/Counter (Label组件)
- `winMessageNode` → Canvas/UI/WinMessage
- `restartButton` → Canvas/UI/WinMessage/RestartButton (Button组件)
- `startGameButton` → Canvas/UI/StartButton (Button组件)
- `timeLabel` → Canvas/UI/TimeLabel (Label组件)
- `debugModeButton` → Canvas/UI/DebugButton (Button组件)
- `savePositionsButton` → Canvas/UI/SaveButton (Button组件)
- `catNameLabel` → Canvas/UI/CatNameLabel (Label组件)

### AudioManager配置
- `audioSource` → AudioSource组件（用于音效）
- `backgroundMusic` → catmusic.MP3 (AudioClip)
- `winSound` → catwin.mp3 (AudioClip)

## 🔄 游戏流程

### 正常游戏流程
```
1. 启动游戏
   ↓
2. 点击"开始游戏"
   ↓
3. 播放背景音乐
   ↓
4. 隐藏所有猫咪
   ↓
5. 玩家寻找并点击猫咪
   ↓
6. 显示猫咪 + 名字 + 音效
   ↓
7. 更新计数器
   ↓
8. 重复5-7直到找到所有猫咪
   ↓
9. 停止背景音乐
   ↓
10. 播放胜利音效
   ↓
11. 显示胜利界面
```

### 调试模式流程
```
1. 启动游戏
   ↓
2. 点击"调试模式"
   ↓
3. 显示所有猫咪
   ↓
4. 启用拖动功能
   ↓
5. 拖动猫咪到正确位置
   ↓
6. 点击"保存位置"
   ↓
7. 保存到localStorage
   ↓
8. 点击"退出调试"
   ↓
9. 隐藏所有猫咪
   ↓
10. 可以开始游戏
```

## 💾 数据存储

### localStorage存储
- **键名**：`catPositions`
- **格式**：JSON数组
- **内容**：每只猫咪的id、x、y坐标
- **示例**：
```json
[
  {"id":1,"x":0.2,"y":0.3},
  {"id":2,"x":0.5,"y":0.6},
  ...
]
```

### 坐标系统
- **相对坐标**：0-1范围
- **x**：0=左边缘，1=右边缘
- **y**：0=下边缘，1=上边缘
- **优势**：不同分辨率下位置保持一致

## 🎨 UI样式建议

### CatNameLabel样式
- **字体大小**：32-40
- **颜色**：黄色(255,255,0)或白色(255,255,255)
- **描边**：启用，黑色(0,0,0)，宽度2-3
- **锚点**：(0.5, 0.5)
- **初始状态**：active = false

### Counter样式
- **字体大小**：32
- **颜色**：深蓝色(0,9,109)
- **加粗**：是
- **位置**：右上角

## 🐛 已解决的问题

### 1. 音效路径问题
- **问题**：音效文件不在resources目录
- **解决**：移动到`assets/resources/sounds/100catsounds/`

### 2. 坐标系统混淆
- **问题**：屏幕坐标和UI坐标混用
- **解决**：添加坐标转换逻辑

### 3. 名字显示位置不对
- **问题**：名字显示在错误的位置
- **解决**：使用鼠标点击位置+智能边界检测

### 4. 名字显示时间不稳定
- **问题**：连续点击导致名字提前消失
- **解决**：取消之前的定时器和动画

### 5. 淡入淡出不生效
- **问题**：缺少导入和初始scale设置
- **解决**：添加tween和Vec3导入，设置初始scale

### 6. 计数器不更新
- **问题**：counterLabel未关联
- **解决**：在编辑器中正确关联

## 🔍 调试技巧

### 控制台命令
```javascript
// 获取GameManager实例
const canvas = cc.find('Canvas');
const gameManager = canvas.getComponent('GameManager');

// 显示所有猫咪位置
gameManager.debugCatPositions();

// 显示所有猫咪（测试）
gameManager.testShowAllCats();

// 隐藏所有猫咪
gameManager.testHideAllCats();

// 手动触发找到猫咪
gameManager.testFindCat(1);
```

### 查看保存的位置
```javascript
console.log(localStorage.getItem('catPositions'));
```

### 清除保存的位置
```javascript
localStorage.removeItem('catPositions');
```

## 📊 性能优化

### 音效加载
- 使用`resources.load`动态加载
- 每次只加载需要的音效
- 不缓存，播放完自动释放

### 图片加载
- 猫咪图片在初始化时加载
- 使用SpriteFrame缓存
- 根据图片大小自动调整点击区域

### 动画优化
- 使用tween系统
- 连续点击时停止之前的动画
- 避免多个动画同时运行

## 🎯 可调整参数

### 名字显示时间
```typescript
// UIManager.ts
this.scheduleOnce(this.catNameHideTimer, 3); // 改为2、4、5等
```

### 名字位置偏移
```typescript
// UIManager.ts
let finalY = uiY + 80; // 改为60、100等
```

### 背景音乐音量
```typescript
// AudioManager.ts
audioSource.volume = 0.5; // 改为0.3、0.7等
```

### 音效音量
```typescript
// AudioManager.ts
this.audioSource.playOneShot(clip, 0.8); // 改为0.6、1.0等
```

## 📚 相关文档

### 功能说明
- `AudioManager简化配置.md` - 音频系统配置
- `CatNameLabel整合说明.md` - 名字显示整合
- `猫咪名字智能定位说明.md` - 智能定位逻辑

### 问题修复
- `坐标系统修复说明.md` - 坐标转换详解
- `名字显示时长稳定性修复.md` - 定时器管理
- `淡入淡出和计数问题修复.md` - 动画和计数

### 技术分析
- `问题分析报告.md` - 原始问题分析
- `调试模式使用说明.md` - 调试模式详解

## ✅ 功能清单

### 核心功能
- ✅ 游戏开始/结束
- ✅ 猫咪隐藏/显示
- ✅ 点击检测
- ✅ 计数器更新
- ✅ 计时功能
- ✅ 胜利检测

### 音频功能
- ✅ 背景音乐（循环）
- ✅ 随机猫叫音效（不重复）
- ✅ 胜利音效
- ✅ 音效池管理

### 视觉效果
- ✅ 猫咪显示动画
- ✅ 名字淡入淡出
- ✅ 智能位置定位
- ✅ 边界检测

### 调试功能
- ✅ 调试模式切换
- ✅ 猫咪拖动
- ✅ 位置保存/加载
- ✅ 相对坐标系统

## 🎉 总结

这是一个功能完整的找猫猫游戏，包含：
- 完善的游戏逻辑
- 丰富的音频系统
- 流畅的视觉效果
- 强大的调试工具
- 清晰的代码结构

所有核心功能已实现并测试通过，可以正常游玩！

---

**版本**：1.0
**最后更新**：2024年
**开发工具**：Cocos Creator 3.8.7
**开发语言**：TypeScript
