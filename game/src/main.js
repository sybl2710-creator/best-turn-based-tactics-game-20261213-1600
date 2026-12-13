// Main game controller and state machine
import { RNG } from './rng.js';
import { audio } from './audio.js';
import { Unit } from './units.js';
import { renderBoard } from './board-render.js';
import { getValidMoves, getValidAttacks, calculateCombatForecast, getManhattanDistance } from './combat.js';
import { getValidAbilityTargets, executeAbility } from './abilities.js';
import { runEnemyTurn } from './enemy-ai.js';
import { MISSIONS } from './missions.js';
import { updateHUD, showPhaseBanner, showFloatingText } from './hud.js';
import { setupScreenshotState } from './shots.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const tileSize = 64;
const gridCols = 12;
const gridRows = 9;
const boardWidth = gridCols * tileSize;
const boardHeight = gridRows * tileSize;
const offsetX = (1280 - boardWidth) / 2;
const offsetY = (720 - boardHeight) / 2;

// Parse URL params for seed and screenshot modes
const urlParams = new URLSearchParams(window.location.search);
const seedParam = parseInt(urlParams.get('seed') || '42', 10);
const shotParam = urlParams.get('shot');

const rng = new RNG(seedParam);

const gameState = {
  screen: 'title', // 'title' | 'missions' | 'how' | 'battle' | 'endgame'
  mission: MISSIONS[0],
  boardGrid: [],
  units: [],
  turnCount: 1,
  phase: 'player', // 'player' | 'enemy'
  selectedUnit: null,
  hoveredUnit: null,
  hoveredTile: null,
  validMoves: [],
  attackTargets: [],
  actionState: 'idle', // 'idle' | 'moving' | 'attacking' | 'ability'
  activeAbility: null,
  gameEnded: false,
  victory: false
};

// Initialize UI event listeners
function initUI() {
  document.getElementById('menu-campaign').addEventListener('click', () => {
    audio.playSelect();
    openMissionSelect();
  });
  document.getElementById('menu-skirmish').addEventListener('click', () => {
    audio.playSelect();
    startMission(MISSIONS[0], true);
  });
  document.getElementById('menu-how').addEventListener('click', () => {
    audio.playSelect();
    document.getElementById('screen-title').classList.add('hidden');
    document.getElementById('screen-how').classList.remove('hidden');
  });
  document.getElementById('how-back').addEventListener('click', () => {
    audio.playSelect();
    document.getElementById('screen-how').classList.add('hidden');
    document.getElementById('screen-title').classList.remove('hidden');
  });
  document.getElementById('mission-back').addEventListener('click', () => {
    audio.playSelect();
    document.getElementById('screen-missions').classList.add('hidden');
    document.getElementById('screen-title').classList.remove('hidden');
  });

  // Action Bar buttons
  document.getElementById('btn-move').addEventListener('click', () => {
    if (gameState.selectedUnit && gameState.selectedUnit.team === 'player' && !gameState.selectedUnit.hasMoved) {
      audio.playSelect();
      gameState.actionState = 'moving';
      gameState.validMoves = getValidMoves(gameState.selectedUnit, gameState.boardGrid, gameState.units);
      gameState.attackTargets = [];
    }
  });
  document.getElementById('btn-attack').addEventListener('click', () => {
    if (gameState.selectedUnit && gameState.selectedUnit.team === 'player' && !gameState.selectedUnit.hasActed) {
      audio.playSelect();
      gameState.actionState = 'attacking';
      gameState.validMoves = [];
      gameState.attackTargets = getValidAttacks(gameState.selectedUnit, gameState.boardGrid, gameState.units);
    }
  });
  document.getElementById('btn-ability1').addEventListener('click', () => {
    const u = gameState.selectedUnit;
    if (u && u.type.abilities[0] && !u.hasActed && u.mp >= 1) {
      audio.playSelect();
      gameState.actionState = 'ability';
      gameState.activeAbility = u.type.abilities[0];
      gameState.validMoves = [];
      gameState.attackTargets = getValidAbilityTargets(u, u.type.abilities[0].id, gameState.units, gameState.boardGrid);
    }
  });
  document.getElementById('btn-ability2').addEventListener('click', () => {
    const u = gameState.selectedUnit;
    if (u && u.type.abilities[1] && !u.hasActed && u.mp >= 1) {
      audio.playSelect();
      gameState.actionState = 'ability';
      gameState.activeAbility = u.type.abilities[1];
      gameState.validMoves = [];
      gameState.attackTargets = getValidAbilityTargets(u, u.type.abilities[1].id, gameState.units, gameState.boardGrid);
    }
  });
  document.getElementById('btn-wait').addEventListener('click', () => {
    if (gameState.selectedUnit && gameState.selectedUnit.team === 'player') {
      audio.playSelect();
      gameState.selectedUnit.exhausted = true;
      gameState.selectedUnit.hasMoved = true;
      gameState.selectedUnit.hasActed = true;
      clearSelection();
      checkTurnCompletion();
    }
  });
  document.getElementById('btn-end').addEventListener('click', () => {
    audio.playSelect();
    endPlayerPhase();
  });

  document.getElementById('endgame-title-btn').addEventListener('click', () => {
    audio.playSelect();
    document.getElementById('screen-endgame').classList.add('hidden');
    document.getElementById('screen-title').classList.remove('hidden');
    gameState.screen = 'title';
  });
  document.getElementById('endgame-next').addEventListener('click', () => {
    audio.playSelect();
    document.getElementById('screen-endgame').classList.add('hidden');
    const nextId = gameState.mission.id + 1;
    const nextMis = MISSIONS.find(m => m.id === nextId) || MISSIONS[0];
    startMission(nextMis);
  });
}

function openMissionSelect() {
  gameState.screen = 'missions';
  document.getElementById('screen-title').classList.add('hidden');
  const grid = document.getElementById('mission-grid-container');
  grid.innerHTML = '';
  MISSIONS.forEach(m => {
    const card = document.createElement('div');
    card.className = 'mission-card';
    card.innerHTML = `<h4>${m.name}</h4><p>${m.objective}</p><p style="color:#38bdf8">3 Heroes Ready</p>`;
    card.addEventListener('click', () => {
      audio.playSelect();
      document.getElementById('screen-missions').classList.add('hidden');
      startMission(m);
    });
    grid.appendChild(card);
  });
  document.getElementById('screen-missions').classList.remove('hidden');
}

function startMission(mission, isSkirmish = false) {
  gameState.screen = 'battle';
  gameState.mission = mission;
  gameState.boardGrid = mission.grid;
  gameState.turnCount = 1;
  gameState.phase = 'player';
  gameState.gameEnded = false;
  gameState.victory = false;
  clearSelection();

  gameState.units = [];
  mission.playerUnits.forEach(pu => {
    gameState.units.push(new Unit(pu.classId, 'player', pu.x, pu.y));
  });
  mission.enemyUnits.forEach(eu => {
    gameState.units.push(new Unit(eu.classId, 'enemy', eu.x, eu.y));
  });

  if (isSkirmish) {
    // Add extra random enemies
    gameState.units.push(new Unit('ash_raider', 9, 2));
    gameState.units.push(new Unit('cinder_slinger', 8, 6));
  }

  showPhaseBanner('MISSION START');
}

function clearSelection() {
  gameState.selectedUnit = null;
  gameState.validMoves = [];
  gameState.attackTargets = [];
  gameState.actionState = 'idle';
  gameState.activeAbility = null;
  document.getElementById('forecast-panel').style.display = 'none';
}

// Canvas Mouse Input
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  const cx = Math.floor((mx - offsetX) / tileSize);
  const cy = Math.floor((my - offsetY) / tileSize);

  if (cx >= 0 && cx < gridCols && cy >= 0 && cy < gridRows) {
    gameState.hoveredTile = { x: cx, y: cy };
    gameState.hoveredUnit = gameState.units.find(u => u.x === cx && u.y === cy && u.hp > 0);
  } else {
    gameState.hoveredTile = null;
    gameState.hoveredUnit = null;
  }
});

canvas.addEventListener('click', () => {
  if (gameState.screen !== 'battle' || gameState.gameEnded || gameState.phase !== 'player') return;
  const tile = gameState.hoveredTile;
  if (!tile) return;

  const clickedUnit = gameState.units.find(u => u.x === tile.x && u.y === tile.y && u.hp > 0);

  if (gameState.actionState === 'moving') {
    if (gameState.validMoves.some(m => m.x === tile.x && m.y === tile.y)) {
      audio.playMove();
      gameState.selectedUnit.x = tile.x;
      gameState.selectedUnit.y = tile.y;
      gameState.selectedUnit.hasMoved = true;
      gameState.validMoves = [];
      gameState.actionState = 'idle';
    }
  } else if (gameState.actionState === 'attacking') {
    const targetMatch = gameState.attackTargets.find(t => t.x === tile.x && t.y === tile.y);
    if (targetMatch) {
      audio.playAttack();
      const attacker = gameState.selectedUnit;
      const defender = targetMatch.unit;
      const forecast = calculateCombatForecast(attacker, defender, gameState.boardGrid);
      
      const hit = rng.float() * 100 <= forecast.hitChance;
      if (hit) {
        audio.playHit();
        const dmg = rng.range(forecast.minDmg, forecast.maxDmg);
        defender.hp -= dmg;
        showFloatingText(`-${dmg}`, tile.x * tileSize + offsetX, tile.y * tileSize + offsetY, '#ef4444');

        // Counterattack
        if (forecast.canCounter && defender.hp > 0) {
          const cDmg = forecast.counterDmg;
          attacker.hp -= cDmg;
          showFloatingText(`Counter -${cDmg}`, attacker.x * tileSize + offsetX, attacker.y * tileSize + offsetY, '#f59e0b');
        }
      } else {
        showFloatingText('MISS', tile.x * tileSize + offsetX, tile.y * tileSize + offsetY, '#94a3b8');
      }

      attacker.hasActed = true;
      attacker.exhausted = true;
      clearSelection();
      checkWinCondition();
    }
  } else if (gameState.actionState === 'ability') {
    const targetMatch = gameState.attackTargets.find(t => t.x === tile.x && t.y === tile.y);
    if (targetMatch || gameState.activeAbility.id === 'wind') {
      audio.playHeal();
      executeAbility(gameState.selectedUnit, gameState.activeAbility.id, targetMatch, gameState.units, gameState.boardGrid);
      gameState.selectedUnit.hasActed = true;
      gameState.selectedUnit.exhausted = true;
      clearSelection();
      checkWinCondition();
    }
  } else {
    if (clickedUnit && clickedUnit.team === 'player' && !clickedUnit.exhausted) {
      audio.playSelect();
      gameState.selectedUnit = clickedUnit;
      gameState.validMoves = getValidMoves(clickedUnit, gameState.boardGrid, gameState.units);
      gameState.attackTargets = [];
      gameState.actionState = 'idle';
    } else {
      clearSelection();
    }
  }
});

// Keyboard hotkeys
window.addEventListener('keydown', (e) => {
  if (gameState.screen !== 'battle' || gameState.gameEnded) return;
  const key = e.key.toLowerCase();
  if (key === 'm' && gameState.selectedUnit && !gameState.selectedUnit.hasMoved) {
    gameState.actionState = 'moving';
    gameState.validMoves = getValidMoves(gameState.selectedUnit, gameState.boardGrid, gameState.units);
  } else if (key === 'a' && gameState.selectedUnit && !gameState.selectedUnit.hasActed) {
    gameState.actionState = 'attacking';
    gameState.attackTargets = getValidAttacks(gameState.selectedUnit, gameState.boardGrid, gameState.units);
  } else if (key === '1' && gameState.selectedUnit && gameState.selectedUnit.type.abilities[0]) {
    const ab = gameState.selectedUnit.type.abilities[0];
    gameState.actionState = 'ability';
    gameState.activeAbility = ab;
    gameState.attackTargets = getValidAbilityTargets(gameState.selectedUnit, ab.id, gameState.units, gameState.boardGrid);
  } else if (key === 'w' && gameState.selectedUnit) {
    gameState.selectedUnit.exhausted = true;
    gameState.selectedUnit.hasMoved = true;
    gameState.selectedUnit.hasActed = true;
    clearSelection();
    checkTurnCompletion();
  } else if (key === 'e' || key === ' ') {
    endPlayerPhase();
  } else if (key === 'u' || e.key === 'Escape') {
    clearSelection();
  } else if (key === 'r') {
    startMission(gameState.mission);
  } else if (key === 'm' && e.shiftKey) {
    audio.toggleMute();
  }
});

function checkTurnCompletion() {
  const players = gameState.units.filter(u => u.team === 'player' && u.hp > 0);
  if (players.every(p => p.exhausted)) {
    endPlayerPhase();
  }
}

function endPlayerPhase() {
  gameState.phase = 'enemy';
  showPhaseBanner('ENEMY PHASE');
  clearSelection();

  setTimeout(() => {
    runEnemyAISequence();
  }, 1000);
}

function runEnemyAISequence() {
  if (gameState.gameEnded) return;
  const enemies = gameState.units.filter(u => u.team === 'enemy' && u.hp > 0);
  
  let i = 0;
  const executeNextEnemy = () => {
    if (i < enemies.length && !gameState.gameEnded) {
      runEnemyTurn(enemies[i], gameState.units, gameState.boardGrid);
      i++;
      setTimeout(executeNextEnemy, 400);
    } else {
      // Start new player turn
      gameState.turnCount++;
      gameState.phase = 'player';
      gameState.units.forEach(u => u.resetTurn());
      showPhaseBanner(`TURN ${gameState.turnCount}`);
      checkWinCondition();
    }
  };
  executeNextEnemy();
}

function checkWinCondition() {
  // Check player loss
  const alivePlayers = gameState.units.filter(u => u.team === 'player' && u.hp > 0);
  if (alivePlayers.length === 0) {
    triggerEndgame(false);
    return;
  }

  // Check victory condition
  const aliveEnemies = gameState.units.filter(u => u.team === 'enemy' && u.hp > 0);
  if (gameState.mission.id === 3) {
    const captain = gameState.units.find(u => u.classId === 'ash_captain');
    if (!captain || captain.hp <= 0) {
      triggerEndgame(true);
    }
  } else {
    if (aliveEnemies.length === 0) {
      triggerEndgame(true);
    }
  }
}

function triggerEndgame(victory) {
  gameState.gameEnded = true;
  gameState.victory = victory;
  audio.playVictory();

  const modal = document.getElementById('screen-endgame');
  document.getElementById('endgame-title').innerText = victory ? 'VICTORY' : 'DEFEAT';
  document.getElementById('endgame-title').style.color = victory ? '#38bdf8' : '#ef4444';
  document.getElementById('endgame-stats').innerText = victory ? 
    `Mission cleared in ${gameState.turnCount} turns! 3 Stars Earned.` : 
    `Your guard fell in battle. Press R to restart.`;
  document.getElementById('endgame-next').style.display = victory ? 'block' : 'none';
  modal.classList.remove('hidden');
}

// Main Game Loop
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState.screen === 'battle' || shotParam) {
    // Render board
    renderBoard(ctx, gameState.boardGrid, tileSize, offsetX, offsetY, gameState.selectedUnit, gameState.validMoves, gameState.attackTargets, gameState.hoveredTile, gameState.floatingTexts);

    // Render units
    gameState.units.forEach(u => {
      if (u.hp > 0) {
        const px = offsetX + u.x * tileSize;
        const py = offsetY + u.y * tileSize;
        const isActive = u === gameState.selectedUnit;
        const isHovered = u === gameState.hoveredUnit;
        u.draw(ctx, px, py, tileSize, isActive, isHovered);
      }
    });

    // Update Damage Forecast Panel if hovering attack target
    const forecastPanel = document.getElementById('forecast-panel');
    if (gameState.actionState === 'attacking' && gameState.selectedUnit && gameState.hoveredUnit && gameState.hoveredUnit.team !== gameState.selectedUnit.team) {
      const forecast = calculateCombatForecast(gameState.selectedUnit, gameState.hoveredUnit, gameState.boardGrid);
      document.getElementById('fc-hit').innerText = `${forecast.hitChance}%`;
      document.getElementById('fc-dmg').innerText = `${forecast.minDmg} - ${forecast.maxDmg}`;
      document.getElementById('fc-counter').innerText = forecast.canCounter ? `Yes (${forecast.counterDmg})` : 'No';
      document.getElementById('fc-reason').innerText = forecast.reason;
      forecastPanel.style.display = 'block';
    } else {
      forecastPanel.style.display = 'none';
    }

    updateHUD(gameState);
  }

  requestAnimationFrame(gameLoop);
}

// Initialization
initUI();

if (shotParam) {
  // Screenshot mode
  document.getElementById('screen-title').classList.add('hidden');
  gameState.screen = 'battle';
  setupScreenshotState(shotParam, gameState);
  if (shotParam === 'victory') {
    document.getElementById('screen-endgame').classList.remove('hidden');
  }
  if (shotParam === 'move') {
    document.getElementById('forecast-panel').style.display = 'block';
  }
} else {
  gameState.screen = 'title';
  document.getElementById('screen-title').classList.remove('hidden');
}

requestAnimationFrame(gameLoop);
