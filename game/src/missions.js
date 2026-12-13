// Mission definitions and skirmish mode
import { Unit } from './units.js';

export const MISSIONS = [
  {
    id: 1,
    name: 'Mission 1: The Lantern Gate',
    objective: 'Rout all raiders',
    grid: [
      ['PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'STALL', 'STALL', 'PLAZA', 'WATER', 'WATER', 'WATER', 'WATER', 'PLAZA', 'STALL', 'STALL', 'PLAZA'],
      ['LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'BRIDGE', 'BRIDGE', 'BRIDGE', 'BRIDGE', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN'],
      ['PLAZA', 'CRATE', 'PLAZA', 'GARDEN', 'PLAZA', 'ROOF', 'ROOF', 'PLAZA', 'GARDEN', 'PLAZA', 'CRATE', 'PLAZA'],
      ['PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'ROOF', 'ROOF', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'STALL', 'STALL', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'STALL', 'STALL', 'PLAZA'],
      ['LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'GARDEN', 'PLAZA', 'PLAZA', 'GARDEN', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN'],
      ['PLAZA', 'CRATE', 'CRATE', 'PLAZA', 'PLAZA', 'CRATE', 'CRATE', 'PLAZA', 'PLAZA', 'CRATE', 'CRATE', 'PLAZA'],
      ['PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA']
    ],
    playerUnits: [
      { classId: 'lantern_keeper', x: 2, y: 7 },
      { classId: 'spear_dancer', x: 3, y: 7 },
      { classId: 'tide_archer', x: 4, y: 7 },
      { classId: 'kite_runner', x: 5, y: 7 },
      { classId: 'drum_warden', x: 3, y: 8 }
    ],
    enemyUnits: [
      { classId: 'ash_raider', x: 3, y: 1 },
      { classId: 'cinder_slinger', x: 8, y: 1 },
      { classId: 'ash_raider', x: 5, y: 2 }
    ]
  },
  {
    id: 2,
    name: 'Mission 2: Canal Market Skirmish',
    objective: 'Defeat all Ashen Raiders across the bridge',
    grid: [
      ['WATER', 'WATER', 'WATER', 'WATER', 'BRIDGE', 'BRIDGE', 'WATER', 'WATER', 'WATER', 'WATER', 'WATER', 'WATER'],
      ['PLAZA', 'STALL', 'PLAZA', 'PLAZA', 'BRIDGE', 'BRIDGE', 'PLAZA', 'PLAZA', 'STALL', 'PLAZA', 'PLAZA', 'PLAZA'],
      ['LANTERN', 'PLAZA', 'ROOF', 'ROOF', 'PLAZA', 'PLAZA', 'ROOF', 'ROOF', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'PLAZA', 'ROOF', 'ROOF', 'GARDEN', 'GARDEN', 'ROOF', 'ROOF', 'PLAZA', 'PLAZA', 'CRATE', 'PLAZA'],
      ['WATER', 'WATER', 'BRIDGE', 'BRIDGE', 'PLAZA', 'PLAZA', 'BRIDGE', 'BRIDGE', 'WATER', 'WATER', 'WATER', 'WATER'],
      ['PLAZA', 'CRATE', 'PLAZA', 'PLAZA', 'STALL', 'STALL', 'PLAZA', 'PLAZA', 'CRATE', 'PLAZA', 'STALL', 'PLAZA'],
      ['LANTERN', 'PLAZA', 'GARDEN', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'GARDEN', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'PLAZA', 'PLAZA', 'CRATE', 'CRATE', 'CRATE', 'CRATE', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA']
    ],
    playerUnits: [
      { classId: 'lantern_keeper', x: 2, y: 7 },
      { classId: 'spear_dancer', x: 3, y: 7 },
      { classId: 'tide_archer', x: 4, y: 8 },
      { classId: 'kite_runner', x: 5, y: 8 },
      { classId: 'drum_warden', x: 3, y: 6 }
    ],
    enemyUnits: [
      { classId: 'ash_raider', x: 4, y: 1 },
      { classId: 'cinder_slinger', x: 7, y: 1 },
      { classId: 'smoke_brute', x: 5, y: 2 },
      { classId: 'ash_raider', x: 2, y: 2 }
    ]
  },
  {
    id: 3,
    name: 'Mission 3: The Great Lantern Sanctum',
    objective: 'Defeat the Ash Captain',
    grid: [
      ['ROOF', 'ROOF', 'ROOF', 'LANTERN', 'BRIDGE', 'BRIDGE', 'LANTERN', 'ROOF', 'ROOF', 'ROOF', 'ROOF', 'ROOF'],
      ['ROOF', 'ROOF', 'PLAZA', 'PLAZA', 'BRIDGE', 'BRIDGE', 'PLAZA', 'PLAZA', 'ROOF', 'ROOF', 'ROOF', 'ROOF'],
      ['LANTERN', 'PLAZA', 'STALL', 'STALL', 'PLAZA', 'PLAZA', 'STALL', 'STALL', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'PLAZA', 'GARDEN', 'GARDEN', 'CRATE', 'CRATE', 'GARDEN', 'GARDEN', 'PLAZA', 'PLAZA', 'CRATE', 'PLAZA'],
      ['WATER', 'WATER', 'BRIDGE', 'BRIDGE', 'PLAZA', 'PLAZA', 'BRIDGE', 'BRIDGE', 'WATER', 'WATER', 'WATER', 'WATER'],
      ['PLAZA', 'STALL', 'PLAZA', 'PLAZA', 'STALL', 'STALL', 'PLAZA', 'PLAZA', 'STALL', 'PLAZA', 'STALL', 'PLAZA'],
      ['LANTERN', 'PLAZA', 'GARDEN', 'PLAZA', 'BRAZIER', 'BRAZIER', 'PLAZA', 'GARDEN', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA'],
      ['PLAZA', 'CRATE', 'CRATE', 'PLAZA', 'PLAZA', 'PLAZA', 'CRATE', 'CRATE', 'PLAZA', 'CRATE', 'CRATE', 'PLAZA'],
      ['PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'LANTERN', 'LANTERN', 'PLAZA', 'PLAZA', 'LANTERN', 'PLAZA', 'PLAZA', 'PLAZA']
    ],
    playerUnits: [
      { classId: 'lantern_keeper', x: 2, y: 7 },
      { classId: 'spear_dancer', x: 3, y: 7 },
      { classId: 'tide_archer', x: 4, y: 8 },
      { classId: 'kite_runner', x: 5, y: 8 },
      { classId: 'drum_warden', x: 3, y: 8 }
    ],
    enemyUnits: [
      { classId: 'ash_captain', x: 5, y: 0 },
      { classId: 'smoke_brute', x: 4, y: 1 },
      { classId: 'cinder_slinger', x: 7, y: 1 },
      { classId: 'ash_raider', x: 2, y: 2 },
      { classId: 'ash_raider', x: 8, y: 2 }
    ]
  }
];
