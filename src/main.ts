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
  // 获取当前画布尺寸，用于动态计算实体位置
  const canvas = document.querySelector<HTMLCanvasElement>("#game")!;
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  // 计算植物防线位置（距离左边缘一定距离）
  const plantX = Math.max(50, canvasWidth * 0.05); // 至少50像素，或屏幕宽度的5%

  // 计算植物行位置（均匀分布在屏幕高度上）
  const plantRow1 = canvasHeight * 0.25; // 25%高度
  const plantRow2 = canvasHeight * 0.45; // 45%高度  
  const plantRow3 = canvasHeight * 0.65; // 65%高度
  const plantRow4 = canvasHeight * 0.85; // 85%高度

  // 创建植物防线
  game.createPlant(PlantType.PEASHOOTER, plantX, plantRow1);    // 豌豆射手
  game.createPlant(PlantType.PEASHOOTER, plantX, plantRow2);    // 豌豆射手
  game.createPlant(PlantType.PEASHOOTER, plantX, plantRow3);    // 豌豆射手
  game.createPlant(PlantType.WALL_NUT, plantX, plantRow4);      // 坚果墙

  // 计算僵尸位置（从右边缘开始）
  const zombieX = Math.min(canvasWidth - 50, canvasWidth * 0.9); // 距离右边缘至少50像素，或屏幕宽度的90%

  // 创建僵尸
  game.createZombie(ZombieType.BASIC, zombieX, plantRow1);       // 普通僵尸
  game.createZombie(ZombieType.BASIC, zombieX, plantRow2);       // 普通僵尸
  game.createZombie(ZombieType.CONEHEAD, zombieX, plantRow3);   // 路障僵尸

  console.log('游戏场景初始化完成');
  console.log(`画布尺寸: ${canvasWidth}x${canvasHeight}`);
  console.log(`植物位置: x=${plantX}, 僵尸位置: x=${zombieX}`);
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