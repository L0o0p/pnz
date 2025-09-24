import { Entity } from './Entity';
import { eventBus } from '../core/EventBus';

/**
 * Plant 植物实体类
 * 设计目的：
 *  - 继承 Entity 基类，获得基本的位置属性和接口约束
 *  - 实现植物的特定行为：静止不动、持续射击
 *  - 作为防御单位，通过发射子弹来攻击僵尸
 * 
 * 设计原理：
 *  - 植物在游戏中通常是静止的防御单位
 *  - 需要定期发射子弹来攻击接近的僵尸
 *  - 渲染为简单的矩形表示，便于调试和扩展
 */
export class Plant extends Entity {
    /**
     * 植物的宽度（像素）
     * 设计目的：支持工厂配置的植物尺寸
     */
    public width: number = 40;

    /**
     * 植物的高度（像素）
     * 设计目的：支持工厂配置的植物尺寸
     */
    public height: number = 40;

    /**
     * 射击冷却时间（毫秒）
     * 设计目的：支持工厂配置的射击频率
     */
    public shootCooldown: number = 1000;

    /**
     * 上次射击的时间戳
     */
    private lastShootTime: number = 0;

    /**
     * 植物颜色（十六进制）
     * 设计目的：支持工厂配置的植物外观
     */
    public plantColor: string = '#4CAF50';

    /**
     * 植物边框颜色（十六进制）
     * 设计目的：支持工厂配置的植物外观
     */
    public borderColor: string = '#000000';

    /**
     * 植物名称
     * 设计目的：支持工厂配置的植物标识
     */
    public plantName: string = '植物';

    /**
     * 构造函数，初始化植物位置
     * @param x 植物的 x 坐标
     * @param y 植物的 y 坐标
     */
    constructor(x: number, y: number) {
        super(x, y);
        this.lastShootTime = Date.now();
    }

    /**
     * 更新植物状态
     * 设计目的：处理植物的逻辑更新，主要是射击冷却管理
     * 
     * 实现原理：
     *  - 检查是否到了可以射击的时间
     *  - 通过事件总线发出射击事件，实现解耦
     *  - 保持植物作为静态防御单位的特性
     *  - 植物只负责判断射击时机，不处理子弹创建细节
     */
    update(): void {
        // 植物在游戏中通常是静止的，主要逻辑是射击冷却
        const currentTime = Date.now();

        // 检查射击冷却是否结束
        if (currentTime - this.lastShootTime >= this.shootCooldown) {
            // 可以射击，重置冷却时间
            this.lastShootTime = currentTime;

            // 通过事件总线发出射击事件
            // 传递植物的位置信息，让监听者（Game）处理子弹创建
            eventBus.emit('shoot', {
                x: this.x + this.width, // 子弹从植物右侧发出
                y: this.y + this.height / 2, // 子弹从植物中心高度发出
                plantId: this // 可选：传递植物实例引用，便于后续扩展
            });
        }
    }

    /**
     * 绘制植物
     * 设计目的：在画布上渲染植物实体
     * 
     * 实现原理：
     *  - 使用简单的矩形表示植物，便于调试
     *  - 绿色填充表示植物的生命特征
     *  - 黑色边框提供视觉边界
     *  - 位置基于实体的 x, y 坐标
     * 
     * @param ctx Canvas 2D 渲染上下文
     */
    draw(ctx: CanvasRenderingContext2D): void {
        // 保存当前画布状态
        ctx.save();

        // 使用工厂配置的颜色
        ctx.fillStyle = this.plantColor;
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 2;

        // 绘制植物矩形
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        // 添加简单的植物标识（中心点，使用深色版本）
        const darkerColor = this.darkenColor(this.plantColor, 0.3);
        ctx.fillStyle = darkerColor;
        ctx.fillRect(
            this.x + this.width / 2 - 2,
            this.y + this.height / 2 - 2,
            4,
            4
        );

        // 恢复画布状态
        ctx.restore();
    }

    /**
     * 获取植物的边界框信息
     * 设计目的：为碰撞检测和子弹发射提供位置信息
     * 
     * @returns 包含植物位置和尺寸的对象
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    /**
     * 检查是否可以射击
     * 设计目的：为外部系统提供射击状态查询接口
     * 
     * @returns 如果冷却时间结束返回 true，否则返回 false
     */
    canShoot(): boolean {
        const currentTime = Date.now();
        return currentTime - this.lastShootTime >= this.shootCooldown;
    }

    /**
     * 颜色变暗辅助方法
     * 设计目的：为植物中心点提供深色版本的颜色
     * 
     * 实现原理：
     *  - 将十六进制颜色转换为 RGB
     *  - 按比例减少亮度值
     *  - 转换回十六进制格式
     * 
     * @param color 原始颜色（十六进制）
     * @param factor 变暗因子（0-1，0为完全变暗）
     * @returns 变暗后的颜色（十六进制）
     */
    private darkenColor(color: string, factor: number): string {
        // 移除 # 符号
        const hex = color.replace('#', '');

        // 转换为 RGB
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);

        // 应用变暗因子
        const newR = Math.floor(r * (1 - factor));
        const newG = Math.floor(g * (1 - factor));
        const newB = Math.floor(b * (1 - factor));

        // 转换回十六进制
        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }
}
