import './style.css'
import { Game } from './core/Game';
import { PlantType } from './entities/factories/PlantFactory';
import { ZombieType } from './entities/factories/ZombieFactory';

// 获取 Canvas 元素
const canvas = document.querySelector<HTMLCanvasElement>("#game")!;

// 创建游戏实例
const game = new Game(canvas);

// 使用工厂创建不同类型的植物
game.createPlant(PlantType.PEASHOOTER, 10, 100);    // 豌豆射手
// game.createPlant(PlantType.SUNFLOWER, 100, 200);     // 向日葵
// game.createPlant(PlantType.WALL_NUT, 100, 300);      // 坚果墙

// 批量创建植物
game.createPlants(PlantType.PEASHOOTER, [
  { x: 150, y: 150 },
  { x: 200, y: 250 },
  { x: 250, y: 350 }
]);

// 创建不同类型的僵尸进行测试
game.createZombie(ZombieType.BASIC, 700, 100);       // 普通僵尸
// game.createZombie(ZombieType.CONEHEAD, 750, 200);    // 路障僵尸
game.createZombie(ZombieType.BUCKETHEAD, 800, 100);  // 铁桶僵尸

// 延迟创建更多僵尸来测试游戏平衡
setTimeout(() => {
  // 创建僵尸潮
  game.createZombieWave(3, 2); // 创建3个中等难度的僵尸

  console.log('游戏状态信息:', game.getGameInfo());
}, 1000);

// 定期输出游戏状态用于调试
setInterval(() => {
  const gameInfo = game.getGameInfo();
  console.log('当前游戏状态:', gameInfo);

  // 检查游戏是否结束
  if (gameInfo.gameState !== 'playing') {
    console.log(`游戏结束: ${gameInfo.gameOverReason}`);
    console.log('游戏状态:', gameInfo.gameState);
  }
}, 5000);

// 启动游戏循环
game.start();

console.log('僵尸系统已集成！游戏开始...');