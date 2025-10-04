/**
 * Entity 抽象基类，所有实体对象应继承自此类。
 * 设计目的：
 *  - 统一所有实体的基本属性（如位置 x, y）
 *  - 强制子类实现 update 和 draw 方法，确保实体具备更新和渲染能力
 * 
 * 注意：为兼容“erasableSyntaxOnly”限制，避免使用 TypeScript 的 public 参数属性语法。
 */
export abstract class Entity {
    x: number;
    y: number;

    /**
     * 构造函数，初始化实体位置
     * @param x 实体的 x 坐标
     * @param y 实体的 y 坐标
     */
    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    /**
     * 更新实体状态，子类必须实现
     * 设计目的：支持基于时间的游戏逻辑，实现倍速功能
     * 
     * @param deltaTime 帧间隔时间（毫秒），已考虑游戏速度倍数
     */
    abstract update(deltaTime: number): void;

    /**
     * 绘制实体，子类必须实现
     * @param ctx Canvas 2D 渲染上下文
     */
    abstract draw(ctx: CanvasRenderingContext2D): void;
}