// paint-creatures.js — every sea creature, drawn with canvas paths.
// Painters draw around the origin at a nominal ~90px size; the panel
// renderer translates, scales and flips. `t` is seconds, `phase` a
// per-element offset, so both panels animate in perfect lockstep and
// motion can never fake a difference.

function eye(ctx, x, y, r) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
}

function softGlow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintFish(ctx, e, t, phase) {
  const wag = Math.sin(t * 3.2 + phase) * 5;
  ctx.fillStyle = e.c;
  // tail
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-50, -20 + wag);
  ctx.lineTo(-46, 0 + wag * 0.4);
  ctx.lineTo(-50, 20 + wag);
  ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -24, 0, 24);
  g.addColorStop(0, e.c); g.addColorStop(1, e.c2 || e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-6, -27, 26, -14);
  ctx.quadraticCurveTo(46, -4, 46, 0);
  ctx.quadraticCurveTo(46, 6, 24, 16);
  ctx.quadraticCurveTo(-8, 27, -34, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(-8, -20); ctx.quadraticCurveTo(6, -38, 20, -18);
  ctx.quadraticCurveTo(4, -13, -8, -20); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 10); ctx.quadraticCurveTo(-4, 28, -16, 24);
  ctx.quadraticCurveTo(-6, 10, 6, 10); ctx.fill();
  ctx.globalAlpha = 1;
  // stripes, clipped to the body
  if (e.stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.quadraticCurveTo(-6, -27, 26, -14);
    ctx.quadraticCurveTo(46, -4, 46, 0);
    ctx.quadraticCurveTo(46, 6, 24, 16);
    ctx.quadraticCurveTo(-8, 27, -34, 0);
    ctx.clip();
    ctx.fillStyle = 'rgba(16,34,46,0.55)';
    for (let i = 0; i < e.stripes; i++) {
      const x = -14 + i * 16;
      ctx.beginPath();
      ctx.moveTo(x, -26); ctx.lineTo(x + 8, -26);
      ctx.lineTo(x + 3, 26); ctx.lineTo(x - 5, 26);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // gill + mouth + eye
  ctx.strokeStyle = 'rgba(16,34,46,0.35)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(24, 0, 15, -1.1, 1.1); ctx.stroke();
  ctx.beginPath(); ctx.arc(43, 4, 4, 0.4, 2.4); ctx.stroke();
  eye(ctx, 30, -6, 5);
}

export function paintTurtle(ctx, e, t, phase) {
  const paddle = Math.sin(t * 1.8 + phase) * 0.18;
  ctx.fillStyle = e.c;
  // flippers
  for (const [x, y, a] of [[26, 20, 0.7 + paddle], [-30, 22, 2.4 - paddle], [30, -16, -0.5 - paddle]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(14, 0, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // head
  ctx.beginPath(); ctx.ellipse(52, -6, 15, 11, -0.2, 0, Math.PI * 2); ctx.fill();
  eye(ctx, 58, -10, 3.6);
  // shell dome
  const g = ctx.createRadialGradient(-8, -18, 6, 0, 0, 56);
  g.addColorStop(0, e.c2 || e.c); g.addColorStop(0.55, e.c); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, 48, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,20,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 48, 32, 0, 0, Math.PI * 2); ctx.stroke();
  // shell plates
  ctx.lineWidth = 2;
  for (const [x, y, r] of [[0, -4, 15], [-26, 4, 11], [26, 4, 11], [-13, -16, 10], [14, -16, 10], [0, 14, 11]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath(); ctx.ellipse(-16, -16, 22, 9, -0.4, 0, Math.PI * 2); ctx.fill();
}

export function paintRay(ctx, e, t, phase) {
  const flap = Math.sin(t * 1.6 + phase) * 9;
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-64, flap);
  ctx.quadraticCurveTo(-20, -26, 34, -14);
  ctx.quadraticCurveTo(58, -6, 52, 2);
  ctx.quadraticCurveTo(20, 16, -18, 12);
  ctx.quadraticCurveTo(-48, 10, -64, flap);
  ctx.fill();
  ctx.fillStyle = e.c2 || '#cfe8f2';
  ctx.beginPath(); ctx.ellipse(8, 6, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = e.c; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-58, flap + 2);
  ctx.quadraticCurveTo(-92, 16, -118, 34 + flap);
  ctx.stroke();
  eye(ctx, 38, -8, 3.6);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [x, y] of [[-30, -8], [-8, -14], [14, -10], [-18, 2]]) {
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintJelly(ctx, e, t, phase) {
  const pulse = 1 + Math.sin(t * 2.1 + phase) * 0.06;
  if (e.glow) softGlow(ctx, 0, 4, 62, e.c, 0.30);
  ctx.save(); ctx.scale(pulse, 2 - pulse > 1.12 ? 1 : 1 / pulse);
  // tentacles
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.lineWidth = i === 0 ? 5 : 3.2;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    const x = i * 9;
    ctx.moveTo(x, 8);
    ctx.bezierCurveTo(x - 7, 28, x + 8, 42, x - 3 + Math.sin(t * 2 + phase + i) * 4, 62);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // bell
  const g = ctx.createRadialGradient(-8, -22, 4, 0, 0, 44);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, e.c); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(-36, 10);
  ctx.bezierCurveTo(-38, -26, -18, -42, 0, -42);
  ctx.bezierCurveTo(18, -42, 38, -26, 36, 10);
  ctx.bezierCurveTo(24, 2, 12, 14, 0, 8);
  ctx.bezierCurveTo(-12, 14, -24, 2, -36, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  // inner organs
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [x, y, r] of [[-13, -18, 8], [12, -20, 7], [0, -8, 6]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function paintSquid(ctx, e, t, phase) {
  const sway = Math.sin(t * 2.4 + phase) * 4;
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(i * 6, 26);
    ctx.bezierCurveTo(i * 9, 44, i * 5 + sway, 54, i * 8 + sway, 70);
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, -48, 0, 30);
  g.addColorStop(0, e.c2 || e.c); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.bezierCurveTo(20, -34, 24, -6, 19, 26);
  ctx.quadraticCurveTo(0, 34, -19, 26);
  ctx.bezierCurveTo(-24, -6, -20, -34, 0, -52);
  ctx.fill();
  // fins
  ctx.globalAlpha = 0.8;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 12, -40);
    ctx.quadraticCurveTo(dir * 38, -46, dir * 34, -22);
    ctx.quadraticCurveTo(dir * 20, -26, dir * 14, -28);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [x, y] of [[-8, -30], [7, -18], [-5, -2], [9, 8]]) {
    ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -11, 16, 5.5);
  eye(ctx, 11, 16, 5.5);
}

export function paintCrab(ctx, e, t, phase) {
  const snap = Math.sin(t * 3 + phase) * 0.12;
  ctx.strokeStyle = e.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dir * 20, 6 + i * 4);
      ctx.lineTo(dir * (40 + i * 4), 2 + i * 8);
      ctx.lineTo(dir * (48 + i * 5), 18 + i * 4);
      ctx.stroke();
    }
    // claw arm + pincer
    ctx.beginPath();
    ctx.moveTo(dir * 18, -4);
    ctx.quadraticCurveTo(dir * 38, -16, dir * 44, -26);
    ctx.stroke();
    ctx.save();
    ctx.translate(dir * 47, -30); ctx.rotate(dir * (0.5 + snap));
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, dir * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(dir * 6, -6); ctx.lineTo(dir * 20, -14); ctx.lineTo(dir * 10, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // shell
  const g = ctx.createRadialGradient(-6, -12, 4, 0, 0, 36);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, e.c); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,20,10,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -2, 19, 11, 0, Math.PI, Math.PI * 2); ctx.stroke();
  // eye stalks
  ctx.strokeStyle = e.c; ctx.lineWidth = 3.5;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dir * 8, -14); ctx.lineTo(dir * 11, -26); ctx.stroke();
    eye(ctx, dir * 11, -28, 4.2);
  }
}

export function paintStarfish(ctx, e) {
  ctx.fillStyle = e.c;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 34 : 15;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.quadraticCurveTo(Math.cos(a - 0.31) * 24, Math.sin(a - 0.31) * 24, x, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  if (e.spots) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      for (const r of [13, 23]) {
        ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 2.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintAnemone(ctx, e, t, phase) {
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-26, 22);
  ctx.quadraticCurveTo(-30, -2, -16, -8);
  ctx.lineTo(16, -8);
  ctx.quadraticCurveTo(30, -2, 26, 22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const x = -24 + i * 4;
    const sway = Math.sin(t * 2.2 + phase + i * 0.7) * 4;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, -6);
    ctx.quadraticCurveTo(x + sway, -22, x + sway * 1.6, -34 - (i % 3) * 4);
    ctx.stroke();
    ctx.fillStyle = e.c2 || '#ffffff';
    ctx.beginPath(); ctx.arc(x + sway * 1.6, -34 - (i % 3) * 4, 3.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintEel(ctx, e, t, phase) {
  ctx.lineCap = 'round';
  for (const [width, colour] of [[17, e.c], [9, e.c2 || e.c]]) {
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const x = -62 + i * 5.4;
      const y = Math.sin(i * 0.42 + t * 2.6 + phase) * 13 * (i / 24);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const hy = Math.sin(24 * 0.42 + t * 2.6 + phase) * 13;
  ctx.fillStyle = e.c;
  ctx.beginPath(); ctx.ellipse(68, hy, 15, 10, 0.15, 0, Math.PI * 2); ctx.fill();
  eye(ctx, 72, hy - 4, 3.8);
  ctx.strokeStyle = 'rgba(10,25,35,0.5)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(78, hy + 3, 5, 0.3, 2.2); ctx.stroke();
}

export function paintAngler(ctx, e, t, phase) {
  const bob = Math.sin(t * 1.7 + phase) * 3;
  ctx.save(); ctx.translate(0, bob);
  // tail + fins
  ctx.fillStyle = e.c;
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(-60, -24); ctx.lineTo(-54, 0); ctx.lineTo(-60, 24);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(-4, 18); ctx.quadraticCurveTo(-16, 40, -30, 34);
  ctx.quadraticCurveTo(-16, 20, -4, 18); ctx.fill();
  ctx.globalAlpha = 1;
  // hulking body
  const g = ctx.createRadialGradient(6, -14, 6, 0, 0, 52);
  g.addColorStop(0, '#4a4e69'); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.bezierCurveTo(-34, -34, 8, -44, 34, -26);
  ctx.bezierCurveTo(54, -12, 54, 18, 34, 30);
  ctx.bezierCurveTo(6, 44, -32, 34, -40, 0);
  ctx.fill();
  // glowing spots
  ctx.fillStyle = e.lure;
  for (const [x, y] of [[-22, -14], [-8, 16], [-28, 8], [2, -26]]) {
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // huge jaw with teeth
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.moveTo(14, 6);
  ctx.quadraticCurveTo(38, -8, 52, 2);
  ctx.quadraticCurveTo(44, 26, 22, 28);
  ctx.quadraticCurveTo(12, 20, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#f4f1de';
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 5.4;
    ctx.beginPath();
    ctx.moveTo(x, 2 + Math.sin(i) * 2); ctx.lineTo(x + 2.4, 13); ctx.lineTo(x + 4.8, 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, 24); ctx.lineTo(x + 2.4, 14); ctx.lineTo(x + 4.8, 24);
    ctx.closePath(); ctx.fill();
  }
  eye(ctx, 26, -18, 5);
  // lure stalk + bulb
  ctx.strokeStyle = e.c; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -36);
  ctx.quadraticCurveTo(34, -62, 58, -48);
  ctx.stroke();
  softGlow(ctx, 60, -46, 34, e.lure, 0.75);
  ctx.fillStyle = e.lure;
  ctx.beginPath(); ctx.arc(60, -46, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(57, -49, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintSeahorse(ctx, e, t, phase) {
  const sway = Math.sin(t * 2 + phase) * 0.06;
  ctx.save(); ctx.rotate(sway);
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(6, -38);
  ctx.bezierCurveTo(26, -22, 24, 4, 8, 18);
  ctx.bezierCurveTo(-8, 32, -4, 52, 14, 52);
  ctx.bezierCurveTo(28, 52, 28, 36, 16, 38);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.bezierCurveTo(34, 2, 36, 20, 22, 30);
  ctx.stroke();
  // head + snout
  ctx.fillStyle = e.c;
  ctx.beginPath(); ctx.ellipse(10, -40, 13, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -44); ctx.lineTo(40, -36); ctx.lineTo(19, -30);
  ctx.closePath(); ctx.fill();
  // coronet + dorsal fin
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-2 + i * 5, -48);
    ctx.lineTo(0 + i * 5, -60);
    ctx.lineTo(5 + i * 5, -47);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-30, -16, -28, 4);
  ctx.quadraticCurveTo(-16, 8, -8, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  // belly ridges
  ctx.strokeStyle = 'rgba(90,60,10,0.4)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(10, -18 + i * 12, 11, -0.6, 1.2); ctx.stroke();
  }
  eye(ctx, 12, -42, 3.6);
  ctx.restore();
}

export function paintOctopus(ctx, e, t, phase) {
  ctx.strokeStyle = e.c; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.lineWidth = 9 - Math.abs(i);
    ctx.beginPath();
    const x = i * 11;
    ctx.moveTo(x, 16);
    ctx.bezierCurveTo(x * 1.5, 34, x * 1.2 + Math.sin(t * 2.4 + phase + i) * 6, 46, x * 1.7, 58);
    ctx.stroke();
    ctx.fillStyle = e.c2 || '#ffffff';
    ctx.beginPath(); ctx.arc(x * 1.7, 58, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  const g = ctx.createRadialGradient(-10, -26, 6, 0, 0, 48);
  g.addColorStop(0, e.c2 || e.c); g.addColorStop(1, e.c);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-34, 20);
  ctx.bezierCurveTo(-38, -22, -18, -44, 0, -44);
  ctx.bezierCurveTo(18, -44, 38, -22, 34, 20);
  ctx.bezierCurveTo(18, 10, -18, 10, -34, 20);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (const [x, y, r] of [[-16, -26, 5], [10, -32, 4], [20, -12, 4.5], [-24, -6, 4]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -13, -2, 6);
  eye(ctx, 13, -2, 6);
  ctx.strokeStyle = 'rgba(40,10,60,0.55)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 8, 7, 0.25, Math.PI - 0.25); ctx.stroke();
}

export function paintWhaleSilhouette(ctx, e) {
  ctx.fillStyle = e.c;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(-95, 0);
  ctx.bezierCurveTo(-70, -30, 10, -38, 62, -20);
  ctx.bezierCurveTo(92, -10, 96, 6, 70, 16);
  ctx.bezierCurveTo(20, 34, -60, 28, -95, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-88, -2); ctx.lineTo(-122, -26); ctx.lineTo(-114, 2); ctx.lineTo(-122, 26);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 24); ctx.quadraticCurveTo(-6, 48, -26, 44);
  ctx.quadraticCurveTo(-12, 26, 6, 24); ctx.fill();
  ctx.globalAlpha = 1;
}

export const CREATURE_PAINTERS = {
  fish: paintFish,
  turtle: paintTurtle,
  ray: paintRay,
  jelly: paintJelly,
  squid: paintSquid,
  crab: paintCrab,
  starfish: paintStarfish,
  anemone: paintAnemone,
  eel: paintEel,
  angler: paintAngler,
  seahorse: paintSeahorse,
  octopus: paintOctopus,
  whaleSilhouette: paintWhaleSilhouette,
};
