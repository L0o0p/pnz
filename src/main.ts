import './style.css'
import { Game } from './core/Game';
import { PlantType } from './entities/factories/PlantFactory';

// 获取 Canvas 元素
const canvas = document.querySelector<HTMLCanvasElement>("#game")!;

// 创建游戏实例
const game = new Game(canvas);

// 使用工厂创建不同类型的植物
game.createPlant(PlantType.PEASHOOTER, 100, 100);    // 豌豆射手
game.createPlant(PlantType.SUNFLOWER, 150, 100);     // 向日葵
game.createPlant(PlantType.WALL_NUT, 200, 100);      // 坚果墙
game.createPlant(PlantType.CHERRY_BOMB, 250, 100);   // 樱桃炸弹

// 批量创建植物
game.createPlants(PlantType.PEASHOOTER, [
  { x: 100, y: 150 },
  { x: 150, y: 150 },
  { x: 200, y: 150 }
]);

// 创建随机植物
game.createRandomPlant(300, 100);

// 启动游戏循环
game.start();