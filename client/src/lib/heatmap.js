// Shared heatmap rendering for recruiter + strategic maps

export function scoreToColor(norm) {
  // 0=blue → 0.4=purple → 0.7=amber → 1=green
  if (norm < 0.4) {
    const t = norm / 0.4;
    return `rgb(${Math.round(59 + 108 * t)},${Math.round(130 - 9 * t)},${Math.round(246 - 100 * t)})`;
  } else if (norm < 0.7) {
    const t = (norm - 0.4) / 0.3;
    return `rgb(${Math.round(167 + 78 * t)},${Math.round(121 + 37 * t)},${Math.round(250 - 91 * t)})`;
  } else {
    const t = (norm - 0.7) / 0.3;
    return `rgb(${Math.round(245 - 211 * t)},${Math.round(158 - 2 * t)},${Math.round(11 + 82 * t)})`;
  }
}

export function drawHeatspots(ctx, map, spots, canvas) {
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!spots.length) return;

  const maxScore = Math.max(...spots.map(s => s.score), 1);
  const zoom = map.getZoom();

  spots.forEach(({ lat, lng, score, pool }) => {
    const norm = score / maxScore;
    if (norm < 0.08) return;

    const pt = map.latLngToContainerPoint(L.latLng(lat, lng));
    if (pt.x < -200 || pt.x > W + 200 || pt.y < -200 || pt.y > H + 200) return;

    const poolFactor = pool ? Math.sqrt(pool / 50000) : 1;
    const radius = Math.max(28, Math.min(160, poolFactor * 44 * (zoom / 3)));

    const col = scoreToColor(norm);
    const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
    g.addColorStop(0, col.replace('rgb(', `rgba(`).replace(')', `,${0.55 * norm})`));
    g.addColorStop(0.4, col.replace('rgb(', `rgba(`).replace(')', `,${0.32 * norm})`));
    g.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  });
}

export function syncCanvas(map, canvas, leafletEl) {
  const rect = leafletEl.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}
