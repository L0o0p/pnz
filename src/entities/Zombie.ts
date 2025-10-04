import { Entity } from './Entity';
import { eventBus } from '../core/EventBus';

/**
 * Zombie 僵尸实体类
 * 设计目的：
 *  - 继承 Entity 基类，获得基本的位置属性和接口约束
 *  - 实现僵尸的特定行为：从右向左移动、攻击植物、生命值管理
 *  - 作为游戏的敌对单位，为玩家提供挑战
 * 
 * 设计原理：
 *  - 僵尸具有水平移动能力，从画面右侧向左侧前进
 *  - 拥有生命值系统，被子弹击中后减少生命值
 *  - 能够攻击遇到的植物，具备基本的AI行为
 *  - 使用简单的矩形渲染，便于调试和扩展
 */
export class Zombie extends Entity {
    /**
     * 僵尸的水平移动速度（像素/秒）
     * 设计目的：控制僵尸的移动速度，影响游戏难度
     */
    public speed: number = 10;

    /**
     * 僵尸的最大生命值
     * 设计目的：支持工厂配置的僵尸耐久度
     */
    public maxHealth: number = 100;

    /**
     * 僵尸的当前生命值
     * 设计目的：管理僵尸的生存状态
     */
    public currentHealth: number;

    /**
     * 僵尸的宽度（像素）
     * 设计目的：支持工厂配置的僵尸尺寸
     */
    public width: number = 35;

    /**
     * 僵尸的高度（像素）
     * 设计目的：支持工厂配置的僵尸尺寸
     */
    public height: number = 50;

    /**
     * 僵尸颜色（十六进制）
     * 设计目的：支持工厂配置的僵尸外观
     */
    public zombieColor: string = '#8B4513';

    /**
     * 僵尸边框颜色（十六进制）
     * 设计目的：支持工厂配置的僵尸外观
     */
    public borderColor: string = '#000000';

    /**
     * 僵尸名称
     * 设计目的：支持工厂配置的僵尸标识
     */
    public zombieName: string = '普通僵尸';

    /**
     * 僵尸攻击力
     * 设计目的：控制僵尸对植物的伤害值
     */
    public attackDamage: number = 50;

    /**
     * 攻击冷却时间（毫秒）
     * 设计目的：控制僵尸的攻击频率
     */
    public attackCooldown: number = 1000;

    /**
     * 上次攻击的时间戳
     */
    private lastAttackTime: number = 0;

    /**
     * 僵尸是否应该被销毁
     * 设计目的：标记僵尸的生命周期状态
     */
    public shouldDestroy: boolean = false;

    /**
     * 画布宽度引用，用于边界检测
     */
    private canvasWidth: number;

    /**
     * 僵尸是否正在攻击状态
     * 设计目的：控制僵尸的行为状态
     */
    private _isAttacking: boolean = false;

    /**
     * 构造函数，初始化僵尸位置和基本属性
     * @param x 僵尸的初始 x 坐标
     * @param y 僵尸的初始 y 坐标
     * @param canvasWidth 画布宽度，用于边界检测
     */
    constructor(x: number, y: number, canvasWidth: number = 800) {
        super(x, y);
        this.canvasWidth = canvasWidth;
        this.currentHealth = this.maxHealth;
        this.lastAttackTime = Date.now();
    }

    /**
     * 更新僵尸状态
     * 设计目的：处理僵尸的移动逻辑、攻击状态和边界检测
     * 
     * 实现原理：
     *  - 根据速度更新水平位置（向左移动）
     *  - 检查是否超出画布边界
     *  - 处理攻击冷却时间
     *  - 检查生命值状态
     */
    update(deltaTime: number): void {
        // 检查是否已死亡
        if (this.currentHealth <= 0) {
            this.shouldDestroy = true;
            return;
        }

        // 如果不在攻击状态，则继续移动
        if (!this._isAttacking) {
            // 将deltaTime从毫秒转换为秒，用于速度计算
            const deltaTimeSeconds = deltaTime / 1000;
            this.x -= this.speed * deltaTimeSeconds; // 向左移动

            // 边界检测：到达画布左边界时标记为待销毁
            if (this.x <= 0) {
                this.shouldDestroy = true;
            }
        }

        // 检查是否超出画布右边界（用于防止僵尸无限生成在画面外）
        if (this.x > this.canvasWidth + 100) {
            this.shouldDestroy = true;
        }

        // 注意：不要在这里重置攻击状态！
        // 攻击状态应该由外部AI逻辑控制，而不是每帧自动重置
    }

    /**
     * 绘制僵尸
     * 设计目的：在画布上渲染僵尸实体
     * 
     * 实现原理：
     *  - 使用矩形表示僵尸主体，符合简化的游戏风格
     *  - 棕色填充表示僵尸的特征
     *  - 添加生命值指示器，显示当前血量
     *  - 简单的渲染逻辑，便于性能优化
     * 
     * @param ctx Canvas 2D 渲染上下文
     */
    draw(ctx: CanvasRenderingContext2D): void {
        // 保存当前画布状态
        ctx.save();

        // 绘制僵尸主体
        ctx.fillStyle = this.zombieColor;
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 2;

        // 绘制僵尸矩形
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // 绘制简单的僵尸特征（眼睛）
        ctx.fillStyle = '#FF0000';
        const eyeSize = 3;
        const eyeY = this.y + 10;
        // 左眼
        ctx.fillRect(this.x + 8, eyeY, eyeSize, eyeSize);
        // 右眼
        ctx.fillRect(this.x + this.width - 11, eyeY, eyeSize, eyeSize);

        // 绘制生命值条
        this.drawHealthBar(ctx);

        // 如果在攻击状态，绘制攻击指示器
        if (this._isAttacking) {
            this.drawAttackIndicator(ctx);
        }

        // 恢复画布状态
        ctx.restore();
    }

    /**
     * 绘制生命值条
     * 设计目的：可视化显示僵尸的当前生命状态
     * 
     * 实现原理：
     *  - 在僵尸上方绘制生命值条
     *  - 绿色表示剩余生命值，红色表示失去的生命值
     *  - 生命值条长度与僵尸宽度一致
     * 
     * @param ctx Canvas 2D 渲染上下文
     */
    private drawHealthBar(ctx: CanvasRenderingContext2D): void {
        const barWidth = this.width;
        const barHeight = 4;
        const barX = this.x;
        const barY = this.y - 8;

        // 计算生命值比例
        const healthRatio = this.currentHealth / this.maxHealth;

        // 绘制背景（红色，表示失去的生命值）
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // 绘制当前生命值（绿色）
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);

        // 绘制边框
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    /**
     * 绘制攻击指示器
     * 设计目的：可视化显示僵尸的攻击状态
     * 
     * @param ctx Canvas 2D 渲染上下文
     */
    private drawAttackIndicator(ctx: CanvasRenderingContext2D): void {
        // 在僵尸前方绘制攻击指示器
        ctx.fillStyle = '#FF4444';
        ctx.fillRect(this.x - 5, this.y + this.height / 2 - 2, 8, 4);
    }

    /**
     * 僵尸受到伤害
     * 设计目的：处理僵尸受到攻击时的逻辑
     * 
     * 实现原理：
     *  - 减少僵尸的生命值
     *  - 检查是否死亡，死亡时标记为待销毁
     *  - 为后续的受伤效果预留接口
     * 
     * @param damage 受到的伤害值
     * @returns 如果僵尸死亡返回 true
     */
    takeDamage(damage: number): boolean {
        this.currentHealth -= damage;

        // 确保生命值不会低于0
        if (this.currentHealth < 0) {
            this.currentHealth = 0;
        }

        // 检查是否死亡
        if (this.currentHealth <= 0) {
            this.shouldDestroy = true;
            console.log(`${this.zombieName} 已死亡`);
            return true;
        }

        console.log(`${this.zombieName} 受到 ${damage} 点伤害，剩余生命值: ${this.currentHealth}/${this.maxHealth}`);
        return false;
    }

    /**
     * 僵尸攻击植物
     * 设计目的：实现僵尸对植物的攻击行为
     * 
     * 实现原理：
     *  - 检查攻击冷却时间
     *  - 设置攻击状态，停止移动
     *  - 通过事件总线广播攻击事件，实现解耦通信
     *  - 让植物监听攻击事件并处理伤害
     * 
     * @param targetPlant 攻击目标植物
     * @returns 如果成功发起攻击返回 true
     */
    attack(targetPlant?: any): boolean {
        const currentTime = Date.now();

        // 检查攻击冷却
        if (currentTime - this.lastAttackTime < this.attackCooldown) {
            return false;
        }

        // 执行攻击
        this.lastAttackTime = currentTime;
        this._isAttacking = true;

        // 通过事件总线广播攻击事件
        // 传递僵尸信息和目标植物信息
        eventBus.emit('zombieAttack', {
            zombie: this,
            targetPlant: targetPlant,
            damage: this.attackDamage,
            attackTime: currentTime
        });

        console.log(`${this.zombieName} 发起攻击，造成 ${this.attackDamage} 点伤害`);
        return true;
    }

    /**
     * 开始攻击植物（持续攻击）
     * 设计目的：让僵尸能够持续攻击植物，直到植物死亡
     * 
     * 实现原理：
     *  - 设置攻击状态，停止移动
     *  - 如果攻击冷却结束，执行攻击
     *  - 如果还在冷却中，保持攻击状态但不执行攻击
     * 
     * @param targetPlant 攻击目标植物
     * @returns 如果僵尸开始或保持攻击状态返回 true
     */
    startAttacking(targetPlant?: any): boolean {
        // 设置攻击状态
        this._isAttacking = true;

        const currentTime = Date.now();

        // 检查攻击冷却
        if (currentTime - this.lastAttackTime < this.attackCooldown) {
            // 还在冷却中，保持攻击状态但不执行攻击
            return true;
        }

        // 执行攻击
        this.lastAttackTime = currentTime;

        // 通过事件总线广播攻击事件
        eventBus.emit('zombieAttack', {
            zombie: this,
            targetPlant: targetPlant,
            damage: this.attackDamage,
            attackTime: currentTime
        });

        console.log(`${this.zombieName} 发起攻击，造成 ${this.attackDamage} 点伤害`);
        return true;
    }

    /**
     * 停止攻击，恢复移动状态
     * 设计目的：让僵尸可以在攻击后继续移动
     */
    stopAttacking(): void {
        this._isAttacking = false;
    }

    /**
     * 检查僵尸是否正在攻击
     * 设计目的：为外部系统提供攻击状态查询接口
     * 
     * @returns 如果僵尸正在攻击返回 true
     */
    get isAttacking(): boolean {
        return this._isAttacking;
    }

    /**
     * 获取僵尸的边界框信息
     * 设计目的：为碰撞检测提供位置和尺寸信息
     * 
     * @returns 包含僵尸边界框的对象
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
            centerX: this.x + this.width / 2,
            centerY: this.y + this.height / 2
        };
    }

    /**
     * 检查是否应该被销毁
     * 设计目的：为外部系统提供僵尸生命周期查询接口
     * 
     * @returns 如果僵尸应该被销毁返回 true
     */
    isDestroyed(): boolean {
        return this.shouldDestroy;
    }

    /**
     * 手动标记僵尸为待销毁
     * 设计目的：提供外部系统主动销毁僵尸的能力
     */
    destroy(): void {
        this.shouldDestroy = true;
    }

    /**
     * 检查僵尸是否存活
     * 设计目的：为外部系统提供僵尸状态查询接口
     * 
     * @returns 如果僵尸存活返回 true
     */
    isAlive(): boolean {
        return this.currentHealth > 0 && !this.shouldDestroy;
    }

    /**
     * 获取僵尸状态信息
     * 设计目的：为调试和监控提供僵尸状态数据
     * 
     * @returns 包含僵尸状态信息的对象
     */
    getStatus() {
        return {
            name: this.zombieName,
            health: `${this.currentHealth}/${this.maxHealth}`,
            position: { x: this.x, y: this.y },
            isAttacking: this._isAttacking,
            isAlive: this.isAlive()
        };
    }
}
