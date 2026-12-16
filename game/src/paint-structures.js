// paint-structures.js — scenery and built things: wreck, dome, vents,
// coral, ruins. Same contract as the creature painters: draw around the
// origin, animate only from `t` + `phase` so both panels stay identical.

function glowDot(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintCoral(ctx, e, t, phase) {
  ctx.lineCap = 'round';
  const branches = [
    [0, 34, -4, -38, 13], [-6, 10, -34, -26, 9], [4, 6, 32, -30, 9],
    [-16, -8, -44, -34, 6], [16, -10, 44, -38, 6], [0, -16, -12, -48, 6],
    [6, -18, 18, -50, 6],
  ];
  for (const [x1, y1, x2, y2, w] of branches) {
    ctx.strokeStyle = e.c; ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + Math.sin(phase + x2) * 5, (y1 + y2) / 2, x2, y2);
    ctx.stroke();
    ctx.fillStyle = e.c2 || e.c;
    ctx.beginPath(); ctx.arc(x2, y2, w * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = e.c;
  ctx.beginPath(); ctx.ellipse(0, 36, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
}

export function paintKelp(ctx, e, t, phase) {
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(t * 1.3 + phase + i * 0.9) * 12;
    ctx.strokeStyle = e.c;
    ctx.lineWidth = 9 - Math.abs(i) * 1.6;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(i * 13, 0);
    ctx.bezierCurveTo(i * 13 + sway * 0.4, -55, i * 16 - sway * 0.5, -105, i * 18 + sway, -148 + Math.abs(i) * 14);
    ctx.stroke();
    // leaf blades
    ctx.fillStyle = e.c;
    for (let j = 0; j < 4; j++) {
      const y = -34 - j * 30;
      const x = i * 14 + Math.sin(t * 1.3 + phase + i + j) * 8;
      ctx.save(); ctx.translate(x, y); ctx.rotate((j % 2 ? 1 : -1) * 0.7);
      ctx.beginPath(); ctx.ellipse(13, 0, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function paintRock(ctx, e) {
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-52, 16);
  ctx.lineTo(-38, -12); ctx.lineTo(-14, -26); ctx.lineTo(16, -20);
  ctx.lineTo(42, -6); ctx.lineTo(54, 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(-38, -12); ctx.lineTo(-14, -26); ctx.lineTo(16, -20);
  ctx.lineTo(4, -4); ctx.lineTo(-24, -2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-4, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(30, 10); ctx.stroke();
}

export function paintVent(ctx, e, t, phase) {
  // black-smoker chimney; origin at its base
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-26, -70); ctx.lineTo(-15, -118); ctx.lineTo(10, -126);
  ctx.lineTo(22, -72); ctx.lineTo(40, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(-26, -70); ctx.lineTo(-15, -118); ctx.lineTo(-2, -122);
  ctx.lineTo(-8, -60); ctx.lineTo(-16, 0); ctx.lineTo(-42, 0);
  ctx.closePath(); ctx.fill();
  // glowing cracks + mouth
  ctx.strokeStyle = e.glow; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.globalAlpha = 0.85 + Math.sin(t * 3 + phase) * 0.15;
  ctx.beginPath(); ctx.moveTo(-6, -112); ctx.lineTo(2, -78); ctx.lineTo(-4, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -96); ctx.lineTo(18, -58); ctx.stroke();
  ctx.globalAlpha = 1;
  glowDot(ctx, 0, -122, 40, e.glow, 0.55);
  ctx.fillStyle = e.glow;
  ctx.beginPath(); ctx.ellipse(0, -122, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  // smoke plume
  for (let i = 0; i < 7; i++) {
    const rise = ((t * 26 + i * 34 + phase * 40) % 150);
    const x = Math.sin(rise * 0.05 + phase) * 12 + rise * 0.12;
    ctx.fillStyle = 'rgba(18,20,26,' + (0.5 * (1 - rise / 150)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, -128 - rise, 9 + rise * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintTubeWorms(ctx, e, t, phase) {
  for (let i = 0; i < 11; i++) {
    const x = -42 + i * 8.4;
    const h = 34 + ((i * 37) % 26);
    const sway = Math.sin(t * 1.9 + phase + i * 0.8) * 3;
    ctx.strokeStyle = e.c; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.quadraticCurveTo(x + sway * 0.5, 18 - h * 0.6, x + sway, 18 - h);
    ctx.stroke();
    ctx.fillStyle = e.c2;
    ctx.beginPath();
    ctx.ellipse(x + sway, 14 - h, 6.5, 8.5, sway * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(x + sway - 2, 10 - h, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintCrystal(ctx, e, t, phase) {
  glowDot(ctx, 0, -12, 44, e.c, 0.35 + Math.sin(t * 2 + phase) * 0.08);
  const shards = [[0, -52, 15], [-24, -34, 11], [24, -38, 12], [-40, -18, 8], [40, -20, 8]];
  for (const [x, top, w] of shards) {
    const g = ctx.createLinearGradient(x, top, x, 18);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, e.c); g.addColorStop(1, e.c);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w, 18);
    ctx.lineTo(x - w * 0.55, top + 16);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w * 0.55, top + 16);
    ctx.lineTo(x + w, 18);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, 18); ctx.stroke();
  }
}

export function paintShell(ctx, e) {
  const g = ctx.createRadialGradient(-8, -12, 4, 0, 0, 36);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, e.c); g.addColorStop(1, e.c2 || e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.bezierCurveTo(-38, 14, -42, -22, -18, -32);
  ctx.bezierCurveTo(-6, -38, 8, -38, 20, -30);
  ctx.bezierCurveTo(42, -18, 36, 14, 0, 20);
  ctx.fill();
  ctx.strokeStyle = e.c2 || 'rgba(120,70,60,0.5)'; ctx.lineWidth = 2.6;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(i * 9, -6, i * 11, -30 + Math.abs(i) * 4);
    ctx.stroke();
  }
  ctx.fillStyle = e.c2 || e.c;
  ctx.beginPath(); ctx.ellipse(0, 18, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
}

export function paintBubbleVent(ctx, e, t, phase) {
  const n = e.count || 6;
  for (let i = 0; i < n; i++) {
    const rise = ((t * 34 + i * (170 / n) + phase * 30) % 170);
    const x = Math.sin(rise * 0.06 + phase + i * 1.7) * 10 + (i % 3 - 1) * 7;
    const r = 3.5 + (i % 4) * 1.6 + rise * 0.012;
    ctx.strokeStyle = 'rgba(220,245,255,0.85)';
    ctx.fillStyle = 'rgba(190,230,255,0.20)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, -rise, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(x - r * 0.35, -rise - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,30,38,0.9)';
  ctx.beginPath(); ctx.ellipse(0, 8, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
}

export function paintShipHull(ctx, e) {
  // origin amidships at the waterline of the wreck; hull spans ±185
  const g = ctx.createLinearGradient(0, -70, 0, 60);
  g.addColorStop(0, e.c); g.addColorStop(1, e.c2 || e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-185, -58);
  ctx.lineTo(150, -58);
  ctx.quadraticCurveTo(196, -52, 188, -18);
  ctx.quadraticCurveTo(170, 34, 90, 52);
  ctx.lineTo(-110, 52);
  ctx.quadraticCurveTo(-172, 40, -185, -58);
  ctx.fill();
  // deck + bulwark
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(-185, -70, 352, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = -176; x < 165; x += 24) ctx.fillRect(x, -70, 3, 14);
  // stern castle
  ctx.fillStyle = e.c;
  ctx.fillRect(118, -108, 62, 40);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(112, -116, 74, 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(130, -96, 14, 16);
  ctx.fillRect(154, -96, 14, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  ctx.strokeRect(130, -96, 14, 16); ctx.strokeRect(154, -96, 14, 16);
  // bow sprit
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-178, -62); ctx.lineTo(-232, -96); ctx.stroke();
  // planking lines + algae
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2.4;
  for (const y of [-34, -12, 12, 34]) {
    ctx.beginPath(); ctx.moveTo(-178, y); ctx.quadraticCurveTo(0, y + 8, 180, y - 6); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(64,145,108,0.55)';
  for (const [x, y, r] of [[-140, 30, 16], [-40, 44, 20], [70, 40, 15], [150, 18, 13], [-90, -44, 11]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  }
  // name plate
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-52, -52, 104, 13);
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('S S  M E R I D I A N', 0, -45);
}

export function paintMast(ctx, e, t, phase) {
  // origin at deck; mast rises 250px with tattered sails
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -252); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-72, -196); ctx.lineTo(72, -196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-56, -128); ctx.lineTo(56, -128); ctx.stroke();
  // crow's nest
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-16, -216); ctx.lineTo(16, -216); ctx.lineTo(11, -196); ctx.lineTo(-11, -196);
  ctx.closePath(); ctx.fill();
  // tattered sails
  ctx.fillStyle = 'rgba(232,220,196,0.92)';
  ctx.beginPath();
  ctx.moveTo(-68, -192);
  ctx.quadraticCurveTo(-30, -160 + Math.sin(t + phase) * 3, -8, -150);
  ctx.lineTo(-14, -196);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -192);
  ctx.quadraticCurveTo(44, -166, 66, -192);
  ctx.quadraticCurveTo(40, -150, 16, -156);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-52, -124);
  ctx.quadraticCurveTo(-16, -96, 6, -104);
  ctx.lineTo(-2, -128);
  ctx.closePath(); ctx.fill();
  // rigging
  ctx.strokeStyle = 'rgba(220,230,235,0.4)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -248); ctx.lineTo(-150, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -248); ctx.lineTo(140, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-72, -196); ctx.lineTo(-120, -4); ctx.stroke();
  // flag — the designed difference lives here
  const wave = Math.sin(t * 4 + phase) * 4;
  ctx.fillStyle = e.flag;
  ctx.beginPath();
  ctx.moveTo(0, -252);
  ctx.quadraticCurveTo(24, -258 + wave, 48, -248 + wave);
  ctx.quadraticCurveTo(24, -240 + wave, 0, -236);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(16, -246 + wave * 0.6, 5, 0, Math.PI * 2); ctx.fill();
}

export function paintPortholeRow(ctx, e) {
  const total = e.total || 6;
  for (let i = 0; i < total; i++) {
    const x = (i - (total - 1) / 2) * 52;
    const lit = i < (e.lit || 0);
    if (lit) glowDot(ctx, x, 0, 30, '#ffd97a', 0.5);
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(x, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#10222e';
    ctx.beginPath(); ctx.arc(x, 0, 10.5, 0, Math.PI * 2); ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x - 3.5, -3.5, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7a5a22';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 13, Math.sin(a) * 13, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function paintShipLantern(ctx, e, t, phase) {
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(0, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(-16, -34, -26, -26); ctx.stroke();
  if (e.on) glowDot(ctx, -28, -8, 46, '#ffd97a', 0.65 + Math.sin(t * 5 + phase) * 0.1);
  ctx.fillStyle = '#263238';
  ctx.fillRect(-40, -26, 24, 34);
  ctx.fillStyle = e.on ? '#ffe9a8' : '#10222e';
  ctx.fillRect(-36, -21, 16, 24);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(-44, -26); ctx.lineTo(-28, -38); ctx.lineTo(-12, -26);
  ctx.closePath(); ctx.fill();
}

export function paintAnchor(ctx, e) {
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 34); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-30, -28); ctx.lineTo(30, -28); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.quadraticCurveTo(-40, 44, 0, 44);
  ctx.quadraticCurveTo(40, 44, 42, 6);
  ctx.stroke();
  ctx.fillStyle = e.c;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 42, -8); ctx.lineTo(dir * 58, 14); ctx.lineTo(dir * 30, 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -58, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,120,70,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, -64);
  ctx.bezierCurveTo(34, -44, 20, -16, 40, 2);
  ctx.stroke();
}

export function paintChest(ctx, e) {
  if (e.open) glowDot(ctx, 0, -14, 52, '#ffd97a', 0.55);
  ctx.fillStyle = e.c;
  ctx.fillRect(-42, -6, 84, 42);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4;
  for (const y of [6, 20]) { ctx.beginPath(); ctx.moveTo(-42, y); ctx.lineTo(42, y); ctx.stroke(); }
  if (e.open) {
    // treasure mound
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.ellipse(0, -8, 38, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
    for (const [x, y] of [[-22, -14], [-6, -19], [12, -16], [26, -11], [2, -12]]) {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    for (const [x, y, c] of [[-14, -15, '#e63946'], [8, -18, '#3fe8c9'], [20, -12, '#9b5de5']]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(x, y, 3.6, 0, Math.PI * 2); ctx.fill();
    }
    // lid thrown back
    ctx.save(); ctx.translate(-42, -6); ctx.rotate(-1.9);
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(84, 0);
    ctx.quadraticCurveTo(84, -30, 42, -32);
    ctx.quadraticCurveTo(0, -30, 0, 0);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = e.c;
    ctx.beginPath();
    ctx.moveTo(-42, -6);
    ctx.quadraticCurveTo(-42, -38, 0, -40);
    ctx.quadraticCurveTo(42, -38, 42, -6);
    ctx.closePath(); ctx.fill();
  }
  // brass bands + lock
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-42, -10, 84, 7);
  ctx.fillRect(-7, -10, 14, 46);
  ctx.fillStyle = '#f0c979';
  ctx.beginPath(); ctx.arc(0, 12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath(); ctx.arc(0, 10, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, 10, 3.2, 7);
}

export function paintBarrel(ctx, e) {
  const g = ctx.createLinearGradient(-26, 0, 26, 0);
  g.addColorStop(0, e.c); g.addColorStop(0.5, '#a1887f'); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.quadraticCurveTo(-32, 0, -24, 34);
  ctx.lineTo(24, 34);
  ctx.quadraticCurveTo(32, 0, 24, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath(); ctx.ellipse(0, -34, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#37474f';
  ctx.fillRect(-29, -22, 58, 6);
  ctx.fillRect(-29, 16, 58, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (const x of [-13, 0, 13]) {
    ctx.beginPath(); ctx.moveTo(x, -32); ctx.quadraticCurveTo(x * 1.25, 0, x, 32); ctx.stroke();
  }
}

export function paintRuinArch(ctx, e) {
  // origin at base centre; a broken cathedral arch
  ctx.fillStyle = e.c;
  ctx.fillRect(-58, -190, 26, 190);
  ctx.fillRect(32, -190, 26, 190);
  ctx.beginPath();
  ctx.moveTo(-64, -190);
  ctx.quadraticCurveTo(0, -268, 64, -190);
  ctx.lineTo(40, -190);
  ctx.quadraticCurveTo(0, -238, -40, -190);
  ctx.closePath(); ctx.fill();
  // capitals + stone joints
  ctx.fillRect(-64, -196, 38, 14);
  ctx.fillRect(26, -196, 38, 14);
  ctx.fillRect(-64, -16, 38, 16);
  ctx.fillRect(26, -16, 38, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4;
  for (let y = -160; y < -20; y += 34) {
    ctx.beginPath(); ctx.moveTo(-58, y); ctx.lineTo(-32, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(58, y); ctx.stroke();
  }
  // glowing window tracery in the arch
  ctx.strokeStyle = 'rgba(160,220,255,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -206, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -223); ctx.lineTo(0, -189); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-17, -206); ctx.lineTo(17, -206); ctx.stroke();
  // algae drape
  ctx.fillStyle = 'rgba(64,145,108,0.5)';
  ctx.beginPath(); ctx.ellipse(-45, -120, 12, 34, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(46, -80, 10, 26, -0.1, 0, Math.PI * 2); ctx.fill();
}

export function paintObservatoryDome(ctx, e, t, phase) {
  // origin at dome centre; base sits ~56 below
  ctx.fillStyle = '#5c6770';
  ctx.fillRect(-128, 30, 256, 28);
  ctx.fillStyle = '#49525a';
  ctx.fillRect(-138, 52, 276, 10);
  const g = ctx.createRadialGradient(-40, -70, 20, 0, 10, 150);
  g.addColorStop(0, '#c3cedb'); g.addColorStop(0.6, e.c); g.addColorStop(1, '#6c7a89');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-128, 34);
  ctx.bezierCurveTo(-128, -64, -70, -118, 0, -118);
  ctx.bezierCurveTo(70, -118, 128, -64, 128, 34);
  ctx.closePath(); ctx.fill();
  // dome ribs
  ctx.strokeStyle = 'rgba(30,45,60,0.4)'; ctx.lineWidth = 3;
  for (const x of [-84, -42, 0, 42, 84]) {
    ctx.beginPath();
    ctx.moveTo(x, 34);
    ctx.quadraticCurveTo(x * 0.92, -60, x * 0.35, -112);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-122, -18); ctx.quadraticCurveTo(0, -44, 122, -18); ctx.stroke();
  // slit + finial
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.moveTo(18, -116); ctx.lineTo(52, -104); ctx.lineTo(66, -30); ctx.lineTo(38, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.arc(0, -126, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2.5, -126, 5, 12);
  // round windows — lit or dark is a designed difference
  for (const x of [-88, -44, 0, 44, 88]) {
    if (e.lit) glowDot(ctx, x, 8, 30, '#ffd97a', 0.5);
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(x, 8, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.lit ? '#ffe9a8' : '#0d1f2d';
    ctx.beginPath(); ctx.arc(x, 8, 10, 0, Math.PI * 2); ctx.fill();
    if (e.lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x - 3, 5, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  // door
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.moveTo(-17, 58); ctx.lineTo(-17, 34);
  ctx.quadraticCurveTo(0, 22, 17, 34);
  ctx.lineTo(17, 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0c979';
  ctx.beginPath(); ctx.arc(10, 46, 3, 0, Math.PI * 2); ctx.fill();
}

export function paintTelescope(ctx, e) {
  // Facing is applied by the panel renderer (flip), not here.
  ctx.save();
  // tripod
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-34, 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(34, 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(2, 68); ctx.stroke();
  // brass tube aimed up-right
  ctx.save(); ctx.rotate(-0.62);
  const g = ctx.createLinearGradient(0, -14, 0, 14);
  g.addColorStop(0, '#f0c979'); g.addColorStop(0.5, e.c); g.addColorStop(1, '#7a5a22');
  ctx.fillStyle = g;
  ctx.fillRect(-58, -13, 128, 26);
  ctx.fillRect(58, -17, 22, 34);
  ctx.fillRect(-74, -8, 18, 16);
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.ellipse(80, 0, 5, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#90e0ef';
  ctx.beginPath(); ctx.ellipse(80, 0, 3, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a22';
  ctx.fillRect(-20, -16, 8, 32);
  ctx.fillRect(30, -16, 8, 32);
  ctx.restore();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintSignalTower(ctx, e, t, phase) {
  ctx.strokeStyle = e.c; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-10, -168); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(10, -168); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const y1 = -18 - i * 34, y2 = y1 - 34;
    const w1 = 31 - i * 4.6, w2 = 31 - (i + 1) * 4.6;
    ctx.beginPath(); ctx.moveTo(-w1, y1); ctx.lineTo(w2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w1, y1); ctx.lineTo(-w2, y2); ctx.stroke();
  }
  ctx.fillStyle = e.c;
  ctx.fillRect(-24, -186, 48, 20);
  // beacon
  const pulse = e.on ? 0.65 + Math.sin(t * 4 + phase) * 0.3 : 0;
  if (e.on) glowDot(ctx, 0, -200, 52, '#ff5a4e', pulse);
  ctx.fillStyle = '#263238';
  ctx.fillRect(-11, -214, 22, 28);
  ctx.fillStyle = e.on ? '#ff8a7a' : '#10222e';
  ctx.beginPath(); ctx.arc(0, -200, 8.5, 0, Math.PI * 2); ctx.fill();
  if (e.on) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-2.5, -203, 3, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintDomeLamp(ctx, e, t, phase) {
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(0, -30); ctx.stroke();
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.ellipse(0, 44, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (e.on) glowDot(ctx, 0, -42, 48, '#ffd97a', 0.7 + Math.sin(t * 5 + phase) * 0.08);
  ctx.fillStyle = e.on ? '#ffe9a8' : '#10222e';
  ctx.beginPath(); ctx.arc(0, -42, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(0, -42, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-15, -42); ctx.lineTo(15, -42); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(-18, -54); ctx.lineTo(0, -68); ctx.lineTo(18, -54);
  ctx.closePath(); ctx.fill();
}

export function paintGear(ctx, e, t, phase) {
  ctx.save();
  ctx.rotate(t * 0.25 + phase);
  ctx.fillStyle = e.c;
  for (let i = 0; i < 9; i++) {
    ctx.save(); ctx.rotate((i * Math.PI * 2) / 9);
    ctx.fillRect(-7, -44, 14, 18);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = e.c;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintMiniSub(ctx, e, t, phase) {
  const bob = Math.sin(t * 1.5 + phase) * 4;
  ctx.save(); ctx.translate(0, bob);
  if (e.light) {
    const g = ctx.createLinearGradient(52, 6, 190, 46);
    g.addColorStop(0, 'rgba(255,233,168,0.5)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(52, -2); ctx.lineTo(196, 18); ctx.lineTo(196, 76); ctx.lineTo(52, 16);
    ctx.closePath(); ctx.fill();
  }
  // tail + propeller
  ctx.fillStyle = '#e09f3e';
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(-76, -22); ctx.lineTo(-72, 0); ctx.lineTo(-76, 22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const spin = Math.sin(t * 22 + phase) * 20;
  ctx.beginPath(); ctx.moveTo(-80, -spin); ctx.lineTo(-80, spin); ctx.stroke();
  // hull
  const g = ctx.createLinearGradient(0, -30, 0, 30);
  g.addColorStop(0, '#ffd60a'); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e09f3e';
  ctx.fillRect(-16, -44, 34, 18);
  ctx.fillRect(-4, -58, 7, 16);
  // portholes
  for (const x of [-30, 2, 34]) {
    ctx.fillStyle = '#c9973f';
    ctx.beginPath(); ctx.arc(x, -2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bfe9ff';
    ctx.beginPath(); ctx.arc(x, -2, 7.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#22303c';
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DSV-2', -2, 22);
  // headlamp
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(58, 6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = e.light ? '#fff3b0' : '#10222e';
  ctx.beginPath(); ctx.arc(60, 6, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export const STRUCTURE_PAINTERS = {
  coral: paintCoral,
  kelp: paintKelp,
  rock: paintRock,
  vent: paintVent,
  tubeWorms: paintTubeWorms,
  crystal: paintCrystal,
  shell: paintShell,
  bubbleVent: paintBubbleVent,
  shipHull: paintShipHull,
  mast: paintMast,
  portholeRow: paintPortholeRow,
  shipLantern: paintShipLantern,
  anchor: paintAnchor,
  chest: paintChest,
  barrel: paintBarrel,
  ruinArch: paintRuinArch,
  observatoryDome: paintObservatoryDome,
  telescope: paintTelescope,
  signalTower: paintSignalTower,
  domeLamp: paintDomeLamp,
  gear: paintGear,
  miniSub: paintMiniSub,
};
