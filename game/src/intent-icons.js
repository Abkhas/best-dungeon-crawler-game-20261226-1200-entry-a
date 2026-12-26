// intent-icons.js — >=32px telegraph badges over monster heads so a
// screenshot reads as tactics: chase !, cast star, slam v, lunge >>,
// flank crescent. Badge fills as the telegraph charges.
export function drawIntentIcon(ctx, m, time) {
  const x = m.x, y = m.y - m.kind.r - 34 + Math.sin(time * 4 + m.phase) * 3;
  const charge = m.telegraph || 0;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 19, 0, 7);
  ctx.fillStyle = charge > 0.55 ? '#ff5f4d' : 'rgba(8,12,28,0.92)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  const id = m.kind.id;
  if (id === 'swarm') {                        // !
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y + 1);
  } else if (id === 'caster') {                // casting star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 13, a = i * Math.PI / 5 - Math.PI / 2;
      i ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
        : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  } else if (id === 'brute') {                 // slam chevron
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 7); ctx.lineTo(x, y + 4); ctx.lineTo(x + 10, y - 7);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 10, y + 3); ctx.lineTo(x, y + 13); ctx.lineTo(x + 10, y + 3); ctx.stroke();
  } else if (id === 'lunger') {                // >> dash
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const off of [-8, 4]) {
      ctx.beginPath();
      ctx.moveTo(x + off - 5, y - 10); ctx.lineTo(x + off + 5, y); ctx.lineTo(x + off - 5, y + 10);
      ctx.stroke();
    }
  } else {                                     // stalker crescent
    ctx.beginPath(); ctx.arc(x, y, 12, 0.6, 5.7); ctx.lineTo(x + 5, y); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
