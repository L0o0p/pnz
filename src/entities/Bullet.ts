import { Entity } from './Entity';

/**
 * Bullet 子弹实体类
 * 设计目的：
 *  - 继承 Entity 基类，获得基本的位置属性和接口约束
 *  - 实现子弹的特定行为：水平移动、碰撞检测
 *  - 作为攻击手段，由植物发射，用于攻击僵尸
 * 
 * 设计原理：
 *  - 子弹具有水平移动的能力
 *  - 超出画布边界时自动销毁
 *  - 简单的圆形渲染，便于碰撞检测
 */
export class Bullet extends Entity {
    /**
     * 子弹的水平移动速度（像素/秒）
     * 设计目的：控制子弹的移动速度
     */
    public speed: number = 300;

    /**
     * 子弹的半径（像素）
     * 设计目的：定义子弹的碰撞体积和渲染大小
     */
    public radius: number = 3;

    /**
     * 子弹颜色
     * 设计目的：支持不同类型子弹的视觉区分
     */
    public color: string = '#FFD700';

    /**
     * 子弹边框颜色
     */
    public borderColor: string = '#FFA500';

    /**
     * 子弹是否应该被销毁
     * 设计目的：标记子弹的生命周期状态
     */
    public shouldDestroy: boolean = false;

    /**
     * 画布宽度引用，用于边界检测
     */
    private canvasWidth: number;

    /**
     * 构造函数，初始化子弹位置和画布信息
     * @param x 子弹的初始 x 坐标
     * @param y 子弹的初始 y 坐标
     * @param canvasWidth 画布宽度，用于边界检测
     */
    constructor(x: number, y: number, canvasWidth: number = 800) {
        super(x, y);
        this.canvasWidth = canvasWidth;
    }

    /**
     * 更新子弹状态
     * 设计目的：处理子弹的移动逻辑和边界检测
     * 
     * 实现原理：
     *  - 根据速度更新水平位置，使用传入的deltaTime支持倍速
     *  - 检查是否超出画布边界
     *  - 超出边界时标记为待销毁
     * 
     * @param deltaTime 帧间隔时间（毫秒），已考虑游戏速度倍数
     */
    update(deltaTime: number): void {
        // 将deltaTime从毫秒转换为秒，用于速度计算
        const deltaTimeSeconds = deltaTime / 1000;
        this.x += this.speed * deltaTimeSeconds;

        // 边界检测：超出画布右边界时标记为待销毁
        if (this.x - this.radius > this.canvasWidth) {
            this.shouldDestroy = true;
        }
    }

    /**
     * 绘制子弹
     * 设计目的：在画布上渲染子弹实体
     * 
     * 实现原理：
     *  - 使用圆形表示子弹，符合常见的子弹形状
     *  - 金色填充和橙色边框，提供良好的视觉效果
     *  - 简单的渲染逻辑，便于性能优化
     * 
     * @param ctx Canvas 2D 渲染上下文
     */
    draw(ctx: CanvasRenderingContext2D): void {
        // 保存当前画布状态
        ctx.save();

        // 设置子弹样式
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 1;

        // 绘制圆形子弹
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 恢复画布状态
        ctx.restore();
    }

    /**
     * 获取子弹的边界框信息
     * 设计目的：为碰撞检测提供位置和尺寸信息
     * 
     * @returns 包含子弹边界框的对象
     */
    getBounds() {
        return {
            x: this.x - this.radius,
            y: this.y - this.radius,
            width: this.radius * 2,
            height: this.radius * 2,
            centerX: this.x,
            centerY: this.y,
            radius: this.radius
        };
    }

    /**
     * 检查是否应该被销毁
     * 设计目的：为外部系统提供子弹生命周期查询接口
     * 
     * @returns 如果子弹应该被销毁返回 true
     */
    isDestroyed(): boolean {
        return this.shouldDestroy;
    }

    /**
     * 手动标记子弹为待销毁
     * 设计目的：提供外部系统主动销毁子弹的能力（如碰撞后）
     */
    destroy(): void {
        this.shouldDestroy = true;
    }
}
