// Combat and pathfinding calculations
import { TERRAIN } from './board-render.js';

export function getManhattanDistance(x1, y1, x2, y2) {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

// Breadth-First Search for valid movement tiles
export function getValidMoves(unit, boardGrid, units) {
  const rows = boardGrid.length;
  const cols = boardGrid[0].length;
  const maxMov = unit.type.mov;
  const visited = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0, path: [] }];
  
  visited.set(`${unit.x},${unit.y}`, 0);
  const valid = [];

  while (queue.length > 0) {
    const { x, y, cost } = queue.shift();
    if (cost > 0) {
      valid.push({ x, y });
    }

    const neighbors = [
      { x: x + 1, y }, { x: x - 1, y },
      { x, y: y + 1 }, { x, y: y - 1 }
    ];

    for (const n of neighbors) {
      if (n.x < 0 || n.x >= cols || n.y < 0 || n.y >= rows) continue;
      const tileType = boardGrid[n.y][n.x] || 'PLAZA';
      const terr = TERRAIN[tileType] || TERRAIN.PLAZA;
      if (terr.impassable) continue;

      // Check if another unit is occupying this tile
      const occupant = units.find(u => u.x === n.x && u.y === n.y && u.hp > 0);
      if (occupant && occupant !== unit) continue;

      const stepCost = terr.moveCost;
      const newCost = cost + stepCost;

      if (newCost <= maxMov) {
        const key = `${n.x},${n.y}`;
        if (!visited.has(key) || visited.get(key) > newCost) {
          visited.set(key, newCost);
          queue.push({ x: n.x, y: n.y, cost: newCost });
        }
      }
    }
  }

  return valid;
}

// Get valid attack targets within range
export function getValidAttacks(unit, boardGrid, units) {
  const range = unit.type.rng;
  const targets = [];
  units.forEach(u => {
    if (u.team !== unit.team && u.hp > 0) {
      const dist = getManhattanDistance(unit.x, unit.y, u.x, u.y);
      if (dist <= range) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    }
  });
  return targets;
}

// Calculate combat forecast between attacker and defender
export function calculateCombatForecast(attacker, defender, boardGrid) {
  let hitChance = 80; // base hit %
  const dist = getManhattanDistance(attacker.x, attacker.y, defender.x, defender.y);
  
  // Terrain cover check for defender
  const defTile = boardGrid[defender.y][defender.x] || 'PLAZA';
  const defTerr = TERRAIN[defTile] || TERRAIN.PLAZA;
  let coverBonus = defTerr.cover || 0;
  hitChance -= Math.round(coverBonus * 100);

  // High ground check
  const atkTile = boardGrid[attacker.y][attacker.x] || 'PLAZA';
  const atkTerr = TERRAIN[atkTile] || TERRAIN.PLAZA;
  let reason = 'Base accuracy';
  if (atkTerr.highGround && !defTerr.highGround) {
    hitChance += 15;
    reason = 'High Ground (+15%)';
  } else if (coverBonus > 0) {
    reason = `Terrain Cover (-${Math.round(coverBonus * 100)}%)`;
  }

  hitChance = Math.max(10, Math.min(95, hitChance));

  // Damage estimation
  const atkPower = attacker.getEffectiveAtk();
  const defPower = defender.getEffectiveDef();
  const baseDmg = Math.max(4, atkPower - Math.round(defPower * 0.5));
  const minDmg = Math.round(baseDmg * 0.8);
  const maxDmg = Math.round(baseDmg * 1.2);

  // Counterattack check
  const canCounter = dist <= (defender.type.rng || 1);
  let counterDmg = 0;
  if (canCounter) {
    const cAtk = defender.getEffectiveAtk();
    const cDef = attacker.getEffectiveDef();
    counterDmg = Math.max(2, Math.round((cAtk - Math.round(cDef * 0.5)) * 0.7));
  }

  return {
    hitChance,
    minDmg,
    maxDmg,
    canCounter,
    counterDmg,
    reason
  };
}
