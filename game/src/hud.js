// HUD and UI management
import { UNIT_CLASSES } from './units.js';

export function updateHUD(state) {
  // Top bar
  document.getElementById('ui-mission-name').innerText = state.mission.name;
  document.getElementById('ui-objective').innerText = `Objective: ${state.mission.objective}`;
  document.getElementById('ui-turn-count').innerText = `Turn ${state.turnCount}`;
  document.getElementById('ui-phase-indicator').innerText = state.phase === 'player' ? 'PLAYER PHASE' : 'ENEMY PHASE';

  // Initiative turn strip
  const strip = document.getElementById('turn-strip');
  strip.innerHTML = '';
  // Sort units by initiative/speed
  const sorted = [...state.units].filter(u => u.hp > 0).sort((a, b) => b.type.spd - a.type.spd);
  sorted.forEach(u => {
    const div = document.createElement('div');
    div.className = `turn-unit ${u.team} ${u === state.activeUnit ? 'active' : ''} ${u.exhausted ? 'exhausted' : ''}`;
    div.innerText = u.type.symbol;
    div.title = `${u.type.name} (HP: ${u.hp}/${u.maxHp})`;
    strip.appendChild(div);
  });

  // Unit Card
  const card = document.getElementById('unit-card');
  const sel = state.selectedUnit || state.hoveredUnit || (state.units.length > 0 ? state.units[0] : null);
  if (sel) {
    card.style.display = 'block';
    document.getElementById('card-portrait').innerText = sel.type.symbol;
    document.getElementById('card-portrait').style.background = sel.type.color;
    document.getElementById('card-name').innerText = sel.type.name;
    document.getElementById('card-class').innerText = sel.type.role;
    
    const hpPct = Math.max(0, (sel.hp / sel.maxHp) * 100);
    document.getElementById('card-hp-bar').style.width = `${hpPct}%`;
    document.getElementById('card-hp-text').innerText = `${sel.hp} / ${sel.maxHp}`;

    const mpPct = Math.max(0, (sel.mp / sel.maxMp) * 100);
    document.getElementById('card-mp-bar').style.width = `${mpPct}%`;
    document.getElementById('card-mp-text').innerText = `${sel.mp} / ${sel.maxMp}`;

    document.getElementById('card-atk').innerText = sel.getEffectiveAtk();
    document.getElementById('card-def').innerText = sel.getEffectiveDef();
    document.getElementById('card-mov').innerText = sel.type.mov;
    document.getElementById('card-rng').innerText = sel.type.rng;

    // Update ability button texts
    const ab1 = sel.type.abilities[0];
    const ab2 = sel.type.abilities[1];
    const btnAb1 = document.getElementById('btn-ability1');
    const btnAb2 = document.getElementById('btn-ability2');
    
    if (ab1) {
      btnAb1.style.display = 'flex';
      btnAb1.innerText = `${ab1.name} [1]`;
    } else {
      btnAb1.style.display = 'none';
    }

    if (ab2) {
      btnAb2.style.display = 'flex';
      btnAb2.innerText = `${ab2.name} [2]`;
    } else {
      btnAb2.style.display = 'none';
    }
  } else {
    card.style.display = 'none';
  }
}

export function showPhaseBanner(text) {
  const banner = document.getElementById('phase-banner');
  banner.innerText = text;
  banner.classList.add('show');
  setTimeout(() => {
    banner.classList.remove('show');
  }, 1500);
}

export function showFloatingText(text, x, y, color = '#38bdf8') {
  const div = document.createElement('div');
  div.className = 'float-text';
  div.style.color = color;
  div.style.left = `${x}px`;
  div.style.top = `${y}px`;
  div.innerText = text;
  document.getElementById('game-container').appendChild(div);
  setTimeout(() => div.remove(), 1000);
}
