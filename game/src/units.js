// Unit definitions and procedural rendering
export const UNIT_CLASSES = {
  lantern_keeper: {
    name: 'Lantern Keeper',
    role: 'Healer / Support',
    maxHp: 45, maxMp: 3, atk: 12, def: 6, mov: 4, rng: 1, spd: 8,
    symbol: 'LK', color: '#38bdf8', secondary: '#0284c7',
    abilities: [
      { id: 'kindle', name: 'Kindle', cost: 1, range: 2, desc: 'Heal ally 15 HP' },
      { id: 'flare', name: 'Flare', cost: 2, range: 3, desc: 'Blind enemy (-20% hit)' }
    ]
  },
  spear_dancer: {
    name: 'Spear Dancer',
    role: 'Melee Striker',
    maxHp: 55, maxMp: 2, atk: 16, def: 8, mov: 5, rng: 2, spd: 9,
    symbol: 'SD', color: '#0ea5e9', secondary: '#0369a1',
    abilities: [
      { id: 'sweep', name: 'Spear Sweep', cost: 1, range: 2, desc: 'Hit adjacent enemies in arc' }
    ]
  },
  tide_archer: {
    name: 'Tide Archer',
    role: 'Ranged DPS',
    maxHp: 40, maxMp: 2, atk: 15, def: 4, mov: 4, rng: 4, spd: 10,
    symbol: 'TA', color: '#34d399', secondary: '#059669',
    abilities: [
      { id: 'rain', name: 'Reed Arrows', cost: 2, range: 4, desc: 'AoE arrow rain target area' }
    ]
  },
  kite_runner: {
    name: 'Kite Runner',
    role: 'Scout / Flanker',
    maxHp: 35, maxMp: 2, atk: 13, def: 3, mov: 6, rng: 1, spd: 12,
    symbol: 'KR', color: '#fbbf24', secondary: '#d97706',
    abilities: [
      { id: 'wind', name: 'Second Wind', cost: 1, range: 0, desc: 'Move again immediately' }
    ]
  },
  drum_warden: {
    name: 'Drum Warden',
    role: 'Tank / Buffer',
    maxHp: 70, maxMp: 2, atk: 14, def: 10, mov: 3, rng: 1, spd: 5,
    symbol: 'DW', color: '#f43f5e', secondary: '#be123c',
    abilities: [
      { id: 'beat', name: 'War Beat', cost: 2, range: 2, desc: '+4 ATK aura to nearby allies' }
    ]
  },
  // Enemies
  ash_raider: {
    name: 'Ash Raider',
    role: 'Melee Raider',
    maxHp: 45, maxMp: 1, atk: 14, def: 5, mov: 4, rng: 1, spd: 7,
    symbol: 'AR', color: '#ef4444', secondary: '#7f1d1d',
    abilities: []
  },
  cinder_slinger: {
    name: 'Cinder Slinger',
    role: 'Ranged Raider',
    maxHp: 35, maxMp: 1, atk: 13, def: 3, mov: 4, rng: 3, spd: 8,
    symbol: 'CS', color: '#f97316', secondary: '#c2410c',
    abilities: []
  },
  smoke_brute: {
    name: 'Smoke Brute',
    role: 'Heavy Brute',
    maxHp: 80, maxMp: 1, atk: 18, def: 8, mov: 3, rng: 1, spd: 4,
    symbol: 'SB', color: '#c084fc', secondary: '#7e22ce',
    abilities: [
      { id: 'slam', name: 'Smash Slam', cost: 1, range: 1, desc: 'Heavy AoE ground slam' }
    ]
  },
  ash_captain: {
    name: 'Ash Captain',
    role: 'Boss Commander',
    maxHp: 120, maxMp: 2, atk: 22, def: 10, mov: 4, rng: 2, spd: 9,
    symbol: 'AC', color: '#ef4444', secondary: '#450a0a',
    abilities: [
      { id: 'enrage', name: 'Captain Rage', cost: 2, range: 0, desc: 'Boost attack and spawn reinforcements' }
    ]
  }
};

export class Unit {
  constructor(classId, team, x, y, id) {
    this.id = id || Math.random().toString(36).substr(2, 9);
    this.classId = classId;
    this.type = UNIT_CLASSES[classId] ? UNIT_CLASSES[classId] : UNIT_CLASSES.ash_raider;
    this.team = team; // 'player' or 'enemy'
    this.x = x;
    this.y = y;
    this.hp = this.type.maxHp;
    this.maxHp = this.type.maxHp;
    this.mp = this.type.maxMp;
    this.maxMp = this.type.maxMp;
    this.hasMoved = false;
    this.hasActed = false;
    this.exhausted = false;
    this.buffs = [];
    this.facing = team === 'player' ? 'right' : 'left';
  }

  getEffectiveAtk() {
    let bonus = 0;
    this.buffs.forEach(b => { if (b.stat === 'atk') bonus += b.amount; });
    return this.type.atk + bonus;
  }

  getEffectiveDef() {
    let bonus = 0;
    this.buffs.forEach(b => { if (b.stat === 'def') bonus += b.amount; });
    return this.type.def + bonus;
  }

  resetTurn() {
    this.hasMoved = false;
    this.hasActed = false;
    this.exhausted = false;
    this.mp = this.maxMp;
    this.buffs.forEach(b => b.turns--);
    this.buffs = this.buffs.filter(b => b.turns > 0);
  }

  draw(ctx, px, py, tileSize, isActive, isHovered) {
    ctx.save();
    ctx.translate(px + tileSize / 2, py + tileSize / 2);

    let yOffset = 0;
    if (isActive) {
      yOffset = Math.sin(Date.now() / 150) * 4;
      ctx.beginPath();
      ctx.arc(0, tileSize / 2 - 2, tileSize * 0.44, 0, Math.PI * 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fill();
    } else if (isHovered) {
      ctx.beginPath();
      ctx.arc(0, tileSize / 2 - 2, tileSize * 0.44, 0, Math.PI * 2);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    ctx.translate(0, yOffset);

    // Soft shadow ellipse
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.ellipse(0, tileSize / 2 - 5, tileSize * 0.35, tileSize * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Team base ring under feet
    ctx.strokeStyle = this.team === 'player' ? '#0ea5e9' : '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, tileSize / 2 - 8, tileSize * 0.3, tileSize * 0.12, 0, 0, Math.PI * 2);
    ctx.stroke();

    const primaryColor = this.type.color;
    const secondaryColor = this.type.secondary;
    const isPlayer = this.team === 'player';

    // Cloak / Robe body
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(14, 8);
    ctx.lineTo(isPlayer ? 18 : -18, 26);
    ctx.lineTo(isPlayer ? -18 : 18, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Torso armor / tunic
    ctx.fillStyle = secondaryColor;
    ctx.fillRect(-10, -6, 20, 18);
    ctx.strokeRect(-10, -6, 20, 18);

    // Head (skin tone)
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Class specific hat, hood & distinct weapon
    if (this.classId === 'lantern_keeper') {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(-11, -14);
      ctx.lineTo(11, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -24);
      ctx.lineTo(14, 22);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(14, -24, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (this.classId === 'spear_dancer') {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-10, -20, 20, 4);

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(16, -30);
      ctx.lineTo(-12, 24);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(16, -34);
      ctx.lineTo(20, -26);
      ctx.lineTo(12, -26);
      ctx.closePath();
      ctx.fill();
    } else if (this.classId === 'tide_archer') {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, -16, 10, Math.PI, 0);
      ctx.fill();

      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-14, 2, 14, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.lineTo(10, 2);
      ctx.stroke();
    } else if (this.classId === 'kite_runner') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -10); ctx.lineTo(12, 10);
      ctx.moveTo(-12, 10); ctx.lineTo(12, -10);
      ctx.stroke();
    } else if (this.classId === 'drum_warden') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, -16, 11, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = '#9a3412';
      ctx.fillRect(-16, -2, 32, 22);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(-16, -2, 32, 22);
    } else if (this.classId === 'ash_raider') {
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -20); ctx.lineTo(14, 18);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(14, -22); ctx.lineTo(22, -18); ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
    } else if (this.classId === 'cinder_slinger') {
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(-9, -18, 18, 6);

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(14, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.classId === 'smoke_brute') {
      ctx.fillStyle = '#581c87';
      ctx.fillRect(-13, -20, 26, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(12, -26, 6, 44);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(15, -26, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.classId === 'ash_captain') {
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(-18, -30);
      ctx.lineTo(-6, -20);
      ctx.lineTo(6, -20);
      ctx.lineTo(18, -30);
      ctx.lineTo(12, -16);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(16, -22);
      ctx.lineTo(16, 22);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, -14, 10, Math.PI, 0);
      ctx.fill();
    }

    if (this.exhausted) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(-20, -30, 40, 56);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DONE', 0, 4);
    }

    // Thick prominent HP bar above unit
    const barW = 42;
    const barH = 6;
    const hpPct = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(-barW / 2 - 2, -tileSize / 2, barW + 4, barH + 4);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-barW / 2 - 2, -tileSize / 2, barW + 4, barH + 4);

    ctx.fillStyle = this.team === 'player' ? '#22c55e' : '#ef4444';
    ctx.fillRect(-barW / 2, -tileSize / 2 + 2, barW * hpPct, barH);

    ctx.restore();
  }
}
