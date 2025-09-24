import { Entity } from '../entities/Entity';
import { PlantFactory, PlantType } from '../entities/factories/PlantFactory';
import { Bullet } from '../entities/Bullet';
import { eventBus } from './EventBus';

/**
 * Game 游戏主类
 * 设计目的：
 *  - 管理所有游戏实体的生命周期
 *  - 提供统一的游戏循环机制
 *  - 协调实体的更新和渲染
 *  - 作为游戏状态的核心管理器
 * 
 * 设计原理：
 *  - 使用实体数组统一管理所有游戏对象
 *  - 通过 requestAnimationFrame 实现流畅的游戏循环
 *  - 分离更新逻辑和渲染逻辑，便于调试和优化
 *  - 提供实体的增删接口，支持动态游戏内容
 */
export class Game {
    /**
     * Canvas 元素引用
     */
    private canvas: HTMLCanvasElement;

    /**
     * Canvas 2D 渲染上下文
     */
    private ctx: CanvasRenderingContext2D;

    /**
     * 游戏实体数组，存储所有需要更新的游戏对象
     * 设计目的：统一管理所有实体的生命周期
     */
    private entities: Entity[] = [];

    /**
     * 游戏循环是否正在运行
     */
    private isRunning: boolean = false;

    /**
     * 上一帧的时间戳，用于计算帧间隔
     */
    private lastFrameTime: number = 0;

    /**
     * 构造函数，初始化游戏实例
     * 设计目的：设置游戏的基础设施和初始状态
     * 
     * @param canvas Canvas 元素，用于渲染游戏画面
     */
    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;

        if (!this.ctx) {
            throw new Error('无法获取 Canvas 2D 渲染上下文');
        }

        this.lastFrameTime = performance.now();

        // 设置事件监听器
        this.setupEventListeners();
    }

    /**
     * 设置事件监听器
     * 设计目的：初始化游戏事件系统，实现组件间解耦通信
     * 
     * 实现原理：
     *  - 监听植物的射击事件
     *  - 创建对应的子弹实体
     *  - 将子弹添加到游戏实体系统中
     */
    private setupEventListeners(): void {
        // 监听植物射击事件
        eventBus.on('shoot', (shootData: { x: number; y: number; plantId?: any }) => {
            this.handlePlantShoot(shootData);
        });
    }

    /**
     * 处理植物射击事件
     * 设计目的：响应植物的射击事件，创建子弹实体
     * 
     * 实现原理：
     *  - 根据射击位置创建新的子弹实例
     *  - 将子弹添加到游戏实体列表中
     *  - 子弹的移动和销毁由子弹自身管理
     * 
     * @param shootData 射击事件数据，包含位置信息
     */
    private handlePlantShoot(shootData: { x: number; y: number; plantId?: any }): void {
        // 创建子弹实例
        const bullet = new Bullet(shootData.x, shootData.y, this.canvas.width);

        // 将子弹添加到游戏实体系统
        this.addEntity(bullet);

        // 可选：添加日志用于调试
        console.log(`子弹创建: 位置(${shootData.x}, ${shootData.y})`);
    }

    /**
     * 添加实体到游戏中
     * 设计目的：提供动态添加游戏对象的能力
     * 
     * 实现原理：
     *  - 将新实体添加到实体数组末尾
     *  - 支持在游戏运行时动态添加实体
     *  - 为后续的实体管理功能提供基础
     * 
     * @param entity 要添加的游戏实体
     */
    addEntity(entity: Entity): void {
        this.entities.push(entity);
    }

    /**
     * 从游戏中移除实体
     * 设计目的：提供动态移除游戏对象的能力
     * 
     * 实现原理：
     *  - 使用 filter 方法移除指定实体
     *  - 支持在游戏运行时动态移除实体
     *  - 为实体生命周期管理提供基础
     * 
     * @param entity 要移除的游戏实体
     */
    removeEntity(entity: Entity): void {
        this.entities = this.entities.filter(e => e !== entity);
    }

    /**
     * 获取当前所有实体的副本
     * 设计目的：为外部系统提供安全的实体访问接口
     * 
     * @returns 实体数组的副本
     */
    getEntities(): Entity[] {
        return [...this.entities];
    }

    /**
     * 清空所有实体
     * 设计目的：提供重置游戏状态的能力
     */
    clearEntities(): void {
        this.entities = [];
    }

    /**
     * 使用工厂创建植物并添加到游戏中
     * 设计目的：通过工厂模式创建植物，实现配置化管理
     * 
     * 实现原理：
     *  - 使用 PlantFactory 创建指定类型的植物
     *  - 自动将创建的植物添加到实体数组
     *  - 提供便捷的植物创建接口
     *  - 支持工厂模式的扩展性
     * 
     * @param type 植物类型
     * @param x 植物的 x 坐标
     * @param y 植物的 y 坐标
     * @returns 创建的植物实例
     */
    createPlant(type: PlantType, x: number, y: number) {
        const plant = PlantFactory.createPlant(type, x, y);
        this.addEntity(plant);
        return plant;
    }

    /**
     * 批量创建植物并添加到游戏中
     * 设计目的：提供批量植物创建的便利方法
     * 
     * @param type 植物类型
     * @param positions 位置数组
     * @returns 创建的植物实例数组
     */
    createPlants(type: PlantType, positions: Array<{ x: number, y: number }>) {
        const plants = PlantFactory.createPlants(type, positions);
        this.entities.push(...plants);
        return plants;
    }

    /**
     * 创建随机植物并添加到游戏中
     * 设计目的：为测试和演示提供随机植物创建功能
     * 
     * @param x 植物的 x 坐标
     * @param y 植物的 y 坐标
     * @returns 创建的随机植物实例
     */
    createRandomPlant(x: number, y: number) {
        const plant = PlantFactory.createRandomPlant(x, y);
        this.addEntity(plant);
        return plant;
    }

    /**
     * 启动游戏循环
     * 设计目的：开始游戏的更新和渲染循环
     * 
     * 实现原理：
     *  - 使用 requestAnimationFrame 实现流畅的动画
     *  - 每帧调用 update 和 render 方法
     *  - 防止重复启动游戏循环
     */
    start(): void {
        if (this.isRunning) {
            console.warn('游戏循环已经在运行中');
            return;
        }

        this.isRunning = true;
        this.lastFrameTime = performance.now();
        this.gameLoop();
    }

    /**
     * 停止游戏循环
     * 设计目的：提供停止游戏的能力
     */
    stop(): void {
        this.isRunning = false;
    }

    /**
     * 游戏主循环
     * 设计目的：协调所有实体的更新和渲染
     * 
     * 实现原理：
     *  - 计算帧间隔时间，为后续的时间相关逻辑提供基础
     *  - 清空画布，准备新帧的渲染
     *  - 遍历所有实体，依次调用 update 和 draw 方法
     *  - 使用 requestAnimationFrame 保持循环运行
     */
    private gameLoop(): void {
        if (!this.isRunning) {
            return;
        }

        // 计算帧间隔时间（毫秒）
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        // 清空画布，准备渲染新帧
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 更新和渲染所有实体
        this.update(deltaTime);
        this.render();

        // 继续下一帧
        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * 更新所有实体
     * 设计目的：处理所有实体的逻辑更新
     * 
     * 实现原理：
     *  - 遍历实体数组，调用每个实体的 update 方法
     *  - 清理标记为销毁的实体（如超出边界的子弹）
     *  - 为后续的碰撞检测、AI 等逻辑预留接口
     *  - 保持实体的独立性和模块化
     * 
     * @param deltaTime 帧间隔时间（毫秒）
     */
    private update(deltaTime: number): void {
        // 遍历所有实体，调用更新方法
        for (const entity of this.entities) {
            entity.update();
        }

        // 清理标记为销毁的实体（主要是子弹）
        this.cleanupDestroyedEntities();

        // TODO: 在这里可以添加全局游戏逻辑
        // 例如：碰撞检测、AI 决策、游戏状态管理等
        // deltaTime 参数为后续基于时间的逻辑预留
        void deltaTime; // 消除 linting 警告
    }

    /**
     * 清理标记为销毁的实体
     * 设计目的：移除不再需要的实体，防止内存泄漏
     * 
     * 实现原理：
     *  - 检查所有实体，移除标记为销毁的实体
     *  - 主要用于清理超出边界或碰撞后的子弹
     *  - 保持实体列表的精简，提高性能
     */
    private cleanupDestroyedEntities(): void {
        const initialCount = this.entities.length;

        // 过滤掉应该被销毁的实体
        this.entities = this.entities.filter(entity => {
            // 检查是否是子弹且标记为销毁
            if (entity instanceof Bullet && entity.isDestroyed()) {
                return false; // 移除
            }
            return true; // 保留
        });

        // 调试日志：记录清理的实体数量
        const removedCount = initialCount - this.entities.length;
        if (removedCount > 0) {
            console.log(`清理了 ${removedCount} 个实体`);
        }
    }

    /**
     * 渲染所有实体
     * 设计目的：在画布上绘制所有实体
     * 
     * 实现原理：
     *  - 遍历实体数组，调用每个实体的 draw 方法
     *  - 确保所有实体都能正确显示
     *  - 为后续的渲染优化（如视锥剔除）预留接口
     */
    private render(): void {
        // 遍历所有实体，调用绘制方法
        for (const entity of this.entities) {
            entity.draw(this.ctx);
        }

        // TODO: 在这里可以添加全局渲染逻辑
        // 例如：UI 元素、特效、调试信息等
    }

    /**
     * 获取游戏状态信息
     * 设计目的：为调试和监控提供游戏状态数据
     * 
     * @returns 包含游戏状态信息的对象
     */
    getGameInfo() {
        return {
            isRunning: this.isRunning,
            entityCount: this.entities.length,
            canvasSize: {
                width: this.canvas.width,
                height: this.canvas.height
            }
        };
    }
}
