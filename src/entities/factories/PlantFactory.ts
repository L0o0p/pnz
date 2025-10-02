import { Plant } from '../Plant';

/**
 * 植物类型枚举
 * 设计目的：定义游戏中所有可用的植物类型
 * 
 * 设计原理：
 *  - 使用枚举确保类型安全
 *  - 便于扩展新的植物类型
 *  - 为工厂方法提供标准化的类型标识
 */
export const PlantType = {
    PEASHOOTER: 'peashooter',    // 豌豆射手
    SUNFLOWER: 'sunflower',      // 向日葵
    WALL_NUT: 'wall_nut',        // 坚果墙
    CHERRY_BOMB: 'cherry_bomb'   // 樱桃炸弹
} as const;

/**
 * 植物类型类型定义
 * 设计目的：为 TypeScript 提供类型安全支持
 */
export type PlantType = typeof PlantType[keyof typeof PlantType];

/**
 * 植物配置接口
 * 设计目的：为不同类型的植物提供配置参数
 * 
 * 设计原理：
 *  - 集中管理植物的属性配置
 *  - 便于调整和平衡游戏数值
 *  - 支持不同植物类型的差异化配置
 */
export interface PlantConfig {
    /** 植物名称 */
    name: string;
    /** 射击冷却时间（毫秒） */
    shootCooldown: number;
    /** 植物最大生命值 */
    maxHealth: number;
    /** 植物宽度（像素） */
    width: number;
    /** 植物高度（像素） */
    height: number;
    /** 植物颜色（十六进制） */
    color: string;
    /** 植物边框颜色（十六进制） */
    borderColor: string;
}

/**
 * 植物工厂类
 * 设计目的：
 *  - 集中管理所有植物类型的创建逻辑
 *  - 提供统一的植物创建接口
 *  - 支持不同植物类型的配置化管理
 *  - 实现工厂模式，便于扩展新的植物类型
 * 
 * 设计原理：
 *  - 使用工厂模式封装对象创建逻辑
 *  - 通过配置对象管理植物属性
 *  - 提供类型安全的创建方法
 *  - 便于后续添加新的植物类型
 */
export class PlantFactory {
    /**
     * 植物类型配置映射
     * 设计目的：存储每种植物类型的配置参数
     * 
     * 实现原理：
     *  - 使用 Map 结构提供高效的配置查找
     *  - 集中管理所有植物的数值配置
     *  - 便于后续调整和平衡游戏数值
     */
    private static readonly PLANT_CONFIGS: Map<PlantType, PlantConfig> = new Map([
        [PlantType.PEASHOOTER, {
            name: '豌豆射手',
            shootCooldown: 1000,  // 1秒射击一次
            maxHealth: 100,       // 中等生命值
            width: 40,
            height: 40,
            color: '#4CAF50',     // 绿色
            borderColor: '#000000'
        }],
        [PlantType.SUNFLOWER, {
            name: '向日葵',
            shootCooldown: 0,     // 不射击
            maxHealth: 80,        // 较低生命值
            width: 40,
            height: 40,
            color: '#FFC107',     // 黄色
            borderColor: '#000000'
        }],
        [PlantType.WALL_NUT, {
            name: '坚果墙',
            shootCooldown: 0,     // 不射击
            maxHealth: 300,       // 很高生命值，作为防御单位
            width: 40,
            height: 40,
            color: '#8D6E63',     // 棕色
            borderColor: '#000000'
        }],
        [PlantType.CHERRY_BOMB, {
            name: '樱桃炸弹',
            shootCooldown: 0,     // 不射击
            maxHealth: 50,        // 较低生命值，爆炸性单位
            width: 40,
            height: 40,
            color: '#E91E63',     // 粉红色
            borderColor: '#000000'
        }]
    ]);

    /**
     * 创建指定类型的植物
     * 设计目的：提供统一的植物创建接口
     * 
     * 实现原理：
     *  - 根据植物类型获取对应配置
     *  - 创建植物实例并应用配置
     *  - 返回配置好的植物对象
     * 
     * @param type 植物类型
     * @param x 植物的 x 坐标
     * @param y 植物的 y 坐标
     * @returns 配置好的植物实例
     * @throws Error 如果植物类型不存在
     */
    static createPlant(type: PlantType, x: number, y: number): Plant {
        const config = this.PLANT_CONFIGS.get(type);

        if (!config) {
            throw new Error(`未知的植物类型: ${type}`);
        }

        // 创建植物实例
        const plant = new Plant(x, y);

        // 应用配置到植物实例
        this.applyConfig(plant, config);

        return plant;
    }

    /**
     * 应用配置到植物实例
     * 设计目的：将配置参数应用到植物对象上
     * 
     * 实现原理：
     *  - 直接设置植物的公共属性
     *  - 确保植物实例具有正确的配置参数
     *  - 为后续的扩展功能预留接口
     * 
     * @param plant 植物实例
     * @param config 植物配置
     */
    private static applyConfig(plant: Plant, config: PlantConfig): void {
        // 直接设置植物的公共属性
        plant.shootCooldown = config.shootCooldown;
        plant.maxHealth = config.maxHealth;
        plant.currentHealth = config.maxHealth; // 初始化为满血
        plant.width = config.width;
        plant.height = config.height;
        plant.plantColor = config.color;
        plant.borderColor = config.borderColor;
        plant.plantName = config.name;
    }

    /**
     * 获取所有可用的植物类型
     * 设计目的：为外部系统提供植物类型查询接口
     * 
     * @returns 所有植物类型的数组
     */
    static getAvailablePlantTypes(): PlantType[] {
        return Array.from(this.PLANT_CONFIGS.keys());
    }

    /**
     * 获取指定植物类型的配置
     * 设计目的：为外部系统提供植物配置查询接口
     * 
     * @param type 植物类型
     * @returns 植物配置对象，如果类型不存在则返回 undefined
     */
    static getPlantConfig(type: PlantType): PlantConfig | undefined {
        return this.PLANT_CONFIGS.get(type);
    }

    /**
     * 批量创建植物
     * 设计目的：提供批量创建植物的便利方法
     * 
     * 实现原理：
     *  - 接受位置数组，批量创建相同类型的植物
     *  - 减少重复的创建调用
     *  - 为游戏初始化提供便利
     * 
     * @param type 植物类型
     * @param positions 位置数组，每个元素包含 x, y 坐标
     * @returns 植物实例数组
     */
    static createPlants(type: PlantType, positions: Array<{ x: number, y: number }>): Plant[] {
        return positions.map(pos => this.createPlant(type, pos.x, pos.y));
    }

    /**
     * 创建随机植物
     * 设计目的：为测试和演示提供随机植物创建功能
     * 
     * @param x 植物的 x 坐标
     * @param y 植物的 y 坐标
     * @returns 随机类型的植物实例
     */
    static createRandomPlant(x: number, y: number): Plant {
        const types = this.getAvailablePlantTypes();
        const randomType = types[Math.floor(Math.random() * types.length)];
        return this.createPlant(randomType, x, y);
    }
}
