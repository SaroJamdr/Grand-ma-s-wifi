import {
  type EngineState,
  type RoomObject,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  borderColor = '#5b2a18',
  bg = '#fff9ee'
) {
  ctx.save();
  ctx.font = '600 13px "Mukta", sans-serif';
  const paddingX = 11;
  const tw = ctx.measureText(text).width;
  const bw = Math.min(220, tw + paddingX * 2);
  const bh = 28;
  const bx = Math.max(12, Math.min(WORLD_WIDTH - bw - 12, x - bw / 2));
  const by = Math.max(10, y - bh);

  ctx.fillStyle = 'rgba(30,15,8,0.22)';
  roundRect(ctx, bx + 2, by + 3, bw, bh, 12);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  roundRect(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  // Tail
  const tailX = Math.max(bx + 12, Math.min(bx + bw - 12, x));
  ctx.beginPath();
  ctx.moveTo(tailX - 5, by + bh - 1);
  ctx.lineTo(tailX, by + bh + 7);
  ctx.lineTo(tailX + 5, by + bh - 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.beginPath();
  ctx.moveTo(tailX - 5, by + bh);
  ctx.lineTo(tailX, by + bh + 7);
  ctx.lineTo(tailX + 5, by + bh);
  ctx.stroke();

  ctx.fillStyle = '#2d1a10';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
  ctx.restore();
}

function drawRoomBackground(ctx: CanvasRenderingContext2D, state: EngineState, timeSec: number) {
  const { level } = state;

  // Base wall
  ctx.fillStyle = level.wallColor;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // If roof, draw distant Himalayan sky strip at the very top
  if (level.id === 'roof') {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 92);
    skyGrad.addColorStop(0, '#4f7ca8');
    skyGrad.addColorStop(1, '#d9e8f5');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, 92);

    // Himalayan snowy peaks
    ctx.fillStyle = '#6f8ea9';
    ctx.beginPath();
    ctx.moveTo(0, 88);
    ctx.lineTo(110, 34);
    ctx.lineTo(220, 72);
    ctx.lineTo(360, 22);
    ctx.lineTo(490, 66);
    ctx.lineTo(640, 24);
    ctx.lineTo(780, 68);
    ctx.lineTo(900, 30);
    ctx.lineTo(960, 64);
    ctx.lineTo(960, 92);
    ctx.lineTo(0, 92);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    const caps = [
      [110, 34, 82, 50, 138, 52],
      [360, 22, 322, 46, 396, 46],
      [640, 24, 600, 48, 676, 48],
      [900, 30, 872, 48, 928, 48],
    ];
    for (const [px, py, lx, ly, rx, ry] of caps) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly);
      ctx.lineTo(px - 6, ly - 5);
      ctx.lineTo(px + 8, ly + 1);
      ctx.lineTo(rx, ry);
      ctx.closePath();
      ctx.fill();
    }

    // Prayer flags string
    const flagColors = ['#2563eb', '#f8fafc', '#dc2626', '#16a34a', '#eab308'];
    for (let i = 0; i < 16; i++) {
      const fx = 65 + i * 52;
      const fy = 66 + Math.sin(i * 0.45 + timeSec * 1.4) * 3;
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.fillRect(fx, fy, 16, 12);
    }
  } else {
    // Upper carved wood/trim band
    ctx.fillStyle = level.wallTrim;
    ctx.fillRect(0, 74, WORLD_WIDTH, 18);

    // Carved Nepali window in middle-left or top decoration
    if (level.id === 'living') {
      ctx.fillStyle = '#3b2014';
      roundRect(ctx, 290, 14, 108, 52, 4);
      ctx.fill();
      ctx.fillStyle = '#f6cf7f';
      roundRect(ctx, 298, 22, 42, 36, 2);
      ctx.fill();
      roundRect(ctx, 348, 22, 42, 36, 2);
      ctx.fill();
      // Lattice
      ctx.strokeStyle = '#6b3b22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(319, 22);
      ctx.lineTo(319, 58);
      ctx.moveTo(369, 22);
      ctx.lineTo(369, 58);
      ctx.moveTo(298, 40);
      ctx.lineTo(340, 40);
      ctx.moveTo(348, 40);
      ctx.lineTo(390, 40);
      ctx.stroke();

      // Wall calendar (Nepali style)
      ctx.fillStyle = '#fdf8ef';
      ctx.fillRect(585, 16, 46, 50);
      ctx.fillStyle = '#b42336';
      ctx.fillRect(585, 16, 46, 14);
    }
  }

  // Main floor area
  const fx = 54;
  const fy = 92;
  const fw = WORLD_WIDTH - 108;
  const fh = WORLD_HEIGHT - 120;

  ctx.fillStyle = level.floorPrimary;
  ctx.fillRect(fx, fy, fw, fh);

  if (level.id === 'living') {
    // Wood planks
    ctx.strokeStyle = 'rgba(72,42,20,0.22)';
    ctx.lineWidth = 1.5;
    for (let y = fy; y < fy + fh; y += 34) {
      ctx.fillStyle = (Math.floor((y - fy) / 34) % 2 === 0) ? level.floorPrimary : level.floorSecondary;
      ctx.fillRect(fx, y, fw, 34);
      ctx.beginPath();
      ctx.moveTo(fx, y);
      ctx.lineTo(fx + fw, y);
      ctx.stroke();
    }
    // Woven Nepali carpet in center
    ctx.fillStyle = '#8b2635';
    roundRect(ctx, 290, 198, 380, 228, 6);
    ctx.fill();
    ctx.strokeStyle = '#e5a93c';
    ctx.lineWidth = 4;
    roundRect(ctx, 302, 210, 356, 204, 4);
    ctx.stroke();
    ctx.strokeStyle = '#f8e3b5';
    ctx.lineWidth = 1.5;
    // Diamond Dhaka motif
    for (let i = 0; i < 6; i++) {
      const dx = 338 + i * 56;
      ctx.beginPath();
      ctx.moveTo(dx, 224);
      ctx.lineTo(dx + 12, 236);
      ctx.lineTo(dx, 248);
      ctx.lineTo(dx - 12, 236);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(dx, 376);
      ctx.lineTo(dx + 12, 388);
      ctx.lineTo(dx, 400);
      ctx.lineTo(dx - 12, 388);
      ctx.closePath();
      ctx.stroke();
    }
  } else if (level.id === 'kitchen') {
    const tile = 44;
    for (let r = 0; r < Math.ceil(fh / tile); r++) {
      for (let c = 0; c < Math.ceil(fw / tile); c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? level.floorPrimary : level.floorSecondary;
        ctx.fillRect(fx + c * tile, fy + r * tile, tile, tile);
      }
    }
  } else if (level.id === 'garden') {
    // Grass tufts + stepping stones
    ctx.fillStyle = level.floorSecondary;
    for (let y = fy + 16; y < fy + fh - 16; y += 52) {
      for (let x = fx + 22; x < fx + fw - 22; x += 68) {
        ctx.beginPath();
        ctx.arc(x + ((y % 3) * 11), y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Stone veranda strip near router
    ctx.fillStyle = '#c8b498';
    ctx.fillRect(fx, fy, fw, 64);
    ctx.strokeStyle = 'rgba(70,50,30,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx, fy, fw, 64);
    // Stepping stones
    ctx.fillStyle = '#d3c2a8';
    const stones = [
      [445, 195], [470, 248], [320, 325], [260, 375], [580, 260], [645, 320],
    ];
    for (const [sx, sy] of stones) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 28, 16, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Rooftop brick tiles
    const tw = 56;
    const th = 32;
    for (let r = 0; r < Math.ceil(fh / th); r++) {
      const off = r % 2 === 0 ? 0 : tw / 2;
      for (let c = -1; c < Math.ceil(fw / tw) + 1; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? level.floorPrimary : level.floorSecondary;
        ctx.fillRect(fx + c * tw + off, fy + r * th, tw - 2, th - 2);
      }
    }
    ctx.strokeStyle = 'rgba(40,20,15,0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx, fy, fw, fh);
  }

  // Border framing
  ctx.strokeStyle = '#2d1a10';
  ctx.lineWidth = 4;
  ctx.strokeRect(fx, fy, fw, fh);

  // Subtle wall cable connecting Plug -> Router
  const plug = level.objects.find((o) => o.kind === 'plug');
  const router = level.objects.find((o) => o.kind === 'router');
  if (plug && router) {
    ctx.save();
    ctx.strokeStyle = state.router.powerUnplugged ? '#991b1b' : '#15803d';
    ctx.lineWidth = 5;
    ctx.setLineDash(state.router.powerUnplugged ? [10, 6] : []);
    ctx.beginPath();
    ctx.moveTo(plug.x + plug.w / 2, plug.y + plug.h / 2);
    ctx.quadraticCurveTo(
      (plug.x + router.x) / 2,
      plug.y + 52,
      router.x + 12,
      router.y + router.h / 2
    );
    ctx.stroke();
    ctx.restore();
  }
}

function drawRoomObject(
  ctx: CanvasRenderingContext2D,
  obj: RoomObject,
  state: EngineState,
  timeSec: number,
  isHighlighted: boolean
) {
  ctx.save();

  // Ground shadow
  if (obj.solid) {
    ctx.fillStyle = 'rgba(20,10,5,0.24)';
    roundRect(ctx, obj.x + 5, obj.y + 8, obj.w, obj.h, 8);
    ctx.fill();
  }

  if (isHighlighted) {
    const pulse = 0.55 + Math.sin(timeSec * 8) * 0.35;
    ctx.strokeStyle = `rgba(251,191,36,${pulse})`;
    ctx.lineWidth = 4;
    roundRect(ctx, obj.x - 5, obj.y - 5, obj.w + 10, obj.h + 10, 12);
    ctx.stroke();
  }

  switch (obj.kind) {
    case 'router': {
      // Wooden stand
      ctx.fillStyle = '#5c341d';
      ctx.strokeStyle = '#2d190e';
      ctx.lineWidth = 2.5;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 8);
      ctx.fill();
      ctx.stroke();

      if (!state.router.inCupboard && !state.player.carryRouter) {
        // Router body
        ctx.fillStyle = '#1f2937';
        roundRect(ctx, obj.x + 12, obj.y + 12, obj.w - 24, obj.h - 20, 6);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Antennas
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(obj.x + 22, obj.y + 12);
        ctx.lineTo(obj.x + 16, obj.y - 14);
        ctx.moveTo(obj.x + obj.w - 22, obj.y + 12);
        ctx.lineTo(obj.x + obj.w - 16, obj.y - 14);
        ctx.stroke();

        // 4 real status LEDs
        const keys = ['power', 'cable', 'signal', 'password'] as const;
        keys.forEach((k, idx) => {
          const on = state.router.lights[k];
          const lx = obj.x + 22 + idx * 13;
          const ly = obj.y + 29;
          ctx.fillStyle = on
            ? '#22c55e'
            : Math.sin(timeSec * 8 + idx) > 0
              ? '#ef4444'
              : '#7f1d1d';
          ctx.beginPath();
          ctx.arc(lx, ly, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.font = '600 11px "Mukta", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(state.player.carryRouter ? 'यहाँ राख!' : 'हरायो!', obj.x + obj.w / 2, obj.y + 30);
      }
      break;
    }

    case 'plug': {
      ctx.fillStyle = '#f8f0df';
      ctx.strokeStyle = '#3b2416';
      ctx.lineWidth = 2;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 6);
      ctx.fill();
      ctx.stroke();
      // Socket holes
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(obj.x + 20, obj.y + 21, 5, 0, Math.PI * 2);
      ctx.arc(obj.x + 38, obj.y + 21, 5, 0, Math.PI * 2);
      ctx.fill();
      if (state.router.powerUnplugged) {
        // Dangling plug!
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(obj.x + 18, obj.y + 36, 22, 14);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, 22 + Math.sin(timeSec * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2, obj.y + 8, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cupboard': {
      ctx.fillStyle = '#6f381f';
      ctx.strokeStyle = '#2d150b';
      ctx.lineWidth = 3;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 6);
      ctx.fill();
      ctx.stroke();
      // Doors
      ctx.strokeStyle = '#3e1e10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(obj.x + obj.w / 2, obj.y + 4);
      ctx.lineTo(obj.x + obj.w / 2, obj.y + obj.h - 4);
      ctx.stroke();
      // Brass knobs
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2 - 10, obj.y + obj.h / 2, 4, 0, Math.PI * 2);
      ctx.arc(obj.x + obj.w / 2 + 10, obj.y + obj.h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      if (state.router.inCupboard) {
        ctx.fillStyle = '#ef4444';
        const blink = 0.65 + Math.sin(timeSec * 12) * 0.35;
        ctx.globalAlpha = blink;
        ctx.beginPath();
        ctx.arc(obj.x + obj.w - 16, obj.y + 16, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff';
        ctx.font = '700 12px "Mukta", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', obj.x + obj.w - 16, obj.y + 16);
      }
      break;
    }

    case 'tv': {
      // TV console + screen
      ctx.fillStyle = '#432818';
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#24140a';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const on = state.tvOnTimer > 0;
      ctx.fillStyle = on ? '#38bdf8' : '#1e293b';
      roundRect(ctx, obj.x + 12, obj.y + 12, obj.w - 24, obj.h - 24, 5);
      ctx.fill();
      if (on) {
        // Dramatic serial glow!
        ctx.fillStyle = Math.sin(timeSec * 10) > 0 ? '#f43f5e' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2 - 8, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(56,189,248,0.22)';
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.w, obj.y + 16);
        ctx.lineTo(obj.x + obj.w + 95, obj.y - 24);
        ctx.lineTo(obj.x + obj.w + 95, obj.y + obj.h + 24);
        ctx.lineTo(obj.x + obj.w, obj.y + obj.h - 16);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'sofa': {
      ctx.fillStyle = '#7f2432';
      ctx.strokeStyle = '#3b0e15';
      ctx.lineWidth = 2.5;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 14);
      ctx.fill();
      ctx.stroke();
      // Cushions
      ctx.fillStyle = '#9e3343';
      const cw = (obj.w - 28) / 2;
      roundRect(ctx, obj.x + 10, obj.y + 12, cw, obj.h - 26, 8);
      ctx.fill();
      roundRect(ctx, obj.x + 18 + cw, obj.y + 12, cw, obj.h - 26, 8);
      ctx.fill();
      // Pillow
      ctx.fillStyle = '#eab308';
      roundRect(ctx, obj.x + 16, obj.y + 16, 28, 22, 6);
      ctx.fill();
      break;
    }

    case 'glasses': {
      ctx.fillStyle = '#8b5a2b';
      ctx.strokeStyle = '#3b2410';
      ctx.lineWidth = 2.5;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 10);
      ctx.fill();
      ctx.stroke();
      // Runner cloth
      ctx.fillStyle = '#fef3c7';
      roundRect(ctx, obj.x + 12, obj.y + 10, obj.w - 24, obj.h - 20, 6);
      ctx.fill();
      if (state.glassesHideTimer <= 0) {
        // Spectacles graphic!
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2 - 11, obj.y + obj.h / 2, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(obj.x + obj.w / 2 + 11, obj.y + obj.h / 2, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(obj.x + obj.w / 2 - 3, obj.y + obj.h / 2);
        ctx.lineTo(obj.x + obj.w / 2 + 3, obj.y + obj.h / 2);
        ctx.stroke();
      }
      break;
    }

    case 'table': {
      ctx.fillStyle = '#734222';
      ctx.strokeStyle = '#311a0b';
      ctx.lineWidth = 2.5;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 10);
      ctx.fill();
      ctx.stroke();
      // Chiya cup
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.arc(obj.x + 32, obj.y + 34, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b47441';
      ctx.beginPath();
      ctx.arc(obj.x + 32, obj.y + 34, 6.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'cooker': {
      ctx.fillStyle = '#52525b';
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 2.5;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 8);
      ctx.fill();
      ctx.stroke();
      // Pressure cooker pot
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2, obj.y + 42, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2, obj.y + 42, 5, 0, Math.PI * 2);
      ctx.fill();
      // Gas burner
      ctx.fillStyle = '#27272a';
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2, obj.y + 94, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'plant': {
      ctx.fillStyle = '#784421';
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 16);
      ctx.fill();
      // Lush leaves + Nepali marigold flowers
      const dots = [
        [24, 24, '#228b22', 16],
        [62, 22, '#1f7a1f', 18],
        [94, 34, '#228b22', 15],
        [36, 48, '#2b9348', 17],
        [72, 50, '#1f7a1f', 16],
      ] as const;
      for (const [ox, oy, col, rad] of dots) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(obj.x + ox, obj.y + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      const flowers = [
        [28, 28, '#f59e0b'],
        [56, 20, '#f97316'],
        [88, 30, '#fbbf24'],
        [44, 48, '#f97316'],
        [74, 46, '#f59e0b'],
      ] as const;
      for (const [ox, oy, col] of flowers) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(obj.x + ox, obj.y + oy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'watertank': {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, obj.w / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obj.x + obj.w / 2, obj.y + obj.h / 2, obj.w / 2 - 14, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'solar': {
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(203,213,225,0.45)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 4; i++) {
        const lx = obj.x + (obj.w * i) / 4;
        ctx.beginPath();
        ctx.moveTo(lx, obj.y);
        ctx.lineTo(lx, obj.y + obj.h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(obj.x, obj.y + obj.h / 2);
      ctx.lineTo(obj.x + obj.w, obj.y + obj.h / 2);
      ctx.stroke();
      break;
    }
  }

  // Subtle object label beneath or above for clarity
  if (obj.interactive) {
    ctx.font = '600 11px "Mukta", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    ctx.strokeStyle = 'rgba(30,15,8,0.85)';
    ctx.lineWidth = 3;
    const ly = obj.y + obj.h + 15;
    ctx.strokeText(obj.labelNe, obj.x + obj.w / 2, ly);
    ctx.fillText(obj.labelNe, obj.x + obj.w / 2, ly);
  }

  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: EngineState, timeSec: number) {
  const p = state.player;
  const bob = Math.abs(Math.sin(p.walkPhase)) * 3.5;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Shadow
  ctx.fillStyle = 'rgba(20,10,5,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 19, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Body (blue gamer t-shirt)
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 4, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e0a97b';
  ctx.beginPath();
  ctx.arc(0, -10, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(0, -14, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();

  // Gamer headphones
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -12, 14.5, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-16, -13, 5, 9);
  ctx.fillRect(11, -13, 5, 9);

  // Eyes (drowsy when very full!)
  ctx.fillStyle = '#111827';
  if (state.fullness >= 75) {
    ctx.fillRect(-6, -10, 4, 1.8);
    ctx.fillRect(2, -10, 4, 1.8);
  } else {
    ctx.beginPath();
    ctx.arc(-4.5, -9, 2, 0, Math.PI * 2);
    ctx.arc(4.5, -9, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carrying router overhead!
  if (p.carryRouter) {
    ctx.fillStyle = '#1f2937';
    roundRect(ctx, -18, -42, 36, 16, 4);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = Math.sin(timeSec * 12) > 0 ? '#22c55e' : '#ef4444';
    ctx.beginPath();
    ctx.arc(-6, -34, 3, 0, Math.PI * 2);
    ctx.arc(6, -34, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (p.speechNe) {
    drawSpeechBubble(ctx, p.x, p.y - (p.carryRouter ? 56 : 36), p.speechNe, '#1d4ed8', '#eff6ff');
  }
}

function drawGrandma(ctx: CanvasRenderingContext2D, state: EngineState, timeSec: number) {
  const g = state.grandma;
  const bob = Math.abs(Math.sin(g.walkPhase)) * 3;
  ctx.save();
  ctx.translate(g.x, g.y);

  // Urgent warning ring during mischief
  if (g.state === 'MISCHIEF') {
    const pulse = 0.5 + Math.sin(timeSec * 11) * 0.4;
    ctx.strokeStyle = `rgba(220,38,38,${pulse})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 4, 32, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(20,10,5,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Sari body (crimson + gold border)
  ctx.fillStyle = g.state === 'ANGRY' ? '#991b1b' : '#b42336';
  ctx.strokeStyle = '#3b0e15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 5, 19, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden shawl stripe
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 10);
  ctx.stroke();

  // Silver hair bun at top
  ctx.fillStyle = '#e5e7eb';
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e4ad82';
  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -10, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silver hair
  ctx.fillStyle = '#f3f4f6';
  ctx.beginPath();
  ctx.arc(0, -13, 14, Math.PI, Math.PI * 2);
  ctx.fill();

  // Red tikka
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(0, -15, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Round spectacles (unless hidden!)
  if (!g.glassesHidden) {
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-5, -9, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, -9, 4.2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Squinting eyes!
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -9);
    ctx.lineTo(-2, -9);
    ctx.moveTo(2, -9);
    ctx.lineTo(8, -9);
    ctx.stroke();
  }

  // Holding momo snack tray or feather duster
  if (g.hasTray || g.state === 'SNACK_DELIVERY') {
    ctx.fillStyle = '#d4af37';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(18, 2, 12, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little momos on tray
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(15, 1, 3.5, 0, Math.PI * 2);
    ctx.arc(21, 0, 3.5, 0, Math.PI * 2);
    ctx.arc(18, 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Feather duster
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 6);
    ctx.lineTo(28, -8);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(28, -8, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mischief progress ring
  if (g.state === 'MISCHIEF' && g.mischiefProgress > 0) {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -40, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -40, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.mischiefProgress);
    ctx.stroke();
  }

  ctx.restore();

  if (g.speechNe) {
    drawSpeechBubble(
      ctx,
      g.x,
      g.y - (g.mischiefProgress > 0 ? 58 : 38),
      g.speechNe,
      g.state === 'ANGRY' || g.state === 'MISCHIEF' ? '#b91c1c' : '#8b2635',
      '#fff8ed'
    );
  }
}

function drawCat(ctx: CanvasRenderingContext2D, state: EngineState, timeSec: number) {
  const c = state.cat;
  if (!c.active) return;
  ctx.save();
  ctx.translate(c.x, c.y);

  // Tail wag
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.quadraticCurveTo(-22, -6 + Math.sin(timeSec * 12) * 5, -18, -14);
  ctx.stroke();

  // Body
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(8, -5, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Ears
  ctx.beginPath();
  ctx.moveTo(3, -12);
  ctx.lineTo(1, -20);
  ctx.lineTo(8, -14);
  ctx.moveTo(10, -13);
  ctx.lineTo(15, -20);
  ctx.lineTo(15, -11);
  ctx.fill();
  ctx.stroke();

  if (c.state === 'CHEWING') {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -28, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.chewProgress);
    ctx.stroke();
  }

  ctx.restore();
  if (c.speechNe && c.state !== 'IDLE') {
    drawSpeechBubble(ctx, c.x, c.y - 34, c.speechNe, '#c2410c', '#fff7ed');
  }
}

function drawNeighbor(ctx: CanvasRenderingContext2D, state: EngineState, timeSec: number) {
  const n = state.neighbor;
  if (!n.active || n.state === 'HIDDEN' || n.state === 'SCARED') return;

  ctx.save();
  ctx.translate(n.x + 28, n.y);

  // Peeking body behind right wall
  ctx.fillStyle = '#0f766e';
  ctx.strokeStyle = '#134e4a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, -18, -12, 34, 38, 12);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e0a97b';
  ctx.beginPath();
  ctx.arc(-4, -22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sunglasses
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-13, -25, 16, 6);

  // Phone raised toward router!
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-30, -26 + Math.sin(timeSec * 6) * 2, 10, 18);

  if (n.state === 'STEALING') {
    // Signal theft arcs
    ctx.strokeStyle = 'rgba(239,68,68,0.8)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(-32, -16);
    ctx.lineTo(state.router.x - (n.x + 28), state.router.y - n.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-4, -48, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n.stealProgress);
    ctx.stroke();
  }

  ctx.restore();
  if (n.speechNe) {
    drawSpeechBubble(ctx, n.x - 10, n.y - 46, n.speechNe, '#0f766e', '#f0fdfa');
  }
}

function drawFriends(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const f of state.friends) {
    const bob = Math.sin(f.walkPhase) * 2;
    ctx.save();
    ctx.translate(f.x, f.y + bob);
    ctx.fillStyle = 'rgba(20,10,5,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = f.sariColor;
    ctx.strokeStyle = '#2d1a10';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0a97b';
    ctx.beginPath();
    ctx.arc(0, -10, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#374151';
    ctx.beginPath();
    ctx.arc(0, -13, 12.5, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    if (f.speechNe) {
      drawSpeechBubble(ctx, f.x, f.y - 36, f.speechNe, f.sariColor, '#fffaf0');
    }
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = pt.kind === 'steam' ? alpha * 0.52 : alpha;

    if (pt.kind === 'wifi') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y + 8, pt.size * (1.2 - alpha * 0.4), Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    } else if (pt.text) {
      ctx.fillStyle = pt.color;
      ctx.font = `700 ${pt.size}px "Mukta", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(pt.text, pt.x, pt.y);
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  state: EngineState,
  timeSec: number
) {
  ctx.save();
  if (state.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * state.screenShake * 1.5;
    const sy = (Math.random() - 0.5) * state.screenShake * 1.5;
    ctx.translate(sx, sy);
  }

  drawRoomBackground(ctx, state, timeSec);

  // Tap target ripple
  if (state.tapIndicator) {
    const t = state.tapIndicator;
    const pct = t.life / 0.45;
    ctx.save();
    ctx.strokeStyle = `rgba(251,191,36,${pct})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 10 + (1 - pct) * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw objects
  const promptId = state.activePrompt?.id;
  for (const obj of state.level.objects) {
    drawRoomObject(ctx, obj, state, timeSec, promptId === obj.id);
  }

  // Draw friends, cat, neighbor
  drawFriends(ctx, state);
  drawCat(ctx, state, timeSec);
  drawNeighbor(ctx, state, timeSec);

  // Depth-sort player and grandma by y
  if (state.player.y < state.grandma.y) {
    drawPlayer(ctx, state, timeSec);
    drawGrandma(ctx, state, timeSec);
  } else {
    drawGrandma(ctx, state, timeSec);
    drawPlayer(ctx, state, timeSec);
  }

  drawParticles(ctx, state);

  // Floating subtle prompt label near active interactable
  if (state.activePrompt) {
    const ap = state.activePrompt;
    ctx.save();
    ctx.font = '700 13px "Mukta", sans-serif';
    const label = `[E] ${ap.actionNe}`;
    const tw = ctx.measureText(label).width;
    const bw = tw + 20;
    const bh = 26;
    const bx = Math.max(16, Math.min(WORLD_WIDTH - bw - 16, ap.x - bw / 2));
    const by = Math.max(12, ap.y - 26);
    ctx.fillStyle = ap.urgent ? '#b91c1c' : '#1f2937';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    roundRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffbeb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  ctx.restore();
}
