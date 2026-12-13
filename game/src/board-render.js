// Board and terrain rendering
export const TERRAIN = {
  PLAZA: { name: 'Plaza Stone', moveCost: 1, cover: 0, defense: 0, color: '#1e293b', border: '#334155' },
  STALL: { name: 'Market Stall', moveCost: 99, cover: 0.3, defense: 2, color: '#334155', border: '#64748b', impassable: true },
  LANTERN: { name: 'Lantern Post', moveCost: 1, cover: 0.1, defense: 1, color: '#1e293b', border: '#fbbf24', aura: true },
  WATER: { name: 'Canal Water', moveCost: 99, cover: 0, defense: 0, color: '#0369a1', border: '#38bdf8', impassable: true, water: true },
  BRIDGE: { name: 'Bridge', moveCost: 1, cover: 0, defense: 0, color: '#7c2d12', border: '#ea580c' },
  ROOF: { name: 'Rooftop', moveCost: 1, cover: 0.2, defense: 1, highGround: true, color: '#334155', border: '#94a3b8' },
  GARDEN: { name: 'Spice Garden', moveCost: 1, cover: 0, defense: 0, heal: 5, color: '#14532d', border: '#4ade80' },
  CRATE: { name: 'Crate Stack', moveCost: 99, cover: 0.25, defense: 2, color: '#78350f', border: '#f59e0b', destructible: true },
  SAND: { name: 'Sand Shore', moveCost: 1.5, cover: 0, defense: 0, color: '#57534e', border: '#d6d3d1' },
  PALM: { name: 'Palm Grove', moveCost: 1, cover: 0.2, defense: 1, color: '#065f46', border: '#34d399' },
  BRAZIER: { name: 'Ember Brazier', moveCost: 1, cover: 0, defense: 0, hazard: 5, color: '#7f1d1d', border: '#f87171' }
};

export function renderBoard(ctx, boardGrid, tileSize, offsetX, offsetY, selectedUnit, validMoves, attackTargets, hoveredTile, floatingTexts = []) {
  const rows = boardGrid.length;
  const cols = boardGrid[0].length;
  const boardWidth = cols * tileSize;
  const boardHeight = rows * tileSize;

  // Dusk gradient backdrop around board
  ctx.save();
  const duskGrad = ctx.createLinearGradient(offsetX, offsetY, offsetX, offsetY + boardHeight);
  duskGrad.addColorStop(0, 'rgba(15, 23, 42, 0.96)');
  duskGrad.addColorStop(1, 'rgba(30, 27, 75, 0.92)');
  ctx.fillStyle = duskGrad;
  ctx.fillRect(offsetX - 24, offsetY - 24, boardWidth + 48, boardHeight + 48);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX - 24, offsetY - 24, boardWidth + 48, boardHeight + 48);
  ctx.restore();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tileType = boardGrid[r][c] || 'PLAZA';
      const terr = TERRAIN[tileType] || TERRAIN.PLAZA;
      const px = offsetX + c * tileSize;
      const py = offsetY + r * tileSize;

      // Tile fill
      ctx.fillStyle = terr.color;
      ctx.fillRect(px, py, tileSize, tileSize);

      // Tile border / bevel
      ctx.strokeStyle = terr.border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, tileSize, tileSize);

      // Rich Terrain Details & Night Market Juice
      if (terr.water) {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px + 2, py + 2, tileSize - 4, tileSize - 4);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 8, py + 16); ctx.quadraticCurveTo(px + tileSize / 2, py + 22, px + tileSize - 8, py + 16);
        ctx.moveTo(px + 8, py + 42); ctx.quadraticCurveTo(px + tileSize / 2, py + 48, px + tileSize - 8, py + 42);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 20, py + 24, 2, 0, Math.PI * 2);
        ctx.arc(px + 44, py + 40, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (tileType === 'BRIDGE') {
        ctx.fillStyle = '#9a3412';
        ctx.fillRect(px + 3, py + 3, tileSize - 6, tileSize - 6);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 3, py + 16); ctx.lineTo(px + tileSize - 3, py + 16);
        ctx.moveTo(px + 3, py + 32); ctx.lineTo(px + tileSize - 3, py + 32);
        ctx.moveTo(px + 3, py + 48); ctx.lineTo(px + tileSize - 3, py + 48);
        ctx.stroke();
      } else if (tileType === 'STALL') {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(px + 2, py + 2, tileSize - 4, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 10, py + 2, 10, 16);
        ctx.fillRect(px + 34, py + 2, 10, 16);

        ctx.fillStyle = '#78350f';
        ctx.fillRect(px + 6, py + 20, tileSize - 12, tileSize - 22);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 6, py + 20, tileSize - 12, tileSize - 22);
      } else if (tileType === 'LANTERN') {
        const cxCenter = px + tileSize / 2;
        const cyCenter = py + tileSize / 2;
        const grad = ctx.createRadialGradient(cxCenter, cyCenter, 2, cxCenter, cyCenter, tileSize * 0.95);
        grad.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(px, py, tileSize, tileSize);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cxCenter - 3, py + 10, 6, tileSize - 10);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cxCenter, py + 16, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (tileType === 'GARDEN') {
        ctx.fillStyle = '#166534';
        ctx.fillRect(px + 3, py + 3, tileSize - 6, tileSize - 6);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(px + 18, py + 20, 6, 0, Math.PI * 2);
        ctx.arc(px + 46, py + 44, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px + 18, py + 20, 2.5, 0, Math.PI * 2);
        ctx.arc(px + 46, py + 44, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (tileType === 'ROOF') {
        ctx.fillStyle = '#475569';
        ctx.fillRect(px + 3, py + 3, tileSize - 6, tileSize - 6);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px + 3, py + 16); ctx.lineTo(px + tileSize - 3, py + 16);
        ctx.moveTo(px + 3, py + 32); ctx.lineTo(px + tileSize - 3, py + 32);
        ctx.moveTo(px + 3, py + 48); ctx.lineTo(px + tileSize - 3, py + 48);
        ctx.stroke();
      } else if (tileType === 'CRATE') {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(px + 6, py + 6, tileSize - 12, tileSize - 12);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 6, py + 6, tileSize - 12, tileSize - 12);
        ctx.beginPath();
        ctx.moveTo(px + 6, py + 6); ctx.lineTo(px + tileSize - 6, py + tileSize - 6);
        ctx.moveTo(px + tileSize - 6, py + 6); ctx.lineTo(px + 6, py + tileSize - 6);
        ctx.stroke();
      } else if (tileType === 'BRAZIER') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.beginPath();
        ctx.arc(px + tileSize / 2, py + tileSize / 2, tileSize * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(px + tileSize / 2, py + tileSize / 2, 12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 4, py + 4, tileSize - 8, tileSize - 8);
      }

      // Valid movement highlight (bright blue)
      if (validMoves && validMoves.some(m => m.x === c && m.y === r)) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fillRect(px + 2, py + 2, tileSize - 4, tileSize - 4);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 2, py + 2, tileSize - 4, tileSize - 4);
      }

      // Valid attack/target highlight (bright red/orange)
      if (attackTargets && attackTargets.some(t => t.x === c && t.y === r)) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.fillRect(px + 2, py + 2, tileSize - 4, tileSize - 4);
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 2, py + 2, tileSize - 4, tileSize - 4);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 8, py + 8); ctx.lineTo(px + 16, py + 8);
        ctx.moveTo(px + tileSize - 8, py + 8); ctx.lineTo(px + tileSize - 16, py + 8);
        ctx.moveTo(px + 8, py + tileSize - 8); ctx.lineTo(px + 16, py + tileSize - 8);
        ctx.moveTo(px + tileSize - 8, py + tileSize - 8); ctx.lineTo(px + tileSize - 16, py + tileSize - 8);
        ctx.stroke();
      }

      // Hovered tile highlight
      if (hoveredTile && hoveredTile.x === c && hoveredTile.y === r) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(px, py, tileSize, tileSize);
      }
    }
  }

  // Draw floating text (damage numbers, CRIT, MISS) directly on canvas for screenshots/gameplay
  if (floatingTexts && floatingTexts.length > 0) {
    ctx.save();
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    floatingTexts.forEach(ft => {
      const fpx = offsetX + ft.x * tileSize + tileSize / 2;
      const fpy = offsetY + ft.y * tileSize;
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillText(ft.text, fpx + 2, fpy + 2);
      ctx.fillStyle = ft.color || '#38bdf8';
      ctx.fillText(ft.text, fpx, fpy);
    });
    ctx.restore();
  }

  // Draw dotted movement path if selectedUnit exists and hoveredTile or target exists in validMoves
  if (selectedUnit && hoveredTile && validMoves && validMoves.some(m => m.x === hoveredTile.x && m.y === hoveredTile.y)) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(offsetX + selectedUnit.x * tileSize + tileSize / 2, offsetY + selectedUnit.y * tileSize + tileSize / 2);
    ctx.lineTo(offsetX + hoveredTile.x * tileSize + tileSize / 2, offsetY + hoveredTile.y * tileSize + tileSize / 2);
    ctx.stroke();
    ctx.restore();
  }

  // Floating ambient warm embers and string lanterns around board edge
  ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
  for (let i = 0; i < 16; i++) {
    const ex = offsetX + ((Math.sin(Date.now() / 800 + i * 1.3) + 1) * 0.5) * boardWidth;
    const ey = offsetY + ((Math.cos(Date.now() / 600 + i * 1.7) + 1) * 0.5) * boardHeight;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
