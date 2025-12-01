import { _decorator, Component, AudioSource, AudioClip, resources } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('AudioManager')
export class AudioManager extends Component {
    @property(AudioSource)
    audioSource: AudioSource = null;

    @property(AudioClip)
    winSound: AudioClip = null;

    @property(AudioClip)
    backgroundMusic: AudioClip = null;

    private usedCatSounds: Set<number> = new Set(); // 记录已使用的猫叫音效
    private totalCatSounds: number = 100; // 总共有100个猫叫音效
    private bgmAudioSource: AudioSource = null; // 运行时创建的背景音乐AudioSource

    onLoad() {
        // 创建专门用于背景音乐的AudioSource
        // 这样背景音乐和音效不会互相干扰
        this.bgmAudioSource = this.node.addComponent(AudioSource);
        console.log('AudioManager初始化完成');
    }

    // 播放随机猫叫音效（不重复）
    playMeow() {
        console.log(`=== playMeow方法开始 ===`);
        
        // 如果所有音效都用过了，重置
        if (this.usedCatSounds.size >= Math.min(this.totalCatSounds, 10)) {
            this.usedCatSounds.clear();
            console.log('所有猫叫音效已使用，重置音效池');
        }

        // 随机选择一个未使用的音效
        let soundIndex: number;
        let attempts = 0;
        do {
            soundIndex = Math.floor(Math.random() * this.totalCatSounds) + 1; // 1-100
            attempts++;
            if (attempts > 200) {
                console.error('无法找到未使用的音效，重置音效池');
                this.usedCatSounds.clear();
                break;
            }
        } while (this.usedCatSounds.has(soundIndex));

        this.usedCatSounds.add(soundIndex);
        console.log(`选择猫叫音效: ${soundIndex}.ogg，已使用: ${this.usedCatSounds.size}/${this.totalCatSounds}`);

        // 加载并播放音效
        const soundPath = `sounds/100catsounds/${soundIndex}`;
        console.log(`开始加载音效: ${soundPath}`);
        
        resources.load(soundPath, AudioClip, (err, clip) => {
            if (err) {
                console.error(`加载猫叫音效失败: ${soundPath}`, err);
                console.error('错误详情:', err.message);
            } else {
                console.log(`成功加载音效: ${soundPath}`);
                if (this.audioSource) {
                    this.audioSource.playOneShot(clip, 0.8); // 音量0.8
                    console.log(`播放音效: ${soundIndex}.ogg`);
                } else {
                    console.error('audioSource不存在，无法播放音效');
                }
            }
        });
        
        console.log(`=== playMeow方法结束 ===`);
    }

    playWinSound() {
        console.log('播放胜利音效');
        // 停止背景音乐
        this.stopBackgroundMusic();
        
        // 播放胜利音效
        if (this.audioSource && this.winSound) {
            this.audioSource.playOneShot(this.winSound);
        } else {
            console.error('无法播放胜利音效：audioSource或winSound未配置');
        }
    }

    playBackgroundMusic() {
        if (this.bgmAudioSource && this.backgroundMusic) {
            this.bgmAudioSource.clip = this.backgroundMusic;
            this.bgmAudioSource.loop = true;
            this.bgmAudioSource.volume = 0.5; // 背景音乐音量设为0.5
            this.bgmAudioSource.play();
            console.log('开始播放背景音乐');
        } else {
            console.error('无法播放背景音乐：bgmAudioSource或backgroundMusic未配置');
        }
    }

    stopBackgroundMusic() {
        if (this.bgmAudioSource) {
            this.bgmAudioSource.stop();
            console.log('停止背景音乐');
        }
    }

    // 重置音效池（新游戏开始时调用）
    resetSoundPool() {
        this.usedCatSounds.clear();
        console.log('重置猫叫音效池');
    }
} 