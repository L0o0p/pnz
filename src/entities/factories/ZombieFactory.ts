import { Zombie } from '../Zombie';

/**
 * 僵尸类型枚举
 * 设计目的：定义游戏中所有可用的僵尸类型
 * 
 * 设计原理：
 *  - 使用枚举确保类型安全
 *  - 便于扩展新的僵尸类型
 *  - 为工厂方法提供标准化的类型标识
 */
export const ZombieType = {
    BASIC: 'basic',                    // 普通僵尸
    CONEHEAD: 'conehead',              // 路障僵尸
    BUCKETHEAD: 'buckethead',          // 铁桶僵尸
    POLE_VAULTING: 'pole_vaulting',    // 撑杆僵尸
    NEWSPAPER: 'newspaper'             // 读报僵尸
} as const;

/**
 * 僵尸类型类型定义
 * 设计目的：为 TypeScript 提供类型安全支持
 */
export type ZombieType = typeof ZombieType[keyof typeof ZombieType];

/**
 * 僵尸配置接口
 * 设计目的：为不同类型的僵尸提供配置参数
 * 
 * 设计原理：
 *  - 集中管理僵尸的属性配置
 *  - 便于调整和平衡游戏数值
 *  - 支持不同僵尸类型的差异化配置
 */
export interface ZombieConfig {
    /** 僵尸名称 */
    name: string;
    /** 僵尸最大生命值 */
    maxHealth: number;
    /** 移动速度（像素/秒） */
    speed: number;
    /** 攻击力 */
    attackDamage: number;
    /** 攻击冷却时间（毫秒） */
    attackCooldown: number;
    /** 僵尸宽度（像素） */
    width: number;
    /** 僵尸高度（像素） */
    height: number;
    /** 僵尸颜色（十六进制） */
    color: string;
    /** 僵尸边框颜色（十六进制） */
    borderColor: string;
}

/**
 * 僵尸工厂类
 * 设计目的：
 *  - 集中管理所有僵尸类型的创建逻辑
 *  - 提供统一的僵尸创建接口
 *  - 支持不同僵尸类型的配置化管理
 *  - 实现工厂模式，便于扩展新的僵尸类型
 * 
 * 设计原理：
 *  - 使用工厂模式封装对象创建逻辑
 *  - 通过配置对象管理僵尸属性
 *  - 提供类型安全的创建方法
 *  - 便于后续添加新的僵尸类型
 */
export class ZombieFactory {
    /**
     * 僵尸类型配置映射
     * 设计目的：存储每种僵尸类型的配置参数
     * 
     * 实现原理：
     *  - 使用 Map 结构提供高效的配置查找
     *  - 集中管理所有僵尸的数值配置
     *  - 便于后续调整和平衡游戏数值
     */
    private static readonly ZOMBIE_CONFIGS: Map<ZombieType, ZombieConfig> = new Map([
        [ZombieType.BASIC, {
            name: '普通僵尸',
            maxHealth: 1000000,
            speed: 30,            // 较慢的移动速度
            attackDamage: 50,
            attackCooldown: 1000, // 1秒攻击一次
            width: 35,
            height: 50,
            color: '#8B4513',     // 棕色
            borderColor: '#000000'
        }],
        [ZombieType.CONEHEAD, {
            name: '路障僵尸',
            maxHealth: 2000,       // 更高的生命值
            speed: 25,            // 稍慢的速度
            attackDamage: 50,
            attackCooldown: 1000,
            width: 35,
            height: 50,
            color: '#CD853F',     // 浅棕色
            borderColor: '#000000'
        }],
        [ZombieType.BUCKETHEAD, {
            name: '铁桶僵尸',
            maxHealth: 1350,       // 很高的生命值
            speed: 20,            // 更慢的速度
            attackDamage: 75,     // 更高的攻击力
            attackCooldown: 1200, // 稍慢的攻击频率
            width: 35,
            height: 50,
            color: '#708090',     // 灰色
            borderColor: '#000000'
        }],
        [ZombieType.POLE_VAULTING, {
            name: '撑杆僵尸',
            maxHealth: 8000,        // 较低的生命值
            speed: 60,            // 很快的移动速度
            attackDamage: 40,     // 较低的攻击力
            attackCooldown: 800,  // 快速攻击
            width: 30,            // 稍小的体型
            height: 50,
            color: '#9ACD32',     // 黄绿色
            borderColor: '#000000'
        }],
        [ZombieType.NEWSPAPER, {
            name: '读报僵尸',
            maxHealth: 1500,
            speed: 35,            // 正常速度
            attackDamage: 60,
            attackCooldown: 900,
            width: 35,
            height: 50,
            color: '#DDA0DD',     // 淡紫色
            borderColor: '#000000'
        }]
    ]);

    /**
     * 创建指定类型的僵尸
     * 设计目的：提供统一的僵尸创建接口
     * 
     * 实现原理：
     *  - 根据僵尸类型获取对应配置
     *  - 创建僵尸实例并应用配置
     *  - 返回配置好的僵尸对象
     * 
     * @param type 僵尸类型
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @param canvasWidth 画布宽度，用于边界检测
     * @returns 配置好的僵尸实例
     * @throws Error 如果僵尸类型不存在
     */
    static createZombie(type: ZombieType, x: number, y: number, canvasWidth: number = 800): Zombie {
        const config = this.ZOMBIE_CONFIGS.get(type);

        if (!config) {
            throw new Error(`未知的僵尸类型: ${type}`);
        }

        // 创建僵尸实例
        const zombie = new Zombie(x, y, canvasWidth);

        // 应用配置到僵尸实例
        this.applyConfig(zombie, config);

        return zombie;
    }

    /**
     * 应用配置到僵尸实例
     * 设计目的：将配置参数应用到僵尸对象上
     * 
     * 实现原理：
     *  - 直接设置僵尸的公共属性
     *  - 确保僵尸实例具有正确的配置参数
     *  - 为后续的扩展功能预留接口
     * 
     * @param zombie 僵尸实例
     * @param config 僵尸配置
     */
    private static applyConfig(zombie: Zombie, config: ZombieConfig): void {
        // 直接设置僵尸的公共属性
        zombie.maxHealth = config.maxHealth;
        zombie.currentHealth = config.maxHealth; // 初始化为满血
        zombie.speed = config.speed;
        zombie.attackDamage = config.attackDamage;
        zombie.attackCooldown = config.attackCooldown;
        zombie.width = config.width;
        zombie.height = config.height;
        zombie.zombieColor = config.color;
        zombie.borderColor = config.borderColor;
        zombie.zombieName = config.name;
    }

    /**
     * 获取所有可用的僵尸类型
     * 设计目的：为外部系统提供僵尸类型查询接口
     * 
     * @returns 所有僵尸类型的数组
     */
    static getAvailableZombieTypes(): ZombieType[] {
        return Array.from(this.ZOMBIE_CONFIGS.keys());
    }

    /**
     * 获取指定僵尸类型的配置
     * 设计目的：为外部系统提供僵尸配置查询接口
     * 
     * @param type 僵尸类型
     * @returns 僵尸配置对象，如果类型不存在则返回 undefined
     */
    static getZombieConfig(type: ZombieType): ZombieConfig | undefined {
        return this.ZOMBIE_CONFIGS.get(type);
    }

    /**
     * 批量创建僵尸
     * 设计目的：提供批量创建僵尸的便利方法
     * 
     * 实现原理：
     *  - 接受位置数组，批量创建相同类型的僵尸
     *  - 减少重复的创建调用
     *  - 为游戏初始化和僵尸潮提供便利
     * 
     * @param type 僵尸类型
     * @param positions 位置数组，每个元素包含 x, y 坐标
     * @param canvasWidth 画布宽度
     * @returns 僵尸实例数组
     */
    static createZombies(
        type: ZombieType,
        positions: Array<{ x: number, y: number }>,
        canvasWidth: number = 800
    ): Zombie[] {
        return positions.map(pos => this.createZombie(type, pos.x, pos.y, canvasWidth));
    }

    /**
     * 创建随机僵尸
     * 设计目的：为测试和演示提供随机僵尸创建功能
     * 
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @param canvasWidth 画布宽度
     * @returns 随机类型的僵尸实例
     */
    static createRandomZombie(x: number, y: number, canvasWidth: number = 800): Zombie {
        const types = this.getAvailableZombieTypes();
        const randomType = types[Math.floor(Math.random() * types.length)];
        return this.createZombie(randomType, x, y, canvasWidth);
    }

    /**
     * 按难度创建僵尸
     * 设计目的：根据游戏难度自动选择适当的僵尸类型
     * 
     * 实现原理：
     *  - 根据难度等级选择不同强度的僵尸
     *  - 为游戏进程提供自动化的敌人生成
     *  - 支持难度平衡调整
     * 
     * @param difficulty 难度等级 (1-5，1最简单，5最困难)
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @param canvasWidth 画布宽度
     * @returns 适合难度的僵尸实例
     */
    static createZombieByDifficulty(
        difficulty: number,
        x: number,
        y: number,
        canvasWidth: number = 800
    ): Zombie {
        // 根据难度选择僵尸类型
        let zombieType: ZombieType;

        if (difficulty <= 1) {
            zombieType = ZombieType.BASIC;
        } else if (difficulty <= 2) {
            // 简单难度：主要是普通僵尸，偶尔出现路障僵尸
            zombieType = Math.random() < 0.7 ? ZombieType.BASIC : ZombieType.CONEHEAD;
        } else if (difficulty <= 3) {
            // 中等难度：混合多种僵尸类型
            const types = [ZombieType.BASIC, ZombieType.CONEHEAD, ZombieType.NEWSPAPER];
            zombieType = types[Math.floor(Math.random() * types.length)];
        } else if (difficulty <= 4) {
            // 困难难度：包含更强的僵尸
            const types = [ZombieType.CONEHEAD, ZombieType.NEWSPAPER, ZombieType.POLE_VAULTING];
            zombieType = types[Math.floor(Math.random() * types.length)];
        } else {
            // 最高难度：包含最强的僵尸
            const types = [ZombieType.NEWSPAPER, ZombieType.POLE_VAULTING, ZombieType.BUCKETHEAD];
            zombieType = types[Math.floor(Math.random() * types.length)];
        }

        return this.createZombie(zombieType, x, y, canvasWidth);
    }

    /**
     * 创建僵尸潮
     * 设计目的：为特殊关卡提供大量僵尸创建功能
     * 
     * @param count 僵尸数量
     * @param difficulty 难度等级
     * @param canvasWidth 画布宽度
     * @param canvasHeight 画布高度
     * @returns 僵尸实例数组
     */
    static createZombieWave(
        count: number,
        difficulty: number,
        canvasWidth: number = 800,
        canvasHeight: number = 600
    ): Zombie[] {
        const zombies: Zombie[] = [];

        for (let i = 0; i < count; i++) {
            // 僵尸从画面右侧外部开始，Y坐标随机分布
            const x = canvasWidth + Math.random() * 200; // 在画面右侧外部随机位置
            const y = Math.random() * (canvasHeight - 100) + 50; // 避免太靠近边缘

            const zombie = this.createZombieByDifficulty(difficulty, x, y, canvasWidth);
            zombies.push(zombie);
        }

        return zombies;
    }
}
