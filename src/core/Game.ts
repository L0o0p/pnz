import { Entity } from '../entities/Entity';
import { PlantFactory, PlantType } from '../entities/factories/PlantFactory';
import { ZombieFactory, ZombieType } from '../entities/factories/ZombieFactory';
import { Bullet } from '../entities/Bullet';
import { Zombie } from '../entities/Zombie';
import { Plant } from '../entities/Plant';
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
     * 游戏状态
     * 设计目的：管理游戏的胜负状态
     */
    private gameState: 'playing' | 'gameOver' | 'victory' = 'playing';

    /**
     * 游戏结束原因
     * 设计目的：记录游戏结束的具体原因
     */
    private gameOverReason: string = '';

    /**
     * 游戏开始时间
     * 设计目的：记录游戏开始的时间，用于防止游戏立即结束
     */
    private gameStartTime: number = 0;

    /**
     * 上一帧的时间戳，用于计算帧间隔
     */
    private lastFrameTime: number = 0;

    /**
     * 游戏速度倍数
     * 设计目的：控制游戏运行速度，支持倍速功能
     */
    private gameSpeed: number = 1;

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

        // 设置画布大小为全屏
        this.resizeCanvas();

        this.lastFrameTime = performance.now();

        // 设置事件监听器
        this.setupEventListeners();

        // 设置窗口大小变化监听
        this.setupResizeListener();
    }

    /**
     * 调整画布大小以适应屏幕
     * 设计目的：让画布占满整个浏览器窗口
     * 
     * 实现原理：
     *  - 获取窗口的实际像素尺寸
     *  - 设置画布的显示尺寸为100vw/100vh
     *  - 设置画布的内部分辨率与显示尺寸匹配
     *  - 确保高DPI屏幕的正确显示
     */
    private resizeCanvas(): void {
        // 获取窗口尺寸
        const width = window.innerWidth;
        const height = window.innerHeight;

        // 设置画布的显示尺寸
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';

        // 设置画布的内部分辨率
        this.canvas.width = width;
        this.canvas.height = height;

        console.log(`画布大小调整为: ${width}x${height}`);
    }

    /**
     * 设置窗口大小变化监听器
     * 设计目的：当窗口大小改变时自动调整画布大小
     * 
     * 实现原理：
     *  - 监听window的resize事件
     *  - 当窗口大小改变时重新调整画布
     *  - 确保游戏在不同屏幕尺寸下都能正常显示
     */
    private setupResizeListener(): void {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            console.log('窗口大小变化，画布已重新调整');
        });
    }

    /**
     * 设置事件监听器
     * 设计目的：初始化游戏事件系统，实现组件间解耦通信
     * 
     * 实现原理：
     *  - 监听植物的射击事件
     *  - 监听僵尸的攻击事件
     *  - 创建对应的子弹实体和处理植物受伤
     *  - 将子弹添加到游戏实体系统中
     */
    private setupEventListeners(): void {
        // 监听植物射击事件
        eventBus.on('shoot', (shootData: { x: number; y: number; plantId?: any }) => {
            this.handlePlantShoot(shootData);
        });

        // 监听僵尸攻击事件
        eventBus.on('zombieAttack', (attackData: { zombie: any; targetPlant: any; damage: number; attackTime: number }) => {
            this.handleZombieAttack(attackData);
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
     * 处理僵尸攻击事件
     * 设计目的：响应僵尸的攻击事件，对植物造成伤害
     * 
     * 实现原理：
     *  - 检查目标植物是否存在且存活
     *  - 对植物造成伤害
     *  - 处理植物死亡逻辑
     *  - 通过事件总线实现解耦通信
     * 
     * @param attackData 攻击事件数据，包含僵尸、目标植物和伤害信息
     */
    private handleZombieAttack(attackData: { zombie: any; targetPlant: any; damage: number; attackTime: number }): void {
        const { zombie, targetPlant, damage } = attackData;

        // 检查目标植物是否存在且存活
        if (!targetPlant || !targetPlant.isAlive()) {
            console.log(`${zombie.zombieName} 攻击失败：目标植物不存在或已死亡`);
            return;
        }

        // 对植物造成伤害
        const plantDied = targetPlant.takeDamage(damage);

        // 记录攻击事件
        console.log(`${zombie.zombieName} 对 ${targetPlant.plantName} 造成 ${damage} 点伤害${plantDied ? '，植物死亡' : ''}`);

        // 如果植物死亡，僵尸可以继续移动
        if (plantDied) {
            zombie.stopAttacking();
        }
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
     * 重置游戏状态
     * 设计目的：重新开始游戏
     */
    resetGame(): void {
        this.gameState = 'playing';
        this.gameOverReason = '';
        this.gameStartTime = 0;
        this.clearEntities();
        this.isRunning = false;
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
     * 使用工厂创建僵尸并添加到游戏中
     * 设计目的：通过工厂模式创建僵尸，实现配置化管理
     * 
     * 实现原理：
     *  - 使用 ZombieFactory 创建指定类型的僵尸
     *  - 自动将创建的僵尸添加到实体数组
     *  - 提供便捷的僵尸创建接口
     *  - 支持工厂模式的扩展性
     * 
     * @param type 僵尸类型
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @returns 创建的僵尸实例
     */
    createZombie(type: ZombieType, x: number, y: number) {
        const zombie = ZombieFactory.createZombie(type, x, y, this.canvas.width);
        this.addEntity(zombie);
        return zombie;
    }

    /**
     * 批量创建僵尸并添加到游戏中
     * 设计目的：提供批量僵尸创建的便利方法
     * 
     * @param type 僵尸类型
     * @param positions 位置数组
     * @returns 创建的僵尸实例数组
     */
    createZombies(type: ZombieType, positions: Array<{ x: number, y: number }>) {
        const zombies = ZombieFactory.createZombies(type, positions, this.canvas.width);
        this.entities.push(...zombies);
        return zombies;
    }

    /**
     * 创建随机僵尸并添加到游戏中
     * 设计目的：为测试和演示提供随机僵尸创建功能
     * 
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @returns 创建的随机僵尸实例
     */
    createRandomZombie(x: number, y: number) {
        const zombie = ZombieFactory.createRandomZombie(x, y, this.canvas.width);
        this.addEntity(zombie);
        return zombie;
    }

    /**
     * 按难度创建僵尸并添加到游戏中
     * 设计目的：根据游戏难度自动选择适当的僵尸类型
     * 
     * @param difficulty 难度等级 (1-5)
     * @param x 僵尸的 x 坐标
     * @param y 僵尸的 y 坐标
     * @returns 创建的僵尸实例
     */
    createZombieByDifficulty(difficulty: number, x: number, y: number) {
        const zombie = ZombieFactory.createZombieByDifficulty(difficulty, x, y, this.canvas.width);
        this.addEntity(zombie);
        return zombie;
    }

    /**
     * 创建僵尸潮并添加到游戏中
     * 设计目的：为特殊关卡提供大量僵尸创建功能
     * 
     * @param count 僵尸数量
     * @param difficulty 难度等级
     * @returns 创建的僵尸实例数组
     */
    createZombieWave(count: number, difficulty: number) {
        const zombies = ZombieFactory.createZombieWave(count, difficulty, this.canvas.width, this.canvas.height);
        this.entities.push(...zombies);
        return zombies;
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
        this.gameStartTime = performance.now();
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
     * 设置游戏速度
     * 设计目的：控制游戏运行速度，支持倍速功能
     * 
     * @param speed 速度倍数，1为正常速度，2为2倍速，以此类推
     */
    setSpeed(speed: number): void {
        this.gameSpeed = Math.max(0.1, speed); // 最小速度0.1倍
        console.log(`游戏速度设置为: x${this.gameSpeed}`);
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
        const deltaTime = (currentTime - this.lastFrameTime) * this.gameSpeed;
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
            entity.update(deltaTime);
        }

        // 处理碰撞检测
        this.handleCollisions();

        // 处理僵尸AI行为
        this.handleZombieAI();

        // 检查游戏胜负条件
        this.checkGameConditions();

        // 清理标记为销毁的实体
        this.cleanupDestroyedEntities();

        // deltaTime 参数为后续基于时间的逻辑预留
        void deltaTime; // 消除 linting 警告
    }

    /**
     * 清理标记为销毁的实体
     * 设计目的：移除不再需要的实体，防止内存泄漏
     * 
     * 实现原理：
     *  - 检查所有实体，移除标记为销毁的实体
     *  - 用于清理超出边界的子弹、死亡的僵尸等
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
            // 检查是否是僵尸且标记为销毁
            if (entity instanceof Zombie && entity.isDestroyed()) {
                return false; // 移除
            }
            // 检查是否是植物且标记为销毁
            if (entity instanceof Plant && entity.isDestroyed()) {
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
     * 处理碰撞检测
     * 设计目的：检测并处理游戏中的各种碰撞事件
     * 
     * 实现原理：
     *  - 子弹与僵尸的碰撞检测
     *  - 使用边界框检测算法
     *  - 碰撞后处理伤害和销毁逻辑
     */
    private handleCollisions(): void {
        // 获取所有子弹和僵尸
        const bullets = this.entities.filter(entity => entity instanceof Bullet) as Bullet[];
        const zombies = this.entities.filter(entity => entity instanceof Zombie) as Zombie[];

        // 检测子弹与僵尸的碰撞
        for (const bullet of bullets) {
            if (bullet.isDestroyed()) continue;

            const bulletBounds = bullet.getBounds();

            for (const zombie of zombies) {
                if (zombie.isDestroyed()) continue;

                const zombieBounds = zombie.getBounds();

                // 检查边界框碰撞
                if (this.checkBoundsCollision(bulletBounds, zombieBounds)) {
                    // 处理碰撞
                    this.handleBulletZombieCollision(bullet, zombie);
                    break; // 子弹只能击中一个僵尸
                }
            }
        }

        // 注意：僵尸攻击植物的逻辑已经通过事件总线在 handleZombieAI 中处理
        // 这里不需要重复的碰撞检测，避免双倍伤害
    }


    /**
     * 检查两个边界框是否碰撞
     * 设计目的：提供通用的矩形碰撞检测算法
     * 
     * @param bounds1 第一个边界框
     * @param bounds2 第二个边界框
     * @returns 如果碰撞返回 true
     */
    private checkBoundsCollision(
        bounds1: { x: number; y: number; width: number; height: number },
        bounds2: { x: number; y: number; width: number; height: number }
    ): boolean {
        return bounds1.x < bounds2.x + bounds2.width &&
            bounds1.x + bounds1.width > bounds2.x &&
            bounds1.y < bounds2.y + bounds2.height &&
            bounds1.y + bounds1.height > bounds2.y;
    }

    /**
     * 处理子弹与僵尸的碰撞
     * 设计目的：处理子弹击中僵尸时的逻辑
     * 
     * 实现原理：
     *  - 对僵尸造成伤害
     *  - 销毁子弹
     *  - 记录碰撞事件用于调试
     * 
     * @param bullet 子弹实例
     * @param zombie 僵尸实例
     */
    private handleBulletZombieCollision(bullet: Bullet, zombie: Zombie): void {
        // 对僵尸造成固定伤害（后续可以基于子弹类型调整）
        const damage = 25;
        const zombieDied = zombie.takeDamage(damage);

        // 销毁子弹
        bullet.destroy();

        // 记录碰撞事件
        console.log(`子弹击中 ${zombie.zombieName}，造成 ${damage} 点伤害${zombieDied ? '，僵尸死亡' : ''}`);
    }

    /**
     * 检查游戏胜负条件
     * 设计目的：判断游戏是否结束以及结束原因
     * 
     * 实现原理：
     *  - 检查是否有僵尸超过屏幕左边界
     *  - 检查是否所有僵尸都被消灭
     *  - 设置游戏状态和结束原因
     */
    private checkGameConditions(): void {
        // 如果游戏已经结束，不再检查
        if (this.gameState !== 'playing') {
            return;
        }

        // 确保游戏至少运行2秒才进行胜负判定
        const currentTime = performance.now();
        if (currentTime - this.gameStartTime < 2000) {
            return;
        }

        const zombies = this.entities.filter(entity => entity instanceof Zombie) as Zombie[];
        const plants = this.entities.filter(entity => entity instanceof Plant) as Plant[];

        // 检查是否有僵尸超过屏幕左边界（游戏失败）
        for (const zombie of zombies) {
            if (zombie.isDestroyed()) continue;

            // 检查僵尸是否到达或超过屏幕左边界
            if (zombie.x <= 0) {
                // 标记越界的僵尸为销毁，避免内存泄漏
                zombie.destroy();

                this.gameState = 'gameOver';
                this.gameOverReason = '僵尸突破了防线！';
                console.log('游戏结束：僵尸突破了防线！');
                console.log(`僵尸位置: x=${zombie.x}, 屏幕宽度: ${this.canvas.width}`);
                this.stop();
                return;
            }

            // 调试信息：显示僵尸位置
            if (zombie.x < 100) {
                console.log(`僵尸接近防线: x=${zombie.x}, 僵尸名称: ${zombie.zombieName}`);
            }
        }

        // 检查是否所有僵尸都被消灭（游戏胜利）
        const aliveZombies = zombies.filter(zombie => zombie.isAlive());
        if (aliveZombies.length === 0 && zombies.length > 0) {
            this.gameState = 'victory';
            this.gameOverReason = '成功消灭所有僵尸！';
            console.log('游戏胜利：成功消灭所有僵尸！');
            this.stop();
            return;
        }

        // 检查是否所有植物都被消灭（游戏失败）
        const alivePlants = plants.filter(plant => plant.isAlive());
        if (alivePlants.length === 0 && plants.length > 0) {
            this.gameState = 'gameOver';
            this.gameOverReason = '所有植物都被消灭了！';
            console.log('游戏结束：所有植物都被消灭了！');
            this.stop();
            return;
        }
    }

    /**
     * 处理僵尸AI行为
     * 设计目的：管理僵尸的智能行为逻辑
     * 
     * 实现原理：
     *  - 检测僵尸与植物的距离
     *  - 当僵尸接近植物时停止移动并攻击
     *  - 实现简单的AI决策机制
     */
    private handleZombieAI(): void {
        const zombies = this.entities.filter(entity => entity instanceof Zombie) as Zombie[];
        const plants = this.entities.filter(entity => entity instanceof Plant) as Plant[];

        for (const zombie of zombies) {
            if (zombie.isDestroyed()) continue;

            let foundNearbyPlant = false;
            const zombieBounds = zombie.getBounds();

            // 检查是否有植物在僵尸附近
            for (const plant of plants) {
                if (plant.isDestroyed()) continue; // 跳过已死亡的植物

                const plantBounds = plant.getBounds();

                // 检查僵尸是否接近植物（在同一行且距离很近）
                const verticalOverlap = Math.abs(zombieBounds.centerY - (plantBounds.y + plantBounds.height / 2)) < 30;
                const horizontalDistance = zombieBounds.x - (plantBounds.x + plantBounds.width);

                if (verticalOverlap && horizontalDistance >= -10 && horizontalDistance <= 10) {
                    // 僵尸接近植物，开始攻击
                    foundNearbyPlant = true;

                    // 使用持续攻击方法，确保僵尸保持攻击状态
                    zombie.startAttacking(plant);
                    break;
                }
            }

            // 如果没有找到附近的植物，确保僵尸继续移动
            if (!foundNearbyPlant) {
                zombie.stopAttacking();
            }
        }
    }

    /**
     * 获取游戏状态信息
     * 设计目的：为调试和监控提供游戏状态数据
     * 
     * @returns 包含游戏状态信息的对象
     */
    getGameInfo() {
        // 统计各种实体数量
        const plants = this.entities.filter(entity => entity instanceof Plant);
        const zombies = this.entities.filter(entity => entity instanceof Zombie);
        const bullets = this.entities.filter(entity => entity instanceof Bullet);
        const aliveZombies = zombies.filter(zombie => (zombie as Zombie).isAlive());
        const alivePlants = plants.filter(plant => (plant as Plant).isAlive());

        return {
            isRunning: this.isRunning,
            gameState: this.gameState,
            gameOverReason: this.gameOverReason,
            entityCount: this.entities.length,
            entityDetails: {
                plants: plants.length,
                alivePlants: alivePlants.length,
                zombies: zombies.length,
                aliveZombies: aliveZombies.length,
                bullets: bullets.length
            },
            canvasSize: {
                width: this.canvas.width,
                height: this.canvas.height
            }
        };
    }
}
