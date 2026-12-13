// Enemy AI behavior logic
import { getValidMoves, getValidAttacks, getManhattanDistance } from './combat.js';

export function runEnemyTurn(enemy, units, boardGrid) {
  if (enemy.hp <= 0 || enemy.exhausted) return;

  // 1. Find all player targets
  const players = units.filter(u => u.team === 'player' && u.hp > 0);
  if (players.length === 0) return;

  // Find closest player target
  let closest = players[0];
  let minDst = getManhattanDistance(enemy.x, enemy.y, closest.x, closest.y);
  players.forEach(p => {
    const d = getManhattanDistance(enemy.x, enemy.y, p.x, p.y);
    if (d < minDst) {
      minDst = d;
      closest = p;
    }
  });

  // 2. Check if already in attack range
  const attacks = getValidAttacks(enemy, boardGrid, units);
  if (attacks.length > 0) {
    // Attack closest player
    const target = attacks.sort((a, b) => a.unit.hp - b.unit.hp)[0].unit;
    const dmg = Math.max(5, enemy.getEffectiveAtk() - Math.round(target.getEffectiveDef() * 0.5));
    target.hp -= dmg;
    enemy.hasMoved = true;
    enemy.hasActed = true;
    enemy.exhausted = true;
    return { action: 'attack', attacker: enemy, target, dmg };
  }

  // 3. Move closer to target using valid moves
  const validMoves = getValidMoves(enemy, boardGrid, units);
  if (validMoves.length > 0 && !enemy.hasMoved) {
    // Pick move tile closest to target
    let bestTile = validMoves[0];
    let bestDst = getManhattanDistance(bestTile.x, bestTile.y, closest.x, closest.y);
    validMoves.forEach(m => {
      const d = getManhattanDistance(m.x, m.y, closest.x, closest.y);
      if (d < bestDst) {
        bestDst = d;
        bestTile = m;
      }
    });

    enemy.x = bestTile.x;
    enemy.y = bestTile.y;
    enemy.hasMoved = true;

    // Check attacks after move
    const newAttacks = getValidAttacks(enemy, boardGrid, units);
    if (newAttacks.length > 0) {
      const target = newAttacks[0].unit;
      const dmg = Math.max(5, enemy.getEffectiveAtk() - Math.round(target.getEffectiveDef() * 0.5));
      target.hp -= dmg;
      enemy.hasActed = true;
      enemy.exhausted = true;
      return { action: 'attack', attacker: enemy, target, dmg };
    }
  }

  enemy.exhausted = true;
}
