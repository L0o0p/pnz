/**
 * EventBus 事件总线类
 * 设计目的：
 *  - 提供发布订阅模式的事件系统
 *  - 实现组件间的解耦通信
 *  - 降低模块间的直接依赖关系
 * 
 * 设计原理：
 *  - 使用 Map 存储事件类型和回调函数的映射关系
 *  - 支持一个事件类型绑定多个监听器
 *  - 通过事件名称进行类型安全的事件分发
 *  - 采用单例模式确保全局事件总线的唯一性
 */

/**
 * 事件回调函数类型定义
 * 设计目的：为事件监听器提供类型约束
 */
type EventCallback = (...args: any[]) => void;

/**
 * 事件监听器映射类型定义
 * 设计目的：定义事件名称到回调函数数组的映射关系
 */
type EventListeners = Map<string, EventCallback[]>;

export class EventBus {
    /**
     * 事件监听器存储
     * 设计目的：存储所有注册的事件监听器
     * 
     * 数据结构：
     *  - Key: 事件名称（字符串）
     *  - Value: 回调函数数组，支持同一事件的多个监听器
     */
    private listeners: EventListeners = new Map();

    /**
     * 单例实例
     * 设计目的：确保全局只有一个事件总线实例
     */
    private static instance: EventBus | null = null;

    /**
     * 获取单例实例
     * 设计目的：提供全局访问的事件总线
     * 
     * 实现原理：
     *  - 懒加载模式，首次调用时创建实例
     *  - 后续调用直接返回已创建的实例
     *  - 确保整个应用中事件总线的唯一性
     * 
     * @returns EventBus 单例实例
     */
    static getInstance(): EventBus {
        if (EventBus.instance === null) {
            EventBus.instance = new EventBus();
        }
        return EventBus.instance;
    }

    /**
     * 监听事件
     * 设计目的：注册事件监听器，当指定事件发生时执行回调
     * 
     * 实现原理：
     *  - 如果事件类型不存在，初始化空的回调数组
     *  - 将新的回调函数添加到对应事件的监听器列表
     *  - 支持同一事件绑定多个监听器
     *  - 监听器按注册顺序执行
     * 
     * @param eventName 事件名称
     * @param callback 事件回调函数
     */
    on(eventName: string, callback: EventCallback): void {
        // 如果事件类型还未注册，创建空的监听器数组
        if (!this.listeners.has(eventName)) {
            this.listeners.set(eventName, []);
        }

        // 将回调函数添加到监听器列表
        const callbacks = this.listeners.get(eventName)!;
        callbacks.push(callback);
    }

    /**
     * 发出事件
     * 设计目的：触发指定事件，执行所有相关的监听器
     * 
     * 实现原理：
     *  - 查找指定事件的所有监听器
     *  - 按注册顺序依次执行每个监听器
     *  - 将传入的参数转发给每个监听器
     *  - 如果事件没有监听器，静默忽略
     * 
     * @param eventName 事件名称
     * @param args 传递给监听器的参数
     */
    emit(eventName: string, ...args: any[]): void {
        // 获取指定事件的监听器列表
        const callbacks = this.listeners.get(eventName);

        // 如果没有监听器，直接返回
        if (!callbacks || callbacks.length === 0) {
            return;
        }

        // 依次执行所有监听器
        for (const callback of callbacks) {
            try {
                callback(...args);
            } catch (error) {
                // 捕获监听器执行错误，避免影响其他监听器
                console.error(`EventBus: 执行监听器时出错 (事件: ${eventName}):`, error);
            }
        }
    }

    /**
     * 移除事件监听器
     * 设计目的：提供移除特定监听器的能力
     * 
     * 实现原理：
     *  - 查找指定事件的监听器列表
     *  - 从列表中移除指定的回调函数
     *  - 如果移除后列表为空，可选择性删除事件类型
     * 
     * @param eventName 事件名称
     * @param callback 要移除的回调函数
     */
    off(eventName: string, callback: EventCallback): void {
        const callbacks = this.listeners.get(eventName);
        if (!callbacks) {
            return;
        }

        // 找到并移除指定的回调函数
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }

        // 如果监听器列表为空，删除该事件类型
        if (callbacks.length === 0) {
            this.listeners.delete(eventName);
        }
    }

    /**
     * 移除指定事件的所有监听器
     * 设计目的：提供批量清理监听器的能力
     * 
     * @param eventName 事件名称
     */
    removeAllListeners(eventName: string): void {
        this.listeners.delete(eventName);
    }

    /**
     * 清空所有事件监听器
     * 设计目的：提供重置事件总线的能力
     */
    clear(): void {
        this.listeners.clear();
    }

    /**
     * 获取事件监听器统计信息
     * 设计目的：为调试和监控提供事件总线状态信息
     * 
     * @returns 包含事件统计信息的对象
     */
    getStats() {
        const stats: { [eventName: string]: number } = {};
        for (const [eventName, callbacks] of this.listeners) {
            stats[eventName] = callbacks.length;
        }
        return {
            totalEvents: this.listeners.size,
            eventDetails: stats
        };
    }
}

/**
 * 导出全局事件总线实例
 * 设计目的：为应用提供便捷的事件总线访问方式
 */
export const eventBus = EventBus.getInstance();
