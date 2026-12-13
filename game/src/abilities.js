// Class abilities implementation
import { getManhattanDistance } from './combat.js';

export function getValidAbilityTargets(unit, abilityId, units, boardGrid) {
  const targets = [];
  const range = abilityId === 'kindle' ? 2 : abilityId === 'flare' ? 3 : abilityId === 'rain' ? 4 : abilityId === 'beat' ? 2 : 1;

  if (abilityId === 'kindle') {
    // Heal ally
    units.forEach(u => {
      if (u.team === unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= range) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    });
  } else if (abilityId === 'flare' || abilityId === 'rain') {
    // Enemy target area
    units.forEach(u => {
      if (u.team !== unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= range) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    });
  } else if (abilityId === 'beat') {
    // AoE buff allies around warden
    units.forEach(u => {
      if (u.team === unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= range) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    });
  } else if (abilityId === 'sweep') {
    // Melee arc adjacent enemies
    units.forEach(u => {
      if (u.team !== unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= 1) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    });
  } else if (abilityId === 'wind') {
    // Self target
    targets.push({ x: unit.x, y: unit.y, unit });
  } else if (abilityId === 'slam') {
    // Adjacent enemies
    units.forEach(u => {
      if (u.team !== unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= 1) {
        targets.push({ x: u.x, y: u.y, unit: u });
      }
    });
  }
  return targets;
}

export function executeAbility(unit, abilityId, target, units, boardGrid) {
  if (unit.mp < 1) return false;
  unit.mp--;

  if (abilityId === 'kindle' && target && target.unit) {
    target.unit.hp = Math.min(target.unit.maxHp, target.unit.hp + 20);
    return true;
  } else if (abilityId === 'flare' && target && target.unit) {
    target.unit.buffs.push({ stat: 'atk', amount: -4, turns: 2 });
    return true;
  } else if (abilityId === 'rain' && target) {
    // AoE damage around target tile
    units.forEach(u => {
      if (u.team !== unit.team && u.hp > 0 && getManhattanDistance(target.x, target.y, u.x, u.y) <= 1) {
        u.hp -= 12;
      }
    });
    return true;
  } else if (abilityId === 'wind') {
    unit.hasMoved = false; // refresh move
    return true;
  } else if (abilityId === 'beat') {
    units.forEach(u => {
      if (u.team === unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= 2) {
        u.buffs.push({ stat: 'atk', amount: 5, turns: 2 });
      }
    });
    return true;
  } else if (abilityId === 'sweep' || abilityId === 'slam') {
    units.forEach(u => {
      if (u.team !== unit.team && u.hp > 0 && getManhattanDistance(unit.x, unit.y, u.x, u.y) <= 1) {
        u.hp -= 16;
      }
    });
    return true;
  }
  return false;
}
