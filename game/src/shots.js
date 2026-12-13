// Deterministic screenshot scene setup for ?shot=...
import { MISSIONS } from './missions.js';
import { Unit } from './units.js';
import { getValidMoves, getValidAttacks } from './combat.js';
import { getValidAbilityTargets } from './abilities.js';

export function setupScreenshotState(shotName, state) {
  const mission = MISSIONS[1] || MISSIONS[0];
  state.mission = mission;
  state.boardGrid = mission.grid;
  state.turnCount = 4;
  state.phase = 'player';
  state.gameEnded = false;
  state.victory = false;
  state.floatingTexts = [];

  // Stage 5 heroes vs 7 raiders engaged around the center
  state.units = [
    new Unit('lantern_keeper', 'player', 3, 6),
    new Unit('spear_dancer', 'player', 4, 5),
    new Unit('tide_archer', 'player', 2, 7),
    new Unit('kite_runner', 'player', 5, 7),
    new Unit('drum_warden', 'player', 3, 8),
    // Raiders
    new Unit('ash_raider', 'enemy', 4, 3),
    new Unit('cinder_slinger', 'enemy', 6, 2),
    new Unit('smoke_brute', 'enemy', 5, 3),
    new Unit('ash_raider', 'enemy', 7, 4),
    new Unit('cinder_slinger', 'enemy', 8, 3),
    new Unit('smoke_brute', 'enemy', 3, 2),
    new Unit('ash_captain', 'enemy', 6, 1)
  ];

  const hero = state.units[1]; // Spear Dancer
  const keeper = state.units[0]; // Lantern Keeper

  if (shotName === 'battle') {
    state.selectedUnit = hero;
    hero.hp = 42;
    state.units[0].hp = 32;
    state.units[2].hp = 28;
    state.units[5].hp = 18;
    state.units[6].hp = 22;
    state.actionState = 'idle';
    state.floatingTexts = [
      { text: '-12', x: 4, y: 3, color: '#f87171' },
      { text: 'CRIT 18', x: 5, y: 2, color: '#fbbf24' },
      { text: 'MISS', x: 3, y: 5, color: '#94a3b8' }
    ];
  } else if (shotName === 'move') {
    state.selectedUnit = hero;
    hero.x = 3; hero.y = 4;
    state.actionState = 'attacking';
    state.validMoves = getValidMoves(hero, state.boardGrid, state.units);
    state.attackTargets = getValidAttacks(hero, state.boardGrid, state.units);
    state.hoveredUnit = state.units[5];
  } else if (shotName === 'ability') {
    state.selectedUnit = keeper;
    keeper.x = 3; keeper.y = 5;
    state.actionState = 'ability';
    const ab = { id: 'rain', name: 'Reed Arrows', cost: 2, range: 4, desc: 'AoE arrow rain target area' };
    state.activeAbility = ab;
    state.validMoves = [];
    state.attackTargets = [
      { x: 4, y: 3 }, { x: 5, y: 3 }, { x: 4, y: 4 }, { x: 5, y: 4 }
    ];
    const banner = document.getElementById('ability-banner');
    if (banner) {
      banner.innerText = 'RAIN OF REED ARROWS';
      banner.style.display = 'block';
    }
  } else if (shotName === 'victory') {
    state.units.forEach(u => {
      if (u.team === 'enemy') u.hp = 0;
    });
    state.gameEnded = true;
    state.victory = true;
    state.selectedUnit = null;
    const endgameModal = document.getElementById('screen-endgame');
    if (endgameModal) {
      endgameModal.classList.remove('hidden');
    }
  }
}
