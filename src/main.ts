import './style.css'
import { Game } from './core/Game';
import { PlantType } from './entities/factories/PlantFactory';
import { ZombieType } from './entities/factories/ZombieFactory';

// 获取 DOM 元素
const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
const startBtn = document.querySelector<HTMLButtonElement>("#start-btn")!;
const resetBtn = document.querySelector<HTMLButtonElement>("#reset-btn")!;
const speedBtn = document.querySelector<HTMLButtonElement>("#speed-btn")!;
const gameStatus = document.querySelector<HTMLDivElement>("#game-status")!;
const gameOverlay = document.querySelector<HTMLDivElement>("#game-overlay")!;
const gameOverTitle = document.querySelector<HTMLHeadingElement>("#game-over-title")!;
const gameOverMessage = document.querySelector<HTMLParagraphElement>("#game-over-message")!;
const restartBtn = document.querySelector<HTMLButtonElement>("#restart-btn")!;

// 创建游戏实例
const game = new Game(canvas);

// 游戏状态
let gameStarted = false;

// 倍速控制
let gameSpeed = 1;
const speedLevels = [1, 2, 4, 8];
let currentSpeedIndex = 0;

// 显示游戏结束覆盖层
function showGameOverOverlay(title: string, message: string) {
  gameOverTitle.textContent = title;
  gameOverMessage.textContent = message;
  gameOverlay.classList.remove('hidden');
}

// 隐藏游戏结束覆盖层
function hideGameOverOverlay() {
  gameOverlay.classList.add('hidden');
}

// 切换游戏倍速
function toggleGameSpeed() {
  currentSpeedIndex = (currentSpeedIndex + 1) % speedLevels.length;
  gameSpeed = speedLevels[currentSpeedIndex];
  speedBtn.textContent = `倍速 x${gameSpeed}`;

  // 更新游戏速度
  if (gameStarted) {
    game.setSpeed(gameSpeed);
  }

  console.log(`游戏倍速切换为: x${gameSpeed}`);
}

// 初始化游戏场景
function initializeGame() {
  // 创建植物防线
  game.createPlant(PlantType.PEASHOOTER, 50, 150);    // 豌豆射手
  game.createPlant(PlantType.PEASHOOTER, 50, 250);    // 豌豆射手
  game.createPlant(PlantType.PEASHOOTER, 50, 350);    // 豌豆射手
  game.createPlant(PlantType.WALL_NUT, 50, 450);      // 坚果墙

  // 创建僵尸
  game.createZombie(ZombieType.BASIC, 700, 150);       // 普通僵尸
  game.createZombie(ZombieType.BASIC, 750, 250);       // 普通僵尸
  game.createZombie(ZombieType.CONEHEAD, 800, 350);   // 路障僵尸

  console.log('游戏场景初始化完成');
  console.log('创建的实体数量:', game.getGameInfo().entityCount);
  console.log('僵尸数量:', game.getGameInfo().entityDetails.zombies);
}

// 开始游戏
function startGame() {
  if (gameStarted) return;

  gameStarted = true;

  // 重置游戏状态
  game.resetGame();

  // 初始化游戏场景
  initializeGame();

  // 设置游戏速度
  game.setSpeed(gameSpeed);

  // 启动游戏
  game.start();

  startBtn.textContent = "游戏进行中";
  startBtn.disabled = true;
  gameStatus.textContent = "游戏进行中";
  gameStatus.style.backgroundColor = "#4CAF50";
  gameStatus.style.color = "white";

  console.log('游戏开始！');
  const gameInfo = game.getGameInfo();
  console.log('游戏状态:', gameInfo);
  console.log('isRunning:', gameInfo.isRunning);
  console.log('实体列表:', game.getEntities());
}

// 重置游戏
function resetGame() {
  gameStarted = false;
  game.resetGame();
  hideGameOverOverlay();

  startBtn.textContent = "开始游戏";
  startBtn.disabled = false;
  gameStatus.textContent = "游戏未开始";
  gameStatus.style.backgroundColor = "#e0e0e0";
  gameStatus.style.color = "black";

  console.log('游戏已重置');
}

// 绑定按钮事件
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);
speedBtn.addEventListener('click', toggleGameSpeed);
restartBtn.addEventListener('click', () => {
  hideGameOverOverlay();
  resetGame();
});

// 定期更新游戏状态显示
setInterval(() => {
  if (gameStarted) {
    const gameInfo = game.getGameInfo();

    // 更新状态显示
    if (gameInfo.gameState === 'playing') {
      gameStatus.textContent = `游戏中 - 植物:${gameInfo.entityDetails.alivePlants} 僵尸:${gameInfo.entityDetails.aliveZombies}`;
      hideGameOverOverlay();
    } else if (gameInfo.gameState === 'victory') {
      gameStatus.textContent = "胜利！";
      gameStatus.style.backgroundColor = "#4CAF50";
      gameStatus.style.color = "white";
      startBtn.textContent = "重新开始";
      startBtn.disabled = false;
      showGameOverOverlay("🎉 游戏胜利！", "恭喜你成功消灭了所有僵尸！");
    } else if (gameInfo.gameState === 'gameOver') {
      gameStatus.textContent = "失败！";
      gameStatus.style.backgroundColor = "#f44336";
      gameStatus.style.color = "white";
      startBtn.textContent = "重新开始";
      startBtn.disabled = false;
      showGameOverOverlay("💀 游戏失败！", gameInfo.gameOverReason || "僵尸突破了防线！");
    }

    // 控制台输出调试信息
    console.log('当前游戏状态:', gameInfo);
  }
}, 1000);

// 初始化
resetGame();
console.log('植物大战僵尸游戏已加载！点击"开始游戏"开始。');